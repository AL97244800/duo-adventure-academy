/* D43: internal permanent-save envelope pilot, not wired to runtime. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyContinuity43=api})(globalThis,()=>{'use strict';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const SOURCE='conjugaison-defis-academie-03',SOURCE_A02='conjugaison-defis-academie-02', CURRENT=2, MAX=4000000;
const supportedSource=source=>source===SOURCE||source===SOURCE_A02;
const formatForSource=source=>source===SOURCE?'d42-compatible':source===SOURCE_A02?'d39-compatible':null;
const fail=msg=>{throw Error(msg)};
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,keys)=>object(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const rawOk=x=>typeof x==='string'&&x.length>0&&x.length<=MAX;
function parse(raw){if(!rawOk(raw))fail('Document local absent ou trop volumineux.');try{return JSON.parse(raw)}catch{fail('Document local illisible.');}}
function idCheck(id){if(typeof id!=='string'||!UUID.test(id))fail('Identifiant permanent invalide.');return id;}
const key=id=>'adventure:'+idCheck(id);
const backupKey=(id,rev)=>key(id)+':archive:'+rev;
function validateSave(raw,validate,source){
 const save=parse(raw);
 if(!object(save)||save.schema!==2||!['difficulty','world','money','ore','art','forged','owned','weapon','climb','credited','rewards','level','history','jan15State'].every(k=>Object.hasOwn(save,k)))fail('Sauvegarde incompatible ; originale conservée.');
 // An era-specific validator must fail closed, including D42 evidence and geometry.
 // It must accept byte-preserving serialization (not normalize music/settings/history).
 if(typeof validate!=='function'||validate(raw,source)!==true)fail('Validation de compatibilité non démontrée.');
 return raw;
}
function decode(raw,id,validate){
 const r=parse(raw);idCheck(id);
 if(!object(r)||!Number.isSafeInteger(r.revision)||r.revision<1||r.id!==id||r.kind!=='aventurier'||!supportedSource(r.source))fail('Enveloppe non Aventurier ou provenance non reconnue.');
 const fields=['schema','id','kind','source','revision','payload','preferences'];
 if(r.schema===1){if(!exact(r,fields))fail('Enveloppe v1 inconnue.');}
 else if(r.schema===2){if(!exact(r,[...fields,'format'])||r.format!==formatForSource(r.source))fail('Enveloppe v2 inconnue.');}else fail('Version de sauvegarde non prise en charge.');
 validateSave(r.payload,validate,r.source);
 // Preferences are optional local JSON; retained byte-for-byte, never interpreted here.
 if(r.preferences!==null){const p=parse(r.preferences);if(!object(p))fail('Préférences illisibles.');}
 return r;
}
// Internal import staging, never called with an uploaded file. Caller must be a
// trusted allowlisted legacy reader, explicitly selected by the parent.
function prepare({id,sourceKind,sourceEdition,sourceKey,payload,preferences=null,validate}){
 idCheck(id);
 if(sourceKind!=='legacy-play'||!supportedSource(sourceEdition)||typeof sourceKey!=='string'||!/^academy-game04(?:-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})?$/.test(sourceKey))fail('Source non autorisée ; laboratoire refusé.');
 validateSave(payload,validate,sourceEdition);
 const raw=JSON.stringify({schema:1,id,kind:'aventurier',source:sourceEdition,revision:1,payload,preferences});
 decode(raw,id,validate);return raw;
}
function operation({id,expectedRaw,validate,tx}){
 const k=key(id);
 if(typeof tx!=='function'||!rawOk(expectedRaw))fail('Transaction ou version attendue absente.');
 return tx(t=>{
  const raw=t.get(k);if(raw!==expectedRaw)fail('Conflit : partie modifiée, recharge avant migration.');
  const current=decode(raw,id,validate);
  if(current.schema===CURRENT)return {status:'already-current',raw};
  if(current.schema!==1)fail('Migration inconnue.');
  const archive=backupKey(id,current.revision);if(t.get(archive)!==null)fail('Archive existante ; aucune écriture.');
  // Stage an immutable, complete archive before publishing the replacement.
  // Both edits commit atomically or neither commits.
  t.add(archive,raw);
  const next=JSON.stringify({...current,schema:2,revision:current.revision+1,format:formatForSource(current.source)});
  decode(next,id,validate);
  t.put(k,next);
  return {status:'migrated',raw:next,archive};
 });
}
// Runtime rollback is allowed only if its reader declares current schema
// compatibility. Never restore an old payload over a more recent generation.
function rollbackCompatible({raw,id,validate,readerFormats}){
 const current=decode(raw,id,validate);
 return Array.isArray(readerFormats)&&readerFormats.includes(current.schema);
}
// Concrete IndexedDB adapter: one readwrite transaction for current + archive;
// reads are enumerated up front, synchronous transition only; no promise/await
// inside the callback. Resolution waits for oncomplete; exceptions abort.
// Explicit store name. Never shares the existing NAL vault or lab database.
function indexedTransaction(db,id,expectedRaw){
 const r=parse(expectedRaw);const k=key(id),a=backupKey(id,r.revision);
 return change=>new Promise((resolve,reject)=>{
  let tr,result,aborted=false,reason;
  try{tr=db.transaction('continuity','readwrite');const s=tr.objectStore('continuity');let left=2;const values=new Map();
   tr.onabort=()=>reject(reason||tr.error||Error('Transaction interrompue ; original conservé.'));
   tr.onerror=()=>{};tr.oncomplete=()=>aborted?reject(reason):resolve(result);
   const request=(name)=>{const q=s.get(name);q.onsuccess=()=>{values.set(name,q.result===undefined?null:q.result);if(--left!==0)return;
    try{const only=(name)=>{if(!values.has(name))fail('Clé interdite.');};
      result=change(Object.freeze({get:name=>{only(name);return values.get(name)},add:(name,value)=>{if(name!==a||values.get(a)!==null)fail('Archive interdite.');s.add(value,name);values.set(name,value)},put:(name,value)=>{if(name!==k)fail('Destination interdite.');s.put(value,name);values.set(name,value)}}));
      if(result&&typeof result.then==='function')fail('Transition asynchrone interdite.');
    }catch(e){reason=e;aborted=true;tr.abort();}
   };};request(k);request(a);
  }catch(e){reason=e;aborted=true;try{tr?.abort()}catch{}reject(e);}
 });
}
return Object.freeze({prepare,decode,operation,rollbackCompatible,indexedTransaction,key,backupKey,SOURCE,SOURCE_A02,supportedSource,formatForSource,CURRENT});
});
