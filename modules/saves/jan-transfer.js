/* Copie locale volontaire D32 -> D33/D35 ou D33 -> D35. Aucun accès au navigateur dans ce module.
 * Seuls les générateurs concernés fournissent des lecteurs en lecture seule.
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
 const isDay=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
 const rewardFields=['version','points','coins','day','misses','help'];
 const rewardPairs=[[0,0],[10,3],[6,2],[4,1],[3,1],[2,1]];
 const validReward=r=>obj(r)&&Object.keys(r).length===rewardFields.length&&rewardFields.every(k=>own(r,k))&&r.version===1&&rewardPairs.some(([p,c])=>r.points===p&&r.coins===c)&&isDay(r.day)&&Number.isInteger(r.misses)&&r.misses>=0&&r.misses<=3&&['none','hint','explanation'].includes(r.help);
 function historyOk(h,version=32){
  return obj(h)&&Object.keys(h).length<=MAX_HISTORY&&Object.entries(h).every(([id,row])=>{
   if(!safeKey(id)||!obj(row)||typeof row.ok!=='boolean'||!count(row.tries)||row.independent&&!row.ok||row.jan15Autonomous&&row.independent!==true)return false;
   if(!Object.entries(row).every(([k,v])=>historyFields.has(k)?(counterFields.includes(k)?count(v):timeFields.includes(k)?nonneg(v):typeof v==='boolean'):version===33&&(
      k==='reward34'?validReward(v):k==='effort34Earned'?count(v)&&v<=10:k==='coins34Earned'?count(v)&&v<=3:false)))return false;
   if(version===33){
    const r=row.reward34;
    if(r&&r.points>0&&!row.ok)return false;
    const earned=own(row,'effort34Earned')||own(row,'coins34Earned');
    if(earned&&(!r||!own(row,'effort34Earned')||!own(row,'coins34Earned')||row.effort34Earned>r.points||row.coins34Earned>r.coins))return false;
   }
   return true;
  });
 }
 const verbs=new Set(['cueillir','tenir','voir','recevoir']);
 const tenses=new Set(['indicatif présent','imparfait','futur simple','conditionnel présent','passé simple','passé composé','plus-que-parfait','infinitif présent','infinitif passé','participe présent','participe passé','impératif présent']);
 const janId=id=>{if(typeof id!=='string')return false;const a=id.split('|'),[v,t,i]=a;if(a.length!==3||!verbs.has(v)||!tenses.has(t)||!(/^[0-5]$/).test(i))return false;return Number(i)<(/^(?:infinitif|participe)/u.test(t)?1:t==='impératif présent'?3:6)};
 function adapter(source){if(typeof source!=='function')fail('Copie absente dans cette édition.');return Object.freeze({getItem:k=>source(k)});}
 function list(source,profiles,sourceVersion=32){
  if(sourceVersion!==32&&sourceVersion!==33)fail('Version de copie non reconnue.');
  const label=sourceVersion===33?'des défis':'du 15 janvier',read=adapter(source),raw=read.getItem(profiles.indexKey);
  if(raw===null)return {indexRaw:null,profiles:[]};
  const sourceProfiles=parse(raw,'Liste des aventures '+label);
  if(!Array.isArray(sourceProfiles)||sourceProfiles.length>MAX_PROFILES||sourceProfiles.some(p=>!obj(p)||typeof p.id!=='string'||p.id!==p.id.toLowerCase()||typeof p.name!=='string'||!p.name.trim()||p.name.length>30||!avatars.includes(p.avatar)))fail('Liste des aventures '+label+' invalide.');
  const index=profiles.readIndex(read);if(index.raw!==raw)fail('La liste '+label+' a changé ; relis-la.');
  return {indexRaw:raw,profiles:index.profiles.map(p=>({id:p.id,name:p.name,avatar:p.avatar}))};
 }
 function checkedSave(raw,saves,jan32,sourceVersion,jan33){
  const label=sourceVersion===33?'des défis':'du 15 janvier';
  const v=parse(raw,'Sauvegarde '+label);
  const required=['schema','difficulty','world','money','ore','art','forged','owned','weapon','climb','credited','rewards','level','history','jan15State'];
  if(!obj(v)||v.schema!==2||required.some(k=>!own(v,k))||Object.keys(v).some(k=>!required.includes(k))||!approvedNames.includes(v.difficulty)||!nonneg(v.money)||!numberMap(v.ore)||!numberMap(v.art)||![v.forged,v.owned,v.credited].every(strings)||!Array.isArray(v.rewards)||v.rewards.length>MAX_HISTORY*3||new Set(v.rewards).size!==v.rewards.length||v.rewards.some(x=>typeof x==='string'?!safeKey(x):![3,5,9].includes(x))||!(v.weapon===null||safeKey(v.weapon))||typeof v.climb!=='boolean'||!historyOk(v.history,sourceVersion)||!Number.isInteger(v.level)||v.level<0||v.level>=10)fail('Progression '+label+' invalide ou incomplète.');
  if(v.world!==null&&!saves.validWorld(v.world,v.level))fail('Position '+label+' incompatible : aucune copie effectuée.');
  const j=v.jan15State;
  if(sourceVersion===33){
   // A D33 profile copied from D32 but not yet selected may legitimately
   // lack the optional program. D33 already restores the default in that case.
   // If present, an invalid program is refused rather than silently replaced.
   if(!jan33||typeof jan33.clean!=='function'||typeof jan33.cleanSeen!=='function'||typeof jan33.validateProgram!=='function'||jan33.maxEvents!==4096||jan33.cardCount!==1297||
      !obj(j)||!own(j,'events')||!own(j,'seen')||Object.keys(j).some(k=>!['events','seen','program'].includes(k))||
      !Array.isArray(j.events)||j.events.length>jan33.maxEvents||JSON.stringify(jan33.clean(j.events))!==JSON.stringify(j.events)||
      !Array.isArray(j.seen)||j.seen.length>jan33.cardCount||JSON.stringify(jan33.cleanSeen(j.seen))!==JSON.stringify(j.seen)||
      own(j,'program')&&!jan33.validateProgram(j.program))fail('Bilan '+label+' invalide ou incomplet.');
  }else if(!obj(j)||Object.keys(j).length!==2||!Array.isArray(j.events)||j.events.length>1024||!Array.isArray(j.seen)||j.seen.length>196||new Set(j.seen).size!==j.seen.length||!j.seen.every(janId)||!jan32||JSON.stringify(jan32.clean(j.events))!==JSON.stringify(j.events))fail('Bilan '+label+' invalide ou incomplet.');
  if(saves.validateTransfer({format:'duo-adventure-academy',version:1,profile:{name:'Copie locale'},save:v}).save!==v)fail('Migration de sauvegarde inattendue.');
  return v;
 }
 function copy({source,target,sourceId,sourceIndexRaw,targetIndexRaw,profiles,saves,jan32,sourceVersion=32,jan33,randomUUID}={}){
  if(sourceVersion!==32&&sourceVersion!==33)fail('Version de copie non reconnue.');
  const label=sourceVersion===33?'des défis':'du 15 janvier';
  const read=adapter(source),index=list(source,profiles,sourceVersion);
  if(index.indexRaw===null||index.indexRaw!==sourceIndexRaw)fail('La liste '+label+' a changé ; relis-la.');
  const chosen=index.profiles.find(p=>p.id===sourceId);if(!chosen)fail('Aventure '+label+' inconnue.');
  const sourceToken=profiles.captureProfile(read,sourceId,sourceIndexRaw);
  const save=checkedSave(sourceToken.primaryRaw,saves,jan32,sourceVersion,jan33);
  // D32 loaded the legacy history first, then overlaid the primary save.
  // Preserve exactly that effective history in the new independent UUID profile.
  if(sourceId==='legacy'&&sourceToken.legacySchoolRaw!==null){
   const oldHistory=parse(sourceToken.legacySchoolRaw,'Historique '+label);
   if(!historyOk(oldHistory,sourceVersion))fail('Historique '+label+' invalide : aucune copie effectuée.');
   save.history={...oldHistory,...save.history};
  }
  if(!historyOk(save.history,sourceVersion))fail('Historique fusionné trop volumineux.');
  const raw=JSON.stringify(save);if(!rawOk(raw))fail('Progression à copier trop volumineuse.');
  const destination=profiles.readIndex(target);
  if(destination.raw!==targetIndexRaw)fail('La liste des défis a changé ; recharge le jeu.');
  if(destination.profiles.length>=MAX_PROFILES)fail('Trop d’aventures dans cette édition.');
  const active=target.getItem(profiles.activeKey);
  const id=profiles.allocateId(target,targetIndexRaw,randomUUID);
  const profile={id,name:sourceVersion===33?'Copie Défis 01':'Copie du 15 janvier',avatar:chosen.avatar};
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
  }catch(e){fail('Copie non confirmée (un fichier local peut être orphelin). Reviens dans l’édition d’origine ; aucune écriture n’y a été faite. '+e.message)}
 }
 return Object.freeze({list,copy});
});
