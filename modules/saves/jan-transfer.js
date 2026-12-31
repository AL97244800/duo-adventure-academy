/* Copie locale volontaire D32 -> D33. Aucun accès au navigateur dans ce module.
 * Seul le générateur D33 fournit un lecteur D32 en lecture seule.
 * Pas de mutation du profil source, pas de fusion entre aventures existantes.
 */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyJanTransfer=api})(globalThis,()=>{'use strict';
 const MAX_RAW=2000000,MAX_PROFILES=200,MAX_HISTORY=2000;
 const avatars=['⚔️','🛡️','🔮','🌿','🦊','⭐'],approvedNames=['discovery','adventure','expert','legend'];
 const badKeys=new Set(['__proto__','constructor','prototype']);
 const safeKey=k=>typeof k==='string'&&k.length>0&&k.length<=256&&!badKeys.has(k)&&!/[\u0000-\u001f\u007f-\u009f]/u.test(k);
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const own=(x,k)=>Object.hasOwn(x,k);
 const nonneg=x=>Number.isFinite(x)&&x>=0;
 const count=x=>Number.isSafeInteger(x)&&x>=0;
 const rawOk=raw=>typeof raw==='string'&&raw.length>0&&raw.length<=MAX_RAW;
 const fail=message=>{throw Error(message)};
 const parse=(raw,label)=>{if(!rawOk(raw))fail(label+' absente ou trop volumineuse.');try{return JSON.parse(raw)}catch(e){fail(label+' illisible.')}};
 const strings=a=>Array.isArray(a)&&a.length<=MAX_HISTORY*3&&new Set(a).size===a.length&&a.every(safeKey);
 const numberMap=o=>obj(o)&&Object.keys(o).length<=MAX_HISTORY&&Object.entries(o).every(([k,v])=>safeKey(k)&&nonneg(v));
 const counterFields=['tries','errors','stage','masteryReviews'];
 const timeFields=['averageSeconds','due','masteryDue','masteryLastSetback','masteryLastIndependent'];
 const flagFields=['ok','independent','jan15Practice','jan15Autonomous'];
 const historyFields=new Set([...counterFields,...timeFields,...flagFields]);
 function historyOk(h){return obj(h)&&Object.keys(h).length<=MAX_HISTORY&&Object.entries(h).every(([id,row])=>safeKey(id)&&obj(row)&&typeof row.ok==='boolean'&&count(row.tries)&&Object.entries(row).every(([k,v])=>historyFields.has(k)&&(counterFields.includes(k)?count(v):timeFields.includes(k)?nonneg(v):typeof v==='boolean'))&&(!row.independent||row.ok)&&(!row.jan15Autonomous||row.independent===true));}
 const verbs=new Set(['cueillir','tenir','voir','recevoir']);
 const tenses=new Set(['indicatif présent','imparfait','futur simple','conditionnel présent','passé simple','passé composé','plus-que-parfait','infinitif présent','infinitif passé','participe présent','participe passé','impératif présent']);
 const janId=id=>{if(typeof id!=='string')return false;const a=id.split('|'),[v,t,i]=a;if(a.length!==3||!verbs.has(v)||!tenses.has(t)||!(/^[0-5]$/).test(i))return false;return Number(i)<(/^(?:infinitif|participe)/u.test(t)?1:t==='impératif présent'?3:6)};
 function adapter(source){if(typeof source!=='function')fail('Copie absente dans cette édition.');return Object.freeze({getItem:k=>source(k)});}
 function list(source,profiles){
  const read=adapter(source),raw=read.getItem(profiles.indexKey);
  if(raw===null)return {indexRaw:null,profiles:[]};
  const sourceProfiles=parse(raw,'Liste des aventures du 15 janvier');
  if(!Array.isArray(sourceProfiles)||sourceProfiles.length>MAX_PROFILES||sourceProfiles.some(p=>!obj(p)||typeof p.id!=='string'||p.id!==p.id.toLowerCase()||typeof p.name!=='string'||!p.name.trim()||p.name.length>30||!avatars.includes(p.avatar)))fail('Liste des aventures du 15 janvier invalide.');
  const index=profiles.readIndex(read);if(index.raw!==raw)fail('La liste du 15 janvier a changé ; relis-la.');
  return {indexRaw:raw,profiles:index.profiles.map(p=>({id:p.id,name:p.name,avatar:p.avatar}))};
 }
 function checkedSave(raw,saves,jan32){
  const v=parse(raw,'Sauvegarde du 15 janvier');
  const required=['schema','difficulty','world','money','ore','art','forged','owned','weapon','climb','credited','rewards','level','history','jan15State'];
  if(!obj(v)||v.schema!==2||required.some(k=>!own(v,k))||Object.keys(v).some(k=>!required.includes(k))||!approvedNames.includes(v.difficulty)||!nonneg(v.money)||!numberMap(v.ore)||!numberMap(v.art)||![v.forged,v.owned,v.credited].every(strings)||!Array.isArray(v.rewards)||v.rewards.length>MAX_HISTORY*3||new Set(v.rewards).size!==v.rewards.length||v.rewards.some(x=>typeof x==='string'?!safeKey(x):![3,5,9].includes(x))||!(v.weapon===null||safeKey(v.weapon))||typeof v.climb!=='boolean'||!historyOk(v.history)||!Number.isInteger(v.level)||v.level<0||v.level>=10)fail('Progression du 15 janvier invalide ou incomplète.');
  if(v.world!==null&&!saves.validWorld(v.world,v.level))fail('Position du 15 janvier incompatible : aucune copie effectuée.');
  const j=v.jan15State;if(!obj(j)||Object.keys(j).length!==2||!Array.isArray(j.events)||j.events.length>1024||!Array.isArray(j.seen)||j.seen.length>196||new Set(j.seen).size!==j.seen.length||!j.seen.every(janId)||JSON.stringify(jan32.clean(j.events))!==JSON.stringify(j.events))fail('Bilan du 15 janvier invalide ou incomplet.');
  if(saves.validateTransfer({format:'duo-adventure-academy',version:1,profile:{name:'Copie locale'},save:v}).save!==v)fail('Migration de sauvegarde inattendue.');
  return v;
 }
 function copy({source,target,sourceId,sourceIndexRaw,targetIndexRaw,profiles,saves,jan32,randomUUID}={}){
  const read=adapter(source),index=list(source,profiles);
  if(index.indexRaw===null||index.indexRaw!==sourceIndexRaw)fail('La liste du 15 janvier a changé ; relis-la.');
  const chosen=index.profiles.find(p=>p.id===sourceId);if(!chosen)fail('Aventure du 15 janvier inconnue.');
  const sourceToken=profiles.captureProfile(read,sourceId,sourceIndexRaw);
  const save=checkedSave(sourceToken.primaryRaw,saves,jan32);
  // D32 loaded the legacy history first, then overlaid the primary save.
  // Preserve exactly that effective history in the new independent UUID profile.
  if(sourceId==='legacy'&&sourceToken.legacySchoolRaw!==null){
   const oldHistory=parse(sourceToken.legacySchoolRaw,'Historique du 15 janvier');
   if(!historyOk(oldHistory))fail('Historique du 15 janvier invalide : aucune copie effectuée.');
   save.history={...oldHistory,...save.history};
  }
  if(!historyOk(save.history))fail('Historique fusionné trop volumineux.');
  const raw=JSON.stringify(save);if(!rawOk(raw))fail('Progression à copier trop volumineuse.');
  const destination=profiles.readIndex(target);
  if(destination.raw!==targetIndexRaw)fail('La liste des défis a changé ; recharge le jeu.');
  if(destination.profiles.length>=MAX_PROFILES)fail('Trop d’aventures dans cette édition.');
  const active=target.getItem(profiles.activeKey);
  const id=profiles.allocateId(target,targetIndexRaw,randomUUID);
  const profile={id,name:'Copie du 15 janvier',avatar:chosen.avatar};
  profiles.assertProfileCurrent(read,sourceToken);
  profiles.assertAvailable(target,id,targetIndexRaw);
  if(target.getItem(profiles.activeKey)!==active)fail('Profil des défis modifié : recharge le jeu.');
  const key=profiles.profileKey(id);
  // The target key has never existed. Do not retry or remove it on conflict:
  // another tab may own a newly appearing key. The source remains authoritative.
  target.setItem(key,raw);
  try{
   if(target.getItem(key)!==raw||target.getItem(key+'-backup')!==null)fail('Écriture concurrente détectée.');
   profiles.assertProfileCurrent(read,sourceToken);
   if(target.getItem(profiles.activeKey)!==active)fail('Profil des défis modifié.');
   const next=[...destination.profiles,profile],indexRaw=profiles.writeIndex(target,targetIndexRaw,next);
   if(target.getItem(key)!==raw||target.getItem(key+'-backup')!==null)fail('Copie modifiée dans un autre onglet.');
   return {id,profile,indexRaw,profiles:next};
  }catch(e){fail('Copie non confirmée (un fichier local peut être orphelin). Reviens au jeu du 15 janvier ; aucune écriture n’y a été faite. '+e.message)}
 }
 return Object.freeze({list,copy});
});
