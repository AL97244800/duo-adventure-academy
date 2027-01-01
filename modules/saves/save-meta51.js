/* D51 - Métadonnées de sauvegarde locales, transaction primaire synchrone.
 * Le contrat ne contient ni nom, ni réponse scolaire, ni identifiant réseau. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademySaveMeta51=api})(globalThis,()=>{
'use strict';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const PROFILE=/^(?:legacy|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
const EDITION=/^[a-z0-9][a-z0-9-]{0,40}$/;
const MIN=Date.parse('2000-01-01T00:00:00Z'),MAX=Date.parse('2100-01-01T00:00:00Z')-1,MAX_RAW=4000000;
const int=x=>Number.isSafeInteger(x)&&x>=0;
const validTime=x=>int(x)&&x>=MIN&&x<=MAX;
const iso=x=>validTime(x)?new Date(x).toISOString():null;
const validISO=x=>x===null||typeof x==='string'&&validTime(Date.parse(x))&&new Date(Date.parse(x)).toISOString()===x;
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,keys)=>object(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const fields=['schema','adventureId','profileId','sourceKind','edition','writer','origin','createdAt','lastSavedAt','lastSessionStartedAt','sessionId','observedPlayMs','playTimeComplete','saveKind','sequence','clockFloorMs','backup'];
const bindingOK=x=>object(x)&&typeof x.profileId==='string'&&PROFILE.test(x.profileId)&&['play','test'].includes(x.sourceKind)&&typeof x.edition==='string'&&EDITION.test(x.edition);
const snapshotId=m=>m.adventureId+':'+m.sequence;
const equal=(a,b)=>a===b||object(a)&&object(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
function validSnapshotId(x){if(typeof x!=='string')return false;const [id,seq,...more]=x.split(':');return !more.length&&UUID.test(id)&&/^[1-9][0-9]*$/.test(seq)&&int(Number(seq));}
function validate(m,binding={}){
 if(!object(binding)||!exact(m,fields)||m.schema!==1||m.writer!=='daa-d51-v1'||!bindingOK(m)||typeof m.adventureId!=='string'||!UUID.test(m.adventureId)||typeof m.sessionId!=='string'||!UUID.test(m.sessionId)||!['new','legacy'].includes(m.origin)||!validISO(m.createdAt)||!validISO(m.lastSavedAt)||!validISO(m.lastSessionStartedAt)||!int(m.observedPlayMs)||m.playTimeComplete!==(m.origin==='new')||!['automatic','manual'].includes(m.saveKind)||!int(m.sequence)||m.sequence<1||!(m.clockFloorMs===null||validTime(m.clockFloorMs)))return null;
 for(const k of ['profileId','sourceKind','edition'])if(Object.hasOwn(binding,k)&&binding[k]!==m[k])return null;
 if(m.origin==='legacy'&&m.createdAt!==null||m.lastSavedAt!==null&&Date.parse(m.lastSavedAt)!==m.clockFloorMs)return null;
 const dates=[m.createdAt,m.lastSavedAt,m.lastSessionStartedAt];const b=m.backup;
 if(b!==null){
  if(!exact(b,['snapshotId','savedAt','copiedAt'])||!(b.snapshotId===null||validSnapshotId(b.snapshotId))||!validISO(b.savedAt)||!validISO(b.copiedAt)||b.snapshotId===null&&b.savedAt!==null||b.savedAt!==null&&b.copiedAt!==null&&Date.parse(b.savedAt)>Date.parse(b.copiedAt))return null;
  if(b.snapshotId!==null){const [id,seq]=b.snapshotId.split(':');if(id!==m.adventureId||Number(seq)>=m.sequence)return null;}
  // Backup may be a different historical device-clock timeline.
  if(b.copiedAt!==null&&(m.clockFloorMs===null||Date.parse(b.copiedAt)>m.clockFloorMs))return null;
 }
 if(dates.some(d=>d!==null&&(m.clockFloorMs===null||Date.parse(d)>m.clockFloorMs)))return null;
 if(m.createdAt!==null&&m.lastSessionStartedAt!==null&&Date.parse(m.lastSessionStartedAt)>m.clockFloorMs)return null;
 return Object.freeze({...m,backup:b===null?null:Object.freeze({...b})});
}
function rawState(raw,binding={}){
 if(typeof raw!=='string'||raw.length===0||raw.length>MAX_RAW)return {present:false,meta:null};
 try{const x=JSON.parse(raw),present=object(x)&&Object.hasOwn(x,'saveMeta51');return {present,meta:present&&x.schema===2?validate(x.saveMeta51,binding):null};}catch{return {present:false,meta:null}}
}
function fromRaw(raw,binding={}){return rawState(raw,binding).meta;}
// Trusted D43 migration only. Original raw snapshot and source archive retain
// their old profile/scope bytes; a subsequent destination write may carry the
// adventure lineage and original known timestamps, never a Lab identity.
function rebind(meta,from,to){
 const old=validate(meta,from);if(!old||!bindingOK(to)||old.sourceKind!=='play'||to.sourceKind!=='play')throw Error('Métadonnées de migration non autorisées.');
 const next=validate({...old,profileId:to.profileId,sourceKind:to.sourceKind,edition:to.edition,backup:null},to);
 if(!next)throw Error('Métadonnées de migration incompatibles.');return next;
}
function createSession({binding,previous,previousFromBackup=false,newAdventure=false,wallNow,monoNow,randomUUID,maxGapMs=1000}={}){
 if(!bindingOK(binding)||typeof wallNow!=='function'||typeof monoNow!=='function'||typeof randomUUID!=='function'||!int(maxGapMs)||maxGapMs<1||maxGapMs>1000)throw Error('Contexte local des métadonnées indisponible.');
 binding={profileId:binding.profileId,sourceKind:binding.sourceKind,edition:binding.edition};
 let last=validate(previous,binding),fromBackup=previousFromBackup===true,pending=0,previousFrame=null,activeFrame=false,reservation=null;
 const makeId=()=>{const id=randomUUID();if(typeof id!=='string'||!UUID.test(id))throw Error('Identifiant de métadonnées invalide.');return id;};
 const adventureId=last?.adventureId||makeId(),sessionId=makeId(),origin=last?.origin||(newAdventure?'new':'legacy');
 let opened;try{opened=wallNow()}catch{opened=null}
 const openedAt=validTime(opened)&&(last?.clockFloorMs==null||opened>=last.clockFloorMs)?opened:null;
 function interrupt(){previousFrame=null;activeFrame=false;}
 function sample(on){
  if(on!==true){interrupt();return pending;}
  let n;try{n=monoNow()}catch{n=null}
  const t=Number.isFinite(n)&&n>=0&&Number.isSafeInteger(Math.floor(n))?Math.floor(n):null;
  if(t===null){interrupt();return pending;}
  if(activeFrame&&previousFrame!==null){const delta=t-previousFrame;if(delta>=0&&delta<=maxGapMs&&int(pending+delta))pending+=delta;}
  previousFrame=t;activeFrame=true;return pending;
 }
 function prepare({previousRaw,backupRaw,rotate,kind='automatic'}={}){
  if(reservation||typeof rotate!=='boolean'||!['automatic','manual'].includes(kind)||![previousRaw,backupRaw].every(x=>x===null||typeof x==='string'&&x.length<=MAX_RAW)||rotate&&previousRaw===null)throw Error('Préparation de sauvegarde non valide.');
  const inspected=rawState(fromBackup?backupRaw:previousRaw,binding),actual=inspected.meta;if((inspected.present&&!actual)||(last?!equal(actual,last):inspected.present))throw Error('Métadonnées devenues périmées ; recharge le profil.');
  let ms;try{ms=wallNow()}catch{ms=null}
  const oldFloor=last?.clockFloorMs??null,known=validTime(ms)&&(oldFloor===null||ms>=oldFloor),floor=known?ms:oldFloor,date=known?iso(ms):null;
  const sessionAt=known&&openedAt!==null&&openedAt<=ms?iso(openedAt):null;
  const createdAt=last?last.createdAt:(origin==='new'?date:null);
  const foundBackup=fromRaw(rotate?previousRaw:backupRaw,binding),backupExists=rotate?previousRaw!==null:backupRaw!==null;
  const sequence=(last?.sequence||0)+1;const oldBackupMeta=foundBackup?.adventureId===adventureId&&foundBackup.sequence<sequence?foundBackup:null;
  let backup=null;
  if(backupExists){const id=oldBackupMeta?snapshotId(oldBackupMeta):null,savedAt=oldBackupMeta?.lastSavedAt??null;
   const copy=rotate?date:id!==null&&last?.backup?.snapshotId===id&&last.backup.savedAt===savedAt?last.backup.copiedAt:null;
   const copiedAt=copy!==null&&savedAt!==null&&Date.parse(copy)<Date.parse(savedAt)?null:copy;
   // A legacy backup has no ID; its copy operation may be recorded only
   // in the new primary after successful rotation, never as original date.
   backup={snapshotId:id,savedAt,copiedAt};
  }
  const total=(last?.observedPlayMs||0)+pending;
  if(!int(total)||!int(sequence))throw Error('Compteurs de sauvegarde hors limites.');
  const metadata=validate({schema:1,adventureId,...binding,writer:'daa-d51-v1',origin,createdAt,lastSavedAt:date,lastSessionStartedAt:sessionAt,sessionId,observedPlayMs:total,playTimeComplete:origin==='new',saveKind:kind,sequence,clockFloorMs:floor,backup},binding);
  if(!metadata)throw Error('Métadonnées incompatibles ; sauvegarde suspendue.');
  reservation=Object.freeze({metadata,pendingMs:pending});return reservation;
 }
 function commit(ticket){if(ticket!==reservation||!ticket)throw Error('Confirmation de sauvegarde non valide.');last=ticket.metadata;fromBackup=false;pending-=ticket.pendingMs;reservation=null;return last;}
 function abort(ticket){if(ticket&&ticket===reservation)reservation=null;}
 return Object.freeze({sample,interrupt,prepare,commit,abort,current:()=>last,pending:()=>pending});
}
function formatDate(value){
 if(!validISO(value)||value===null)return null;
 try{return new Intl.DateTimeFormat('fr-FR',{dateStyle:'medium',timeStyle:'medium'}).format(new Date(value))}catch{return null}
}
function display(meta,binding={}){
 const m=validate(meta,binding);
 if(!m)return Object.freeze({available:false,lastSavedAt:null,createdAt:null,lastSessionStartedAt:null,playTime:null,backupSavedAt:null,backupCopiedAt:null});
 const h=Math.floor(m.observedPlayMs/3600000),min=Math.floor(m.observedPlayMs/60000)%60,sec=Math.floor(m.observedPlayMs/1000)%60;
 return Object.freeze({available:true,lastSavedAt:formatDate(m.lastSavedAt),createdAt:formatDate(m.createdAt),lastSessionStartedAt:formatDate(m.lastSessionStartedAt),
 playTime:h+' h '+min+' min '+sec+' s enregistrées'+(m.playTimeComplete?' depuis la création':' depuis l’activation des métadonnées ; durée antérieure inconnue'),
 backupSavedAt:formatDate(m.backup?.savedAt??null),backupCopiedAt:formatDate(m.backup?.copiedAt??null)});
}
return Object.freeze({validate,fromRaw,rebind,createSession,display,formatDate,snapshotId});
});