const {test}=require('node:test');
const assert=require('node:assert/strict');
const {gzipSync}=require('node:zlib');
const qr=require('../modules/saves/qr.js');
const id='00000000-0000-4000-8000-000000000001';
const other='00000000-0000-4000-8000-000000000002';
const fixture=JSON.stringify({name:'Profil fictif — é 🛡️',save:{money:23,level:0,history:{test:{ok:true,tries:1}}},padding:'x'.repeat(1600)});
const frame=(i,total,chunk,group=id,kind='u')=>`ACA1:${group}:${kind}:${i}:${total}:${chunk}`;

test('ACA1: assemblage désordonné et doublons identiques sans seconde complétion',async()=>{
 const frames=await qr.encodeFragments(fixture,id,{compress:false});assert.ok(frames.length>2);
 const a=qr.createAssembler();const r1=a.add(frames.at(-1));assert.equal(r1.status,'progress');assert.equal(r1.received,1);
 assert.equal(a.add(frames.at(-1)).status,'duplicate');
 assert.equal(a.add(frame(1,1,'YQ==',other)).status,'ignored');
 assert.equal(a.add('https://example.test/').status,'ignored');
 let complete;for(const f of frames.slice(0,-1).reverse())complete=a.add(f);
 assert.equal(complete.status,'complete');assert.equal(complete.received,frames.length);
 assert.equal(await qr.decodePayload(complete.kind,complete.encoded),fixture);
 assert.equal(a.add(frames[0]).status,'duplicate');
 a.reset();assert.equal(a.add(frame(1,1,'YQ==',other)).status,'complete');
});

test('ACA1: rejet des doublons contradictoires et métadonnées incompatibles',()=>{
 const a=qr.createAssembler();a.add(frame(1,2,'YWJj'));
 assert.throws(()=>a.add(frame(1,2,'ZGVm')),/contradictoire/);
 assert.throws(()=>a.add(frame(2,3,'ZA')),/incompatibles/);
 assert.throws(()=>a.add(frame(2,2,'ZA==',id,'g')),/incompatibles/);
 assert.equal(a.add(frame(1,2,'YWJj')).status,'duplicate');
 assert.equal(a.add(frame(2,2,'ZA==')).encoded,'YWJjZA==');
});

test('ACA1: 650 caractères, 300 fragments, indices stricts et encodage canonique',async()=>{
 for(const malformed of [frame(0,1,'YQ=='),frame(2,1,'YQ=='),frame(1,301,'YQ=='),frame(1,1,'A'.repeat(651)),frame(1,2,'YQ=='),frame(1,1,'Y!Q='),frame('01',1,'YQ==')])assert.throws(()=>qr.parseFragment(malformed),/QR/);
 assert.throws(()=>qr.createAssembler().add(frame(1,1,'YR==')),/invalide/); // noncanonical pad bits
 assert.throws(()=>qr.createAssembler().add(frame(1,1,'YQ=')),/invalide/);
 const limit=await qr.encodeFragments('a'.repeat(146250),id,{compress:false});assert.equal(limit.length,300);
 assert.ok(limit.every(f=>qr.parseFragment(f).chunk.length===650));
 const a=qr.createAssembler();let payload;for(const piece of limit)payload=a.add(piece);
 assert.equal(payload.status,'complete');assert.equal((await qr.decodePayload(payload.kind,payload.encoded)).length,146250);
 await assert.rejects(qr.encodeFragments('a'.repeat(146251),id,{compress:false}),/volumineuse/);
 // A 650-character split can leave exactly the two base64 padding characters.
 const padFrames=await qr.encodeFragments('a'.repeat(487),id,{compress:false});assert.equal(qr.parseFragment(padFrames[1]).chunk,'==');
 const padAssembler=qr.createAssembler();padAssembler.add(padFrames[1]);const padResult=padAssembler.add(padFrames[0]);assert.equal(await qr.decodePayload(padResult.kind,padResult.encoded),'a'.repeat(487));
});

test('UTF-8: taille exprimée en octets, texte accentué valide et erreur fatale sur octets invalides',async()=>{
 assert.equal(qr.utf8Bytes('é'.repeat(1000000)).byteLength,qr.MAX_BYTES);
 assert.throws(()=>qr.utf8Bytes('é'.repeat(1000001)),/volumineuse/);
 assert.throws(()=>qr.utf8Bytes('a'.repeat(qr.MAX_BYTES+1)),/volumineuse/);
 await assert.rejects(qr.decodePayload('u',Buffer.from([0xc3,0x28]).toString('base64')),/encoded data|encoding|UTF-8/);
});

test('gzip: aller-retour ACA1 avec compression et décodage strict',async()=>{
 const frames=await qr.encodeFragments(fixture,id);assert.ok(frames.length>0);
 const a=qr.createAssembler();let r;for(const f of frames)r=a.add(f);
 assert.equal(r.kind,'g');assert.equal(await qr.decodePayload(r.kind,r.encoded),fixture);
 await assert.rejects(qr.decodePayload('g',Buffer.from('not gzip').toString('base64')));
});

test('gzip: limite exacte 2 Mo acceptée, expansion excessive rejetée, UTF-8 corrompu rejeté',async()=>{
 const exact='a'.repeat(qr.MAX_BYTES);assert.equal((await qr.decodePayload('g',gzipSync(exact).toString('base64'))).length,qr.MAX_BYTES);
 await assert.rejects(qr.decodePayload('g',gzipSync(exact+'a').toString('base64')),/volumineuse/);
 await assert.rejects(qr.decodePayload('g',gzipSync(Buffer.from([0xff])).toString('base64')),/encoded data|encoding|UTF-8/);
});

test('sans CompressionStream : repli non compressé, gzip non disponible expliqué',async()=>{
 const Compression=globalThis.CompressionStream,Decompression=globalThis.DecompressionStream;
 try{
  globalThis.CompressionStream=undefined;globalThis.DecompressionStream=undefined;
  const frames=await qr.encodeFragments(fixture,id);const a=qr.createAssembler();let r;for(const f of frames)r=a.add(f);
  assert.equal(r.kind,'u');assert.equal(await qr.decodePayload(r.kind,r.encoded),fixture);
  await assert.rejects(qr.decodePayload('g',gzipSync(fixture).toString('base64')),/non prise en charge/);
 }finally{globalThis.CompressionStream=Compression;globalThis.DecompressionStream=Decompression}
});

test('décompression bornée : annulation du flux au premier dépassement, pas de lecture intégrale',async()=>{
 const Native=globalThis.DecompressionStream;let pulls=0,cancelled=false;
 class MockDecompressor{
  constructor(){
   this.readable=new ReadableStream({pull(controller){pulls++;controller.enqueue(new Uint8Array(1000000));if(pulls===10)controller.close()},cancel(){cancelled=true}});
   this.writable=new WritableStream({write(){}});
  }
 }
 try{
  globalThis.DecompressionStream=MockDecompressor;
  await assert.rejects(qr.decodePayload('g','YQ=='),/volumineuse/);
  assert.equal(cancelled,true);assert.ok(pulls<=4,`pulls=${pulls}`);
 }finally{globalThis.DecompressionStream=Native}
});
