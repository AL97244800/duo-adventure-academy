(function(root){'use strict';
// Storage adapter injected by the caller, including isolated preview/dev storage.
// Raw values act as optimistic version tokens; no schema or key migration is needed.
const indexKey='academy-profiles-v1',activeKey='academy-active-v1',legacySchoolKey='academy-school02';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const newUuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const messages={INVALID_INDEX:'Index des aventures illisible ; aucune modification effectuée.',INVALID_ID:'Identifiant d’aventure invalide.',COLLISION:'Identifiant déjà utilisé ; aucune donnée existante ne sera remplacée.',STALE_INDEX:'La liste des aventures a changé dans un autre onglet. Recharge-la.',STALE_ACTIVE:'Le profil actif a changé dans un autre onglet. Recharge le jeu.',STALE_SAVE:'La sauvegarde a changé dans un autre onglet. Recharge le jeu.',WRITE_CONFLICT:'Écriture concurrente détectée. Les données existantes sont conservées autant que possible.'};
function fail(code){const error=new Error(messages[code]);error.code=code;throw error}
function validId(id){return typeof id==='string'&&(id==='legacy'||uuid.test(id))}
function profileKey(id){if(!validId(id))fail('INVALID_ID');return id==='legacy'?'academy-game04':'academy-game04-'+id}
function validateIndex(profiles){
  if(!Array.isArray(profiles))fail('INVALID_INDEX');
  const ids=new Set();for(const p of profiles){
    if(p===null||typeof p!=='object'||Array.isArray(p)||!Object.hasOwn(p,'id')||!validId(p.id)||ids.has(p.id.toLowerCase()))fail('INVALID_INDEX');
    ids.add(p.id.toLowerCase());
  }
  return profiles;
}
function readIndex(storage){
  const raw=storage.getItem(indexKey);let profiles;
  try{profiles=raw===null?[]:JSON.parse(raw)}catch(e){fail('INVALID_INDEX')}
  return {raw,profiles:validateIndex(profiles)};
}
function assertIndexCurrent(storage,expectedRaw){
  if(storage.getItem(indexKey)!==expectedRaw)fail('STALE_INDEX');
}
function writeIndex(storage,expectedRaw,nextProfiles){
  const raw=JSON.stringify(validateIndex(nextProfiles));
  assertIndexCurrent(storage,expectedRaw);
  readIndex(storage); // Never replace a malformed index as if it were an empty list.
  assertIndexCurrent(storage,expectedRaw);
  if(raw!==expectedRaw)storage.setItem(indexKey,raw);
  if(storage.getItem(indexKey)!==raw)fail('WRITE_CONFLICT');
  return raw;
}
function assertAvailable(storage,id,expectedRaw){
  if(typeof id!=='string'||!newUuid.test(id))fail('INVALID_ID');
  const snapshot=readIndex(storage);if(snapshot.raw!==expectedRaw)fail('STALE_INDEX');
  const key=profileKey(id);
  if(snapshot.profiles.some(p=>p.id.toLowerCase()===id)||storage.getItem(key)!==null||storage.getItem(key+'-backup')!==null)fail('COLLISION');
  // Active marker can outlive an index after a failed/old write. Do not reuse it.
  const active=storage.getItem(activeKey);if(active!==null&&active.toLowerCase()===id)fail('COLLISION');
  assertIndexCurrent(storage,expectedRaw);
  return id;
}
function allocateId(storage,expectedRaw,randomUUID=()=>root.crypto.randomUUID()){
  assertIndexCurrent(storage,expectedRaw);
  for(let i=0;i<16;i++){
    const id=randomUUID();
    try{return assertAvailable(storage,id,expectedRaw)}catch(e){if(e.code!=='COLLISION')throw e}
  }
  fail('COLLISION');
}
function captureProfile(storage,id,expectedIndexRaw){
  const index=readIndex(storage);if(index.raw!==expectedIndexRaw)fail('STALE_INDEX');
  if(!validId(id)||!index.profiles.some(p=>p.id===id))fail('INVALID_ID');
  const key=profileKey(id);
  const token=Object.freeze({id,indexRaw:index.raw,activeRaw:storage.getItem(activeKey),primaryRaw:storage.getItem(key),backupRaw:storage.getItem(key+'-backup'),...(id==='legacy'?{legacySchoolRaw:storage.getItem(legacySchoolKey)}:{})});
  assertProfileCurrent(storage,token);
  return token;
}
function assertProfileCurrent(storage,token){
  const key=profileKey(token.id);
  assertIndexCurrent(storage,token.indexRaw);
  if(storage.getItem(activeKey)!==token.activeRaw)fail('STALE_ACTIVE');
  if(storage.getItem(key)!==token.primaryRaw||storage.getItem(key+'-backup')!==token.backupRaw||(token.id==='legacy'&&storage.getItem(legacySchoolKey)!==token.legacySchoolRaw))fail('STALE_SAVE');
  assertIndexCurrent(storage,token.indexRaw);
}
// Give the existing save writer a guarded adapter, checking before every mutation,
// including backup rotation. Return a new observed token only for our own writes.
// No rollback on conflict: rollback might overwrite another tab's data.
function guardProfileStorage(storage,token){
  assertProfileCurrent(storage,token);
  let expected=token;const key=profileKey(token.id),backup=key+'-backup';
  const fieldFor=k=>k===key?'primaryRaw':k===backup?'backupRaw':token.id==='legacy'&&k===legacySchoolKey?'legacySchoolRaw':null;
  function mutate(k,value,remove){
    const field=fieldFor(k);if(!field)fail('INVALID_ID');
    assertProfileCurrent(storage,expected);
    if(remove)storage.removeItem(k);else storage.setItem(k,value);
    expected=Object.freeze({...expected,[field]:remove?null:String(value)});
    assertProfileCurrent(storage,expected);
  }
  return Object.freeze({getItem:k=>storage.getItem(k),setItem:(k,v)=>mutate(k,v,false),removeItem:k=>mutate(k,null,true),snapshot:()=>{assertProfileCurrent(storage,expected);return expected}});
}
function switchActive(storage,id,expectedIndexRaw,expectedActiveRaw){
  const index=readIndex(storage);if(index.raw!==expectedIndexRaw)fail('STALE_INDEX');
  if(!validId(id)||!index.profiles.some(p=>p.id===id))fail('INVALID_ID');
  if(storage.getItem(activeKey)!==expectedActiveRaw)fail('STALE_ACTIVE');
  assertIndexCurrent(storage,expectedIndexRaw);
  if(id!==expectedActiveRaw)storage.setItem(activeKey,id);
  if(storage.getItem(activeKey)!==id)fail('WRITE_CONFLICT');
  assertIndexCurrent(storage,expectedIndexRaw);
  return id;
}
// localStorage has no atomic compare-and-swap/multi-key transaction. These checks
// detect observed stale values and interrupted writes, not an undetectable ABA or
// a race between the final check and setItem. Do not claim a cross-tab lock.
root.AcademyProfiles=Object.freeze({indexKey,activeKey,legacySchoolKey,profileKey,readIndex,writeIndex,assertIndexCurrent,assertAvailable,allocateId,captureProfile,assertProfileCurrent,guardProfileStorage,switchActive});
})(typeof window==='undefined'?globalThis:window);
