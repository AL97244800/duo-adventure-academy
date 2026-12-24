(function(root){
'use strict';
// ACA1 is the existing transfer format. All operations here return data only;
// the caller owns the camera, session lifetime, confirmation and storage.
const MAX_BYTES=2000000, CHUNK_CHARS=650, MAX_PARTS=300;
const MAX_ENCODED_CHARS=CHUNK_CHARS*MAX_PARTS;
const MAX_WIRE_BYTES=MAX_ENCODED_CHARS/4*3;
const ID=/^[a-f0-9-]{1,64}$/;
const FRAME=/^ACA1:([a-f0-9-]{1,64}):([gu]):([1-9][0-9]{0,2}):([1-9][0-9]{0,2}):([A-Za-z0-9+/=]+)$/;
const tooLarge=()=>Error('Partie trop volumineuse (limite 2 Mo).');
const qrTooLarge=()=>Error('Partie trop volumineuse pour QR : utilise le fichier.');

// Check the UTF-8 byte limit before compression. The early length guard avoids
// allocating an encoded buffer for an arbitrarily large string.
function utf8Bytes(raw){
 if(typeof raw!=='string')throw Error('Transfert invalide.');
 if(raw.length>MAX_BYTES)throw tooLarge();
 const bytes=new TextEncoder().encode(raw);
 if(bytes.byteLength>MAX_BYTES)throw tooLarge();
 return bytes;
}

// Read at most limit bytes of a stream, cancelling as soon as the next chunk
// would exceed it. Never call Response.arrayBuffer() on decompressed input.
async function readBounded(stream,limit,limitError=tooLarge){
 const reader=stream.getReader(), chunks=[];let total=0;
 try{
  while(true){
   const {done,value}=await reader.read();if(done)break;
   if(!(value instanceof Uint8Array))throw Error('Flux de transfert invalide.');
   if(value.byteLength>limit-total)throw limitError();
   total+=value.byteLength;chunks.push(value);
  }
  const bytes=new Uint8Array(total);let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength}
  return bytes;
 }catch(error){
  // Cancellation is best effort; its failure must not mask the real error.
  try{await reader.cancel()}catch(e){}
  throw error;
 }finally{reader.releaseLock()}
}
function byteStream(bytes){return new Blob([bytes]).stream()}
function asBase64(bytes){
 let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);
 return btoa(binary);
}
function decodeBase64(encoded){
 if(typeof encoded!=='string'||!encoded.length||encoded.length>MAX_ENCODED_CHARS||encoded.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded))throw Error('Contenu QR invalide.');
 const binary=atob(encoded);
 // Canonical base64 prevents accepting malformed padding or different strings
 // that decode to the same byte sequence.
 if(btoa(binary)!==encoded)throw Error('Contenu QR invalide.');
 return Uint8Array.from(binary,c=>c.charCodeAt(0));
}

// Return null for other QR formats; reject malformed ACA1 frames. Individual
// fragments may split base64 quartets; padding is legal only in the final one.
function parseFragment(text){
 if(typeof text!=='string'||!text.startsWith('ACA1:'))return null;
 if(text.length>5+64+1+1+1+3+1+3+1+CHUNK_CHARS)throw Error('Fragment QR trop volumineux.');
 const m=text.match(FRAME);if(!m)throw Error('Fragment QR invalide.');
 const [,id,kind,indexString,totalString,chunk]=m,index=Number(indexString),total=Number(totalString);
 if(total>MAX_PARTS||index>total||chunk.length>CHUNK_CHARS||!(/^[A-Za-z0-9+/]*={0,2}$/).test(chunk)||(index<total&&chunk.includes('=')))throw Error('Fragment QR invalide.');
 return {id,kind,index,total,chunk};
}

// One assembler per scan session. A complete return contains the assembled data
// exactly once; identical duplicate scans never trigger another completion.
// A different ID is ignored; the same ID with conflicting metadata is rejected.
function createAssembler(){
 let group=null,parts=new Map();
 function add(text){
  const f=parseFragment(text);
  if(!f||(group&&f.id!==group.id))return {status:'ignored',received:parts.size,total:group?.total||0};
  if(!group)group={id:f.id,kind:f.kind,total:f.total};
  if(f.kind!==group.kind||f.total!==group.total)throw Error('Morceaux QR incompatibles. Recommence le scan.');
  if(parts.has(f.index)){
   if(parts.get(f.index)!==f.chunk)throw Error('Morceau QR contradictoire. Recommence le scan.');
   return {status:'duplicate',received:parts.size,total:group.total};
  }
  // Validate the completed payload before committing the last fragment. If it
  // is malformed, the caller can abort, or replace that last unread piece.
  if(parts.size+1===group.total){
   const encoded=Array.from({length:group.total},(_,i)=>i+1===f.index?f.chunk:parts.get(i+1)).join('');
   decodeBase64(encoded);
   parts.set(f.index,f.chunk);
   return {status:'complete',received:parts.size,total:group.total,id:group.id,kind:group.kind,encoded};
  }
  parts.set(f.index,f.chunk);
  return {status:'progress',received:parts.size,total:group.total};
 }
 return Object.freeze({add,reset(){group=null;parts=new Map()}});
}

// Encode raw JSON to compatible ACA1 frame strings. Compression is optional;
// browsers without CompressionStream can still transfer small uncompressed saves.
async function encodeFragments(raw,id,{compress=true}={}){
 if(typeof id!=='string'||!ID.test(id))throw Error('Identifiant QR invalide.');
 let bytes=utf8Bytes(raw),kind='u';
 if(compress&&typeof root.CompressionStream==='function'){
  bytes=await readBounded(byteStream(bytes).pipeThrough(new root.CompressionStream('gzip')),MAX_WIRE_BYTES,qrTooLarge);kind='g';
 }else if(bytes.byteLength>MAX_WIRE_BYTES)throw qrTooLarge();
 const encoded=asBase64(bytes);
 if(!encoded.length)throw Error('Transfert vide.');
 const total=Math.ceil(encoded.length/CHUNK_CHARS);
 if(total>MAX_PARTS)throw qrTooLarge();
 return Array.from({length:total},(_,i)=>`ACA1:${id}:${kind}:${i+1}:${total}:${encoded.slice(i*CHUNK_CHARS,(i+1)*CHUNK_CHARS)}`);
}

// Decode a completed payload. Reject malformed UTF-8 instead of silently
// replacing bytes, and never decompress more than the transfer byte limit.
async function decodePayload(kind,encoded){
 if(kind!=='u'&&kind!=='g')throw Error('Compression QR inconnue.');
 let bytes=decodeBase64(encoded);
 if(kind==='g'){
  if(typeof root.DecompressionStream!=='function')throw Error('Compression non prise en charge : utilise le fichier.');
  bytes=await readBounded(byteStream(bytes).pipeThrough(new root.DecompressionStream('gzip')),MAX_BYTES);
 }
 if(bytes.byteLength>MAX_BYTES)throw tooLarge();
 return new TextDecoder('utf-8',{fatal:true}).decode(bytes);
}
const api=Object.freeze({MAX_BYTES,CHUNK_CHARS,MAX_PARTS,utf8Bytes,parseFragment,createAssembler,encodeFragments,decodePayload});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.AcademyQR=api;
})(typeof window==='undefined'?globalThis:window);
