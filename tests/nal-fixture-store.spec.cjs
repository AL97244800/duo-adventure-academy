const {test,expect}=require('@playwright/test');
const route='/tools/nal-transaction-fixture.html';
const id='fixture-00000000000000000000000000000001',other='fixture-00000000000000000000000000000002';
async function open(page){
 // The fixture uses a public test phrase and a separate AAD domain. This is
 // deliberately not an authentication implementation or production key system.
 await page.addInitScript(()=>{
  const enc=s=>new TextEncoder().encode(s),hex=v=>Array.from(new Uint8Array(v),b=>b.toString(16).padStart(2,'0')).join(''),unhex=s=>Uint8Array.from(s.match(/../g),b=>parseInt(b,16));
  const aad=id=>enc('noki-fixture/v1|'+id+'|PBKDF2-SHA256/600000|AES-GCM-256');
  const secret='Phrase publique exclusivement destinée aux tests fictifs';
  async function key(salt,pass){const material=await crypto.subtle.importKey('raw',enc(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
  window.testSeal=async(id,value)=>{
   const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
   const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(id),tagLength:128},await key(salt,secret),enc(JSON.stringify(value)));
   return {schema:'noki.fixture-envelope',version:1,salt:hex(salt),iv:hex(iv),ciphertext:hex(ciphertext)};
  };
  window.testOpen=async(id,v,wrong=false)=>{
   try{const plaintext=await crypto.subtle.decrypt({name:'AES-GCM',iv:unhex(v.iv),additionalData:aad(id),tagLength:128},await key(unhex(v.salt),wrong?'incorrect':secret),unhex(v.ciphertext));return {ok:true,value:JSON.parse(new TextDecoder().decode(plaintext))}}catch{return {ok:false}}
  };
  window.testRaw=async(id,fn)=>new Promise((resolve,reject)=>{
   const r=indexedDB.open('academy-nal-transaction-fixture-v1',1);r.onerror=()=>reject(Error('open'));
   r.onsuccess=()=>{const db=r.result,tx=db.transaction('fixtures',fn?'readwrite':'readonly'),store=tx.objectStore('fixtures'),get=store.get(id);let value;get.onsuccess=()=>{value=get.result;if(fn)store.put(fn(value),id)};tx.oncomplete=()=>{db.close();resolve(value)};tx.onabort=()=>{db.close();reject(Error('abort'))}};
  });
 });
 await page.goto(route);await expect(page.locator('h1')).toContainText('aucune donnée scolaire réelle');
}
const rd=(page,id)=>page.evaluate(id=>NokiFixtureStore.read(id),id);
const seal=(page,id,value)=>page.evaluate(args=>testSeal(...args),[id,value]);
const replace=(page,id,expected,value)=>page.evaluate(args=>NokiFixtureStore.replace(...args),[id,expected,value]);
const purge=(page,id,expected,confirmed=true)=>page.evaluate(args=>NokiFixtureStore.purge(...args),[id,expected,confirmed]);

test('deux onglets : CAS réel atomique, remplacement concurrent et profil distinct',async({page,context})=>{
 await open(page);const second=await context.newPage();await open(second);
 const a=await rd(page,id),b=await rd(second,id);expect(a).toEqual({ok:true,head:null});expect(b).toEqual(a);
 const ea=await seal(page,id,{fiction:'a'}),eb=await seal(second,id,{fiction:'b'});
 const results=await Promise.all([replace(page,id,a.head,ea),replace(second,id,b.head,eb)]);
 expect(results.filter(x=>x.ok)).toHaveLength(1);expect(results.filter(x=>x.code==='conflict')).toHaveLength(1);
 const winner=results.find(x=>x.ok);expect(await rd(page,id)).toEqual(winner);expect(await rd(second,id)).toEqual(winner);
 const same=await seal(page,id,{fiction:'c'}),elsewhere=await seal(second,other,{fiction:'other'});
 const next=await Promise.all([replace(page,id,winner.head,same),replace(second,id,winner.head,eb)]);
 expect(next.filter(x=>x.ok)).toHaveLength(1);expect(next.filter(x=>x.code==='conflict')).toHaveLength(1);
 expect(await replace(second,other,null,elsewhere)).toMatchObject({ok:true});
 const value=await page.evaluate(async({id,other})=>{const h=await NokiFixtureStore.read(id),o=await NokiFixtureStore.read(other);return [await testOpen(id,h.head.envelope),await testOpen(other,o.head.envelope),await testOpen(other,h.head.envelope),await testOpen(id,h.head.envelope,true)]},{id,other});
 expect(value[0].ok).toBe(true);expect(value[1]).toEqual({ok:true,value:{fiction:'other'}});expect(value.slice(2)).toEqual([{ok:false},{ok:false}]);
});

test('purge confirmée laisse tombstone sans contenu, impossible de ressusciter avec une révision obsolète',async({page,context})=>{
 await open(page);const second=await context.newPage();await open(second);
 const ea=await seal(page,id,{fiction:'ancienne'}),eb=await seal(second,id,{fiction:'autre écrivain'});
 const staleAbsent=(await rd(second,id)).head;
 const created=await replace(page,id,null,ea);expect(created.ok).toBe(true);
 expect(await purge(second,id,created.head,false)).toEqual({ok:false,code:'confirmation'});
 const deleted=await purge(page,id,created.head);expect(deleted.ok).toBe(true);expect(deleted.head.envelope).toBeNull();
 expect(await replace(second,id,created.head,eb)).toEqual({ok:false,code:'conflict'});expect(await replace(second,id,staleAbsent,eb)).toEqual({ok:false,code:'conflict'});
 expect(await page.evaluate(id=>testRaw(id),id)).toEqual(deleted.head);
 await second.reload();expect(await rd(second,id)).toEqual(deleted);
 // Recréation autorisée seulement via un nouveau choix sur l'état courant.
 const recreated=await replace(second,id,deleted.head,eb);expect(recreated.ok).toBe(true);expect(recreated.head.revision).not.toBe(deleted.head.revision);
 expect(await purge(page,id,created.head)).toEqual({ok:false,code:'conflict'});expect(await rd(page,id)).toEqual(recreated);
 const race=await Promise.all([purge(page,id,recreated.head),replace(second,id,recreated.head,ea)]);
 expect(race.filter(x=>x.ok)).toHaveLength(1);expect(race.filter(x=>x.code==='conflict')).toHaveLength(1);
 const winner=race.find(x=>x.ok);expect(await rd(page,id)).toEqual(winner);
 if(winner.head.envelope!==null)expect(await purge(page,id,winner.head)).toMatchObject({ok:true,head:{envelope:null}});
 expect(await replace(second,id,recreated.head,eb)).toEqual({ok:false,code:'conflict'});
 // Une purge d'un emplacement absent doit elle aussi invalider les écrivains initiaux.
 const emptyDeleted=await purge(page,other,null);expect(emptyDeleted.ok).toBe(true);expect(await replace(second,other,null,eb)).toEqual({ok:false,code:'conflict'});
});

test('quota simulé, abort après put, forme inattendue, corruption : aucune écriture destructive',async({page})=>{
 await open(page);const encrypted=await seal(page,id,{fiction:'ancienne'}),alternate=await seal(page,id,{fiction:'nouvelle'});
 const created=await replace(page,id,null,encrypted);expect(created.ok).toBe(true);
 for(const val of [{...alternate,rawText:'CANARI_SANS_DONNEE'},{...alternate,version:2},{...alternate,ciphertext:'00'.repeat(262161)},{...alternate,ciphertext:'not hex'}])expect(await replace(page,id,created.head,val)).toEqual({ok:false,code:'envelope'});
 expect(await replace(page,'real-profile',null,alternate)).toEqual({ok:false,code:'fixture'});
 for(const mode of ['quota','abort']){
  const fail=await page.evaluate(async({id,expected,alternate,mode})=>{
   const original=IDBObjectStore.prototype.put;
   IDBObjectStore.prototype.put=function(...args){if(mode==='quota')throw DOMException('CANARI_SANS_DONNEE','QuotaExceededError');const rq=original.apply(this,args);rq.addEventListener('success',()=>this.transaction.abort());return rq};
   try{return await NokiFixtureStore.replace(id,expected,alternate)}finally{IDBObjectStore.prototype.put=original}
  },{id,expected:created.head,alternate,mode});expect(fail).toEqual({ok:false,code:'storage'});expect(await rd(page,id)).toEqual(created);
 }
 // CAS compare aussi l'enveloppe (même révision falsifiée directement dans l'IDB).
 await page.evaluate(({id,alternate})=>testRaw(id,v=>({...v,envelope:alternate})),{id,alternate});
 expect(await replace(page,id,created.head,encrypted)).toEqual({ok:false,code:'conflict'});
 // Un stockage corrompu ne devient jamais un état neuf avec fallback clair.
 await page.evaluate(id=>testRaw(id,()=>({unexpected:'CANARI_SANS_DONNEE'})),id);
 expect(await rd(page,id)).toEqual({ok:false,code:'corrupt'});expect(await replace(page,id,null,encrypted)).toEqual({ok:false,code:'corrupt'});
 expect(await page.evaluate(id=>NokiFixtureStore.purgeCorrupt(id,false),id)).toEqual({ok:false,code:'confirmation'});
 const recovered=await page.evaluate(id=>NokiFixtureStore.purgeCorrupt(id,true),id);expect(recovered.ok).toBe(true);expect(recovered.head.envelope).toBeNull();
 expect(await page.evaluate(id=>NokiFixtureStore.purgeCorrupt(id,true),id)).toEqual({ok:false,code:'conflict'});
 expect(await replace(page,id,created.head,alternate)).toEqual({ok:false,code:'conflict'});expect(await rd(page,id)).toEqual(recovered);
});

test('rétention par lot sur journal validé, échéances inclusives, horloge reculée et purge au prochain déverrouillage',async({page})=>{
 await open(page);
 const result=await page.evaluate(async id=>{
  const J=AcademyParentJournal,R=NokiFixtureRetention,S=NokiFixtureStore,skillId='orthographe.homophones.a-a';
  const p={schema:'noki.parent-proposal',version:1,taxonomyVersion:1,origin:'parent-manual',sourceKind:'dictation',observations:[{skillId,finding:'possible_error',count:1,assistance:'unknown',certainty:'clear'}],practice:[{skillId,templateId:'homophone-in-context',quantity:1}]};
  const make=(journal,n,day)=>J.review(journal,p,{confirmed:true,batchId:`00000000-0000-4000-8000-00000000000${n}`,origin:p.origin,sourceKind:p.sourceKind,observedOn:day,approvedOn:day,observations:[{index:0,value:p.observations[0]}],practice:[{index:0,value:p.practice[0]}]}).journal;
  const j=make(make(J.empty(),1,'2026-01-01'),2,'2026-01-15');
  const started=R.start(j,'2026-01-20',30,true),untouched=R.prune(started.document,'2026-01-30');
  const cipher=await testSeal(id,untouched.document),stored=await S.replace(id,null,cipher),raw=JSON.stringify(await testRaw(id));
  return {startCount:started.document.journal.batches.length,untouched:untouched.expired,clockBack:R.prune(untouched.document,'2026-01-29'),implicit:R.start(j,'2026-01-20',30,false),future:R.start(j,'2026-01-14',30,true),bound:R.start(make(J.empty(),1,'2099-12-20'),'2099-12-21',180,true),invalid:R.check({...started.document,journal:{...j,rawText:'CANARI_SANS_DONNEE'}}),stored,raw};
 },id);
 expect(result.startCount).toBe(2);expect(result.untouched).toBe(0);expect(result.clockBack).toEqual({ok:false,code:'clock-backward'});expect(result.implicit).toEqual({ok:false,code:'confirmation'});expect(result.invalid).toEqual({ok:false,code:'document'});expect(result.future).toEqual({ok:false,code:'document'});expect(result.bound).toEqual({ok:false,code:'document'});expect(result.stored.ok).toBe(true);
 for(const canary of ['orthographe.homophones','2026-01-','00000000-0000-4000','CANARI_SANS_DONNEE'])expect(result.raw).not.toContain(canary);
 // Simule absence, coffre fermé jusqu'à la date d'échéance puis nouveau déverrouillage.
 await page.reload();const after=await page.evaluate(async id=>{
  const S=NokiFixtureStore,R=NokiFixtureRetention,before=await S.read(id),decoded=await testOpen(id,before.head.envelope),pruned=R.prune(decoded.value,'2026-01-31');
  const saved=await S.replace(id,before.head,await testSeal(id,pruned.document));
  return {expired:pruned.expired,remaining:pruned.document.journal.batches.map(x=>x.approvedOn),saved,stale:await S.replace(id,before.head,before.head.envelope)};
 },id);expect(after.expired).toBe(1);expect(after.remaining).toEqual(['2026-01-15']);expect(after.saved.ok).toBe(true);expect(after.stale).toEqual({ok:false,code:'conflict'});
 await page.reload();const final=await page.evaluate(async id=>{
  const S=NokiFixtureStore,R=NokiFixtureRetention,read=await S.read(id),decoded=await testOpen(id,read.head.envelope),last=R.prune(decoded.value,'2026-02-14');
  const deleted=await S.purge(id,read.head,true),raw=await testRaw(id);
  return {expired:last.expired,remaining:last.document.journal.batches.length,deleted,raw,stale:await S.replace(id,read.head,read.head.envelope)};
 },id);
 expect(final.expired).toBe(1);expect(final.remaining).toBe(0);expect(final.deleted.ok).toBe(true);expect(final.raw).toEqual(final.deleted.head);expect(final.raw.envelope).toBeNull();expect(final.stale).toEqual({ok:false,code:'conflict'});
});

// Le laboratoire ne lit ni ne modifie les clés historiques, ne charge pas de
// scripts distants et ne change pas les données des aperçus (sentinelles fictives).
test('absence de réseau externe et de mutation du stockage historique',async({page})=>{
 const requests=[],errors=[];page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(String(e)));
 await open(page);
 await page.evaluate(()=>{localStorage.setItem('academy-dev:sentinelle','fixture');localStorage.setItem('academy-preview:foret-adulte-14:play:sentinelle','fixture');localStorage.setItem('academy-nal-fiction-v1:sentinelle','fixture')});
 const before=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
 const created=await replace(page,id,null,await seal(page,id,{fiction:'test'}));expect(created.ok).toBe(true);expect((await purge(page,id,created.head)).ok).toBe(true);
 expect(await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))).toEqual(before);
 expect(requests.length).toBeGreaterThan(0);expect(requests.every(url=>new URL(url).hostname==='127.0.0.1')).toBe(true);expect(errors).toEqual([]);
});

