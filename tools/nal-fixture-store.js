/* Laboratoire NAL strictement fictif, non chargé ni livré par le jeu.
 * Ce module ne donne aucune autorité Parent ni protection de même origine.
 * Il compare le document courant et le remplace dans UNE transaction IndexedDB.
 */
(function(root){'use strict';
 const DB='academy-nal-transaction-fixture-v1',STORE='fixtures',MAX_CIPHER_HEX=524320,OPEN_TIMEOUT=2000;
 const plain=o=>o&&Object.getPrototypeOf(o)===Object.prototype;
 const shape=(o,keys)=>plain(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
 const hex=(v,n)=>typeof v==='string'&&v.length===n&&/^[a-f0-9]+$/.test(v);
 const fixtureId=v=>typeof v==='string'&&/^fixture-[a-f0-9]{32}$/.test(v);
 const failure=code=>({ok:false,code});
 const fresh=()=>Array.from(root.crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 function envelope(v){
  if(!shape(v,['schema','version','salt','iv','ciphertext'])||v.schema!=='noki.fixture-envelope'||v.version!==1||!hex(v.salt,32)||!hex(v.iv,24)||typeof v.ciphertext!=='string'||v.ciphertext.length>MAX_CIPHER_HEX||v.ciphertext.length<32||v.ciphertext.length%2||!hex(v.ciphertext,v.ciphertext.length))return false;
  return true;
 }
 const head=v=>shape(v,['revision','envelope'])&&hex(v.revision,32)&&(v.envelope===null||envelope(v.envelope));
 const copyEnvelope=v=>v===null?null:{schema:v.schema,version:v.version,salt:v.salt,iv:v.iv,ciphertext:v.ciphertext};
 const copyHead=v=>v===null?null:{revision:v.revision,envelope:copyEnvelope(v.envelope)};
 const equal=(a,b)=>a===null||b===null?a===b:a.revision===b.revision&&(a.envelope===null||b.envelope===null?a.envelope===b.envelope:a.envelope.salt===b.envelope.salt&&a.envelope.iv===b.envelope.iv&&a.envelope.ciphertext===b.envelope.ciphertext);
 function open(){return new Promise((resolve,reject)=>{
  let done=false;const no=()=>{if(done)return;done=true;clearTimeout(timer);reject(Error('storage'))};
  // An earlier blocked upgrade/delete may queue this open without firing
  // its own blocked event. Bound waiting in this laboratory foreground.
  const timer=setTimeout(no,OPEN_TIMEOUT);
  if(!root.indexedDB||!root.crypto?.getRandomValues){no();return}
  let request;try{request=root.indexedDB.open(DB,1)}catch{no();return}
  request.onblocked=no;request.onerror=no;
  request.onupgradeneeded=event=>{try{if(done||event.oldVersion!==0)request.transaction.abort();else request.result.createObjectStore(STORE)}catch{try{request.transaction.abort()}catch{}}};
  request.onsuccess=()=>{const db=request.result;if(done){db.close();return}done=true;clearTimeout(timer);db.onversionchange=()=>db.close();resolve(db)};
 })}
 async function transaction(id,operation,expected=null,newEnvelope=null){
  if(!fixtureId(id))return failure('fixture');
  if(operation!=='read'&&(expected!==null&&!head(expected)))return failure('expected');
  if(operation==='replace'&&!envelope(newEnvelope))return failure('envelope');
  // Copy before asynchronous work: caller mutations cannot change the comparison or payload.
  const prior=copyHead(expected),next=copyEnvelope(newEnvelope);let db;
  try{db=await open();return await new Promise(resolve=>{
   let tx,result=failure('storage');try{tx=db.transaction(STORE,operation==='read'?'readonly':'readwrite')}catch{resolve(result);return}
   tx.oncomplete=()=>resolve(result);tx.onabort=()=>resolve(failure('storage'));tx.onerror=()=>{};
   try{
    const store=tx.objectStore(STORE),request=store.get(id);
    request.onsuccess=()=>{try{
     const raw=request.result,current=raw===undefined?null:raw;
     // Stored null is corruption, not absence. Never overwrite it normally.
     const corrupt=raw!==undefined&&!head(raw);
     if(operation==='purge-corrupt'){
      // Explicit reset only if the slot is STILL corrupt in this transaction.
      if(!corrupt){result=failure('conflict');return}
     }else{
      if(corrupt){result=failure('corrupt');return}
      if(operation==='read'){result={ok:true,head:copyHead(current)};return}
      if(!equal(prior,current)){result=failure('conflict');return}
     }
     // Keep a content-free tombstone on explicit purge. Old writers, including
     // a writer that saw an absent store, cannot resurrect data after purge.
     const record={revision:fresh(),envelope:operation==='replace'?next:null};
     store.put(record,id);result={ok:true,head:copyHead(record)};
    }catch{result=failure('storage');try{tx.abort()}catch{}}};
   }catch{try{tx.abort()}catch{resolve(failure('storage'))}}
  })}catch{return failure('storage')}finally{db?.close()}
 }
 const read=id=>transaction(id,'read');
 const replace=(id,expected,value)=>transaction(id,'replace',expected,value);
 const purge=(id,expected,confirmed)=>confirmed===true?transaction(id,'purge',expected):Promise.resolve(failure('confirmation'));
 const purgeCorrupt=(id,confirmed)=>confirmed===true?transaction(id,'purge-corrupt'):Promise.resolve(failure('confirmation'));
 root.NokiFixtureStore=Object.freeze({read,replace,purge,purgeCorrupt});
})(globalThis);
