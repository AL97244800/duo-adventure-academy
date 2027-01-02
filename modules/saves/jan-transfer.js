/* Copie locale volontaire D32 -> D33/D35/D39, D33 -> D35/D39 ou D35 -> D39/D42, D39 -> D42. Aucun accès au navigateur dans ce module.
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
 const sameJson=(a,b)=>a===b||(Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>sameJson(x,b[i])))||(obj(a)&&obj(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>own(b,k)&&sameJson(a[k],b[k])));
 const sourceLabel=v=>v===42?'de l’Académie 03':v===39?'de l’Académie 02':v===35?'de l’Académie 01':v===33?'des défis':'du 15 janvier';
 const sourceSupported=v=>[32,33,35,39].includes(v);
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
   if(!Object.entries(row).every(([k,v])=>historyFields.has(k)?(counterFields.includes(k)?count(v):timeFields.includes(k)?nonneg(v):typeof v==='boolean'):version>=33&&(
      k==='reward34'?validReward(v):k==='effort34Earned'?count(v)&&v<=10:k==='coins34Earned'?count(v)&&v<=3:false)))return false;
   if(version>=33){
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
  if(!sourceSupported(sourceVersion))fail('Version de copie non reconnue.');
  const label=sourceLabel(sourceVersion),read=adapter(source),raw=read.getItem(profiles.indexKey);
  if(raw===null)return {indexRaw:null,profiles:[]};
  const sourceProfiles=parse(raw,'Liste des aventures '+label);
  if(!Array.isArray(sourceProfiles)||sourceProfiles.length>MAX_PROFILES||sourceProfiles.some(p=>!obj(p)||typeof p.id!=='string'||p.id!==p.id.toLowerCase()||typeof p.name!=='string'||!p.name.trim()||p.name.length>30||!avatars.includes(p.avatar)))fail('Liste des aventures '+label+' invalide.');
  const index=profiles.readIndex(read);if(index.raw!==raw)fail('La liste '+label+' a changé ; relis-la.');
  return {indexRaw:raw,profiles:index.profiles.map(p=>({id:p.id,name:p.name,avatar:p.avatar}))};
 }
 function checkedSave(raw,saves,jan32,sourceVersion,jan33,jan35,study35){
  const label=sourceLabel(sourceVersion);
  const v=parse(raw,'Sauvegarde '+label);
  const required=['schema','difficulty','world','money','ore','art','forged','owned','weapon','climb','credited','rewards','level','history','jan15State'];
  if(!obj(v)||v.schema!==2||required.some(k=>!own(v,k))||Object.keys(v).some(k=>!required.includes(k)&&!(sourceVersion>=35&&k==='study35State')&&!(sourceVersion===42&&['context42State','diagnostic42State'].includes(k)))||!approvedNames.includes(v.difficulty)||!nonneg(v.money)||!numberMap(v.ore)||!numberMap(v.art)||![v.forged,v.owned,v.credited].every(strings)||!Array.isArray(v.rewards)||v.rewards.length>MAX_HISTORY*3||new Set(v.rewards).size!==v.rewards.length||v.rewards.some(x=>typeof x==='string'?!safeKey(x):![3,5,9].includes(x))||!(v.weapon===null||safeKey(v.weapon))||typeof v.climb!=='boolean'||!historyOk(v.history,sourceVersion)||!Number.isInteger(v.level)||v.level<0||v.level>=10)fail('Progression '+label+' invalide ou incomplète.');
  if(v.world!==null&&!saves.validWorld(v.world,v.level))fail('Position '+label+' incompatible : aucune copie effectuée.');
  const j=v.jan15State;
  if(sourceVersion>=33){
   const jan=sourceVersion>=35?jan35:jan33;
   // A D33 profile copied from D32 but not yet selected may legitimately
   // lack the optional program. D33 already restores the default in that case.
   // If present, an invalid program is refused rather than silently replaced.
   if(!jan||typeof jan.clean!=='function'||typeof jan.cleanSeen!=='function'||typeof jan.validateProgram!=='function'||jan.maxEvents!==4096||jan.cardCount!==1297||
      !obj(j)||!own(j,'events')||!own(j,'seen')||Object.keys(j).some(k=>!['events','seen','program'].includes(k))||
      !Array.isArray(j.events)||j.events.length>jan.maxEvents||JSON.stringify(jan.clean(j.events))!==JSON.stringify(j.events)||
      !Array.isArray(j.seen)||j.seen.length>jan.cardCount||JSON.stringify(jan.cleanSeen(j.seen))!==JSON.stringify(j.seen)||
      own(j,'program')&&!jan.validateProgram(j.program))fail('Bilan '+label+' invalide ou incomplet.');
  }else if(!obj(j)||Object.keys(j).length!==2||!Array.isArray(j.events)||j.events.length>1024||!Array.isArray(j.seen)||j.seen.length>196||new Set(j.seen).size!==j.seen.length||!j.seen.every(janId)||!jan32||JSON.stringify(jan32.clean(j.events))!==JSON.stringify(j.events))fail('Bilan '+label+' invalide ou incomplet.');
  if(sourceVersion>=35){
   // La copie D32/D33 non encore ouverte dans D35 peut ne pas avoir d'état
   // de mémorisation. En revanche un état présent doit être conservable au
   // complet ; jamais de nettoyage silencieux des données source.
   if(!study35||typeof study35.clean!=='function'||study35.cardCount!==1297)fail('Vérification Académie indisponible.');
   if(own(v,'study35State')){
    const study=v.study35State,normalized=study35.clean(study);
    if(!sameJson(study,normalized)||Object.keys(study.cards).some(id=>!j.seen.includes(id)))fail('Mémorisation '+label+' invalide ou incomplète.');
   }else if(j.events.some(e=>['memorize','recall-exam'].includes(e.mode)))fail('Mémorisation '+label+' absente.');
  }
  if(saves.validateTransfer({format:'duo-adventure-academy',version:1,profile:{name:'Copie locale'},save:v}).save!==v)fail('Migration de sauvegarde inattendue.');
  return v;
 }
 function copy({source,target,sourceId,sourceIndexRaw,targetIndexRaw,profiles,saves,jan32,sourceVersion=32,jan33,jan35,study35,randomUUID}={}){
  if(!sourceSupported(sourceVersion))fail('Version de copie non reconnue.');
  const label=sourceLabel(sourceVersion);
  const read=adapter(source),index=list(source,profiles,sourceVersion);
  if(index.indexRaw===null||index.indexRaw!==sourceIndexRaw)fail('La liste '+label+' a changé ; relis-la.');
  const chosen=index.profiles.find(p=>p.id===sourceId);if(!chosen)fail('Aventure '+label+' inconnue.');
  const sourceToken=profiles.captureProfile(read,sourceId,sourceIndexRaw);
  const save=checkedSave(sourceToken.primaryRaw,saves,jan32,sourceVersion,jan33,jan35,study35);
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
  const profile={id,name:sourceVersion===39?'Copie Académie 02':sourceVersion===35?'Copie Académie 01':sourceVersion===33?'Copie Défis 01':'Copie du 15 janvier',avatar:chosen.avatar};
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
 // D43 internal validator only. Do not enable old cross-edition copy for D42.
 function validateD42Payload(raw,{saves,jan35,study35,context42,diagnostic42,levels,forest}={}){
  const v=checkedSave(raw,saves,null,42,null,jan35,study35);
  const j=v.jan15State;
  if(!own(j,'program')||!sameJson(j.program,jan35.validateProgram(j.program))||
     !own(v,'study35State')||!own(v,'context42State')||!own(v,'diagnostic42State')||
     !obj(v.context42State)||!obj(v.diagnostic42State)||
     !context42||typeof context42.clean!=='function'||!sameJson(v.context42State,context42.clean(v.context42State))||
     !diagnostic42||typeof diagnostic42.clean!=='function'||!sameJson(v.diagnostic42State,diagnostic42.clean(v.diagnostic42State)))fail('État pédagogique Académie 03 incompatible : aucune copie.');
  const w=v.world;
  if(!Array.isArray(levels)||!forest||typeof forest.locate!=='function'||!Number.isInteger(forest.revision))fail('Vérification géographique indisponible.');
  if(w!==null){
   const l=levels[v.level];
   if(!l||w.revision!==(l.revision||1)||!Number.isInteger(w.tick)||typeof w.gate!=='boolean'||!Number.isInteger(w.wait)||
      !['play','next','victory'].includes(w.mode)||!Array.isArray(w.shots)||!Number.isFinite(w.cam))fail('Géométrie ou état de la position non reconnu.');
   const point=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<l.w&&y>=-500&&y<=1100;
   if(!point(w.hero.x,w.hero.y)||!point(...w.hero.checkpoint))fail('Position incompatible.');
   if(v.level===0&&(w.graphRev!==forest.revision||w.roomId!==forest.locate(w.hero.x+13)||!w.roomId||!forest.locate(w.hero.checkpoint[0]+13)))fail('Carte de forêt incompatible.');
  }
  return v;
 }
 // D39 is the exact Académie02 source contract. New D42 states must be
 // absent in that source and are created empty only in the installed copy.
 // The original raw payload remains byte-identical in both IDB envelopes.
 function upgradeD39Payload(raw,deps={}){
  const {saves,jan35,study35,context42,diagnostic42}=deps;
  const v=checkedSave(raw,saves,null,39,null,jan35,study35);
  if(!own(v.jan15State,'program')||!own(v,'study35State')||!context42||typeof context42.clean!=='function'||!diagnostic42||typeof diagnostic42.clean!=='function')fail('État pédagogique Académie 02 incomplet : aucune copie.');
  const next=JSON.stringify({...v,context42State:context42.clean(null),diagnostic42State:diagnostic42.clean(null)});
  validateD42Payload(next,deps);
  return next;
 }
 function validateD42LegacyHistory(raw){const h=parse(raw,'Historique Académie 03');if(!historyOk(h,42))fail('Ancien historique Académie 03 invalide.');return h;}
 return Object.freeze({list,copy,validateD42Payload,validateD42LegacyHistory,upgradeD39Payload});
});