// Un ancien onglet conserve volontairement une connexion v1 tandis qu'un autre
// tente une montée de version. L'ouverture suivante est réellement mise en file.
test('mise à niveau bloquée par un onglet : refus borné et absence de fallback',async({page,context})=>{
 await open(page);const second=await context.newPage();await open(second);
 const stored=await replace(page,id,null,await seal(page,id,{fiction:'ancienne'}));expect(stored.ok).toBe(true);
 await page.evaluate(()=>new Promise((resolve,reject)=>{const r=indexedDB.open('academy-nal-transaction-fixture-v1',1);r.onerror=reject;r.onsuccess=()=>{window.heldDb=r.result;resolve()}}));
 await second.evaluate(()=>new Promise((resolve,reject)=>{const r=indexedDB.open('academy-nal-transaction-fixture-v1',2);r.onblocked=()=>resolve();r.onerror=reject;r.onsuccess=()=>{r.result.close();window.upgraded=true}}));
 const t=Date.now();expect(await rd(page,id)).toEqual({ok:false,code:'storage'});expect(Date.now()-t).toBeLessThan(8000);
 await page.evaluate(()=>heldDb.close());await expect.poll(()=>second.evaluate(()=>window.upgraded===true)).toBe(true);
 // Même contenu après montée de version ; l'adaptateur v1 ne tente ni downgrade ni effacement.
 expect(await rd(page,id)).toEqual({ok:false,code:'storage'});
 const raw=await second.evaluate(id=>new Promise((resolve,reject)=>{const r=indexedDB.open('academy-nal-transaction-fixture-v1',2);r.onerror=reject;r.onsuccess=()=>{const db=r.result,tx=db.transaction('fixtures'),get=tx.objectStore('fixtures').get(id);get.onsuccess=()=>resolve(get.result);tx.oncomplete=()=>db.close()}}),id);
 expect(raw).toEqual(stored.head);
});
