(function(root){'use strict';
function validateTransfer(v){const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),strs=x=>Array.isArray(x)&&x.every(y=>typeof y==='string');if(!obj(v)||v.format!=='duo-adventure-academy'||v.version!==1||!obj(v.profile)||typeof v.profile.name!=='string'||!obj(v.save))throw Error('Format de sauvegarde inconnu.');const d=v.save;if(!validSave(d)||!obj(d.history)||!obj(d.ore)||!obj(d.art)||![d.forged,d.owned,d.credited].every(strs)||!validRewards(d.rewards))throw Error('Sauvegarde incomplète ou invalide.');for(const h of Object.values(d.history))if(!obj(h)||typeof h.ok!=='boolean'||!Number.isFinite(h.tries))throw Error('Historique invalide.');if(d.world&&(!obj(d.world.hero)||!Number.isFinite(d.world.hero.x)||!Number.isFinite(d.world.hero.y)||!Number.isFinite(d.world.hero.hp)||!['platforms','enemies','gems','loot'].every(k=>Array.isArray(d.world[k]))))throw Error('État du monde invalide.');return v}

function profileKey(id){return id==='legacy'?'academy-game04':'academy-game04-'+id}
// Older saves may omit fields, but malformed fields must not mask a valid backup.
// Historic boss rewards use numeric level IDs. Keep them unchanged for rollback.
function validRewards(v){return Array.isArray(v)&&v.every(x=>typeof x==='string'||[3,5,9].includes(x))}
function validSave(v){
  const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  return obj(v)&&Number.isFinite(v.money)&&v.money>=0&&Number.isInteger(v.level)&&v.level>=0&&v.level<10
    &&['forged','owned','credited'].every(p=>v[p]==null||(Array.isArray(v[p])&&v[p].every(x=>typeof x==='string')))
    &&(v.rewards==null||validRewards(v.rewards))
    &&['ore','art'].every(p=>v[p]==null||obj(v[p])&&Object.values(v[p]).every(x=>Number.isFinite(x)&&x>=0))
    &&(v.history==null||obj(v.history)&&Object.values(v.history).every(h=>obj(h)&&typeof h.ok==='boolean'&&Number.isFinite(h.tries)));
}
function readSave(storage,key){for(const k of [key,key+'-backup']){try{const v=JSON.parse(storage.getItem(k)||'null');if(validSave(v))return v}catch(e){}}return null}
// Do not rotate a corrupt primary into the only good backup. Write backup first;
// if either write fails, let the caller report that the save was unsuccessful.
function writeSave(storage,key,raw){
  if(!validSave(JSON.parse(raw)))throw Error('Sauvegarde invalide.');
  const previous=storage.getItem(key);
  if(previous&&previous!==raw){let valid=false;try{valid=validSave(JSON.parse(previous))}catch(e){}if(valid)storage.setItem(key+'-backup',previous);}
  storage.setItem(key,raw);
}
root.AcademySaves=Object.freeze({validateTransfer,profileKey,readSave,writeSave});
})(typeof window==='undefined'?globalThis:window);
