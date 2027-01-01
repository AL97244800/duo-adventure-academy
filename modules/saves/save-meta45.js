/* D45 - Métadonnées vérifiables des parties permanentes. Pilote interne.
 * Ne lit aucun stockage historique ; le contrat D43 valide et préserve le payload.
 * Aucune donnée du laboratoire n'est acceptée par ce lecteur. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademySaveMeta45=api})(globalThis,()=>{'use strict';
const SCHEMA=3, META=1, MAX=4000000, MAX_CLOCK=253402300799999;
const SHA=/^[0-9a-f]{40}$/;
const REQUIREMENTS=['jump','dash','shield','sword','lamp','magnet','dive','magic','healspell'];
const own=(x,k)=>Object.hasOwn(x,k),obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,keys)=>obj(x)&&Object.keys(x).length===keys.length&&keys.every(k=>own(x,k));
const int=x=>Number.isSafeInteger(x)&&x>=0;
const clock=x=>int(x)&&x<=MAX_CLOCK;
const fail=msg=>{throw Error(msg)};
const parse=raw=>{if(typeof raw!=='string'||!raw.length||raw.length>MAX)fail('Document de métadonnées absent ou trop volumineux.');try{return JSON.parse(raw)}catch{fail('Document illisible.')}};
function same(a,b){return a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>same(x,b[i]))||obj(a)&&obj(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>own(b,k)&&same(a[k],b[k]));}
function build({continuity,validate,levels,forest,buildId}={}){
 if(!continuity||typeof continuity.decode!=='function'||typeof validate!=='function'||!Array.isArray(levels)||levels.length<10||!forest?.getRoom||!forest.locate||typeof buildId!=='string'||!SHA.test(buildId))fail('Contrat D45 incomplet.');
 const trackers=new WeakMap();
 // derive only from *strictly validated* D42 payload (never world.tick as play time).
 // For non-forest rooms branch geometry is identified from the hero's actual center.
 function facts(payload){
  if(validate(payload)!==true)fail('Sauvegarde incompatible.');
  const d=parse(payload),w=d.world,level=d.level,L=levels[level];
  if(!Number.isInteger(level)||level<0||level>=10||!L||!Array.isArray(d.owned)||!Array.isArray(d.rewards)||!Number.isFinite(d.money)||d.money<0)fail('Progression illisible.');
  let location=null,worldRevision=null;
  if(w!==null&&obj(w)&&w.level===level&&int(w.revision)&&w.revision===(L.revision||1)&&Number.isFinite(w.hero?.x)){
   worldRevision=w.revision;
   const center=w.hero.x+13;
   if(level===0&&w.graphRev===forest.revision&&typeof w.roomId==='string'&&forest.locate(center)===w.roomId){
    const room=forest.getRoom(w.roomId);if(room)location={id:'forest:'+room.id,label:room.name};
   }else if(level!==0){
    const branch=(L.branches||[]).find(b=>center>=b.base&&center<b.base+800);
    if(branch)location={id:'level:'+level+':branch:'+branch.id,label:branch.name};
    else if(center>=0&&center<(L.mainWidth??L.w))location={id:'level:'+level,label:L.name};
   }
  }
  const owned=[...new Set(d.owned)].sort();
  const unlocked=[0];for(let i=1;i<10;i++)if(d.rewards.includes('cleared:'+(i-1))&&owned.includes(REQUIREMENTS[i-1]))unlocked.push(i);
  return {worldRevision,level,location,progress:{coins:d.money,owned,unlocked,ore:{...d.ore},art:{...d.art}}};
 }
 const fields=['schema','lastSavedAt','clockSource','clockFloorMs','observedPlayMs','playTimeComplete','saveKind','build','worldRevision','level','location','progress'];
 function checkMeta(meta,payload){
  if(!exact(meta,fields)||meta.schema!==META||meta.clockSource!=='device'||(meta.clockFloorMs!==null&&!clock(meta.clockFloorMs))||!int(meta.observedPlayMs)||meta.playTimeComplete!==false||![null,'automatic','manual'].includes(meta.saveKind)||!(meta.build===null||typeof meta.build==='string'&&SHA.test(meta.build)))fail('Métadonnées D45 inconnues ou invalides.');
  if(meta.lastSavedAt!==null){
   if(typeof meta.lastSavedAt!=='string'||!clock(Date.parse(meta.lastSavedAt))||new Date(Date.parse(meta.lastSavedAt)).toISOString()!==meta.lastSavedAt||Date.parse(meta.lastSavedAt)!==meta.clockFloorMs||meta.saveKind===null||meta.build===null)fail('Date de sauvegarde invalide.');
  }
  if(meta.saveKind===null&&(meta.build!==null||meta.clockFloorMs!==null||meta.lastSavedAt!==null||meta.observedPlayMs!==0)||meta.saveKind!==null&&meta.build===null)fail('Provenance de la sauvegarde invalide.');
  const found=facts(payload);
  for(const k of ['worldRevision','level','location','progress'])if(!same(meta[k],found[k]))fail('Métadonnées et progression incompatibles.');
  return meta;
 }
 function decode(raw,id){
  const r=parse(raw);
  if(r?.schema===1||r?.schema===2)return continuity.decode(raw,id,validate);
  if(!exact(r,['schema','id','kind','source','revision','payload','preferences','format','saveMeta45'])||r.schema!==SCHEMA)fail('Enveloppe D45 inconnue.');
  // Reuse D43's actual strict identity/provenance checks; v3 is additive only.
  const {saveMeta45,...base}=r;continuity.decode(JSON.stringify({...base,schema:2}),id,validate);
  checkMeta(saveMeta45,r.payload);return r;
 }
 function display(raw,id){
  const r=decode(raw,id);
  if(r.schema!==SCHEMA)return {...facts(r.payload),metadataAvailable:false,lastSavedAt:null,observedPlayMs:null,totalPlayMs:null,saveKind:null,build:null};
  const m=r.saveMeta45;return {...m,metadataAvailable:true,totalPlayMs:m.playTimeComplete?m.observedPlayMs:null};
 }
 function migrate({id,expectedRaw,tx}){
  if(typeof tx!=='function')fail('Transaction manquante.');
  const key=continuity.key(id);
  return tx(t=>{
   const raw=t.get(key);if(raw!==expectedRaw)fail('Conflit : partie modifiée.');
   const old=decode(raw,id);if(old.schema===SCHEMA)return {status:'already-current',raw};
   if(old.schema!==2)fail('Migrer d’abord le format D43.');
   const archive=continuity.backupKey(id,old.revision);if(t.get(archive)!==null)fail('Archive existante ; originale conservée.');
   const revision=old.revision+1;if(!int(revision))fail('Révision maximale.');
   const saveMeta45={schema:META,lastSavedAt:null,clockSource:'device',clockFloorMs:null,observedPlayMs:0,playTimeComplete:false,saveKind:null,build:null,...facts(old.payload)};
   const next=JSON.stringify({...old,schema:SCHEMA,revision,saveMeta45});decode(next,id);
   t.add(archive,raw);t.put(key,next);
   return {status:'migrated',raw:next,archive};
  });
 }
 // Consecutive, genuinely active frames only; exclude focus loss, hidden,
 // overlays/menus, suspended engine, and gaps (sleep, throttling, offline).
 // Retains unsaved time after quota/conflict; one reservation while saving.
 function tracker(id,{now,maxGapMs=1000}={}){
  continuity.key(id);if(typeof now!=='function'||!int(maxGapMs)||maxGapMs<1||maxGapMs>1000)fail('Horloge monotone requise.');
  let prior=null,pending=0,active=false,busy=false;
  const api=Object.freeze({
   sample(state){
    let value;try{value=now()}catch{value=null}const t=Number.isFinite(value)&&value>=0&&Number.isSafeInteger(Math.floor(value))?Math.floor(value):null;
    const on=state?.playing===true&&state?.visible===true&&state?.focused===true&&state?.suspended===false;
    if(t!==null&&prior!==null&&on&&active){const delta=t-prior;if(delta>=0&&delta<=maxGapMs&&int(pending+delta))pending+=delta;}
    active=on&&t!==null;prior=t;return pending;
   },
   pending:()=>pending
  });
  const control={id,reserve(){if(busy)fail('Sauvegarde déjà en cours.');busy=true;return pending;},release(count,committed){if(!busy)fail('Réservation inexistante.');if(committed)pending-=count;busy=false;}};
  trackers.set(api,control);return api;
 }
 async function save({id,expectedRaw,payload,kind,wallNow,playTracker,tx}){
  const key=continuity.key(id),control=trackers.get(playTracker);
  if(!control||control.id!==id||typeof tx!=='function'||!['automatic','manual'].includes(kind)||typeof wallNow!=='function')fail('Contexte de sauvegarde incomplet.');
  if(validate(payload)!==true)fail('Sauvegarde incompatible.');
  const observed=control.reserve();let committed=false;
  try {
   // A bad wall clock must not block gameplay progress. The last timestamp
   // remains unknown until clock is valid and catches up to the last known time.
   const result=await tx(t=>{
    let ms;try{ms=wallNow()}catch{ms=null}
    const raw=t.get(key);if(raw!==expectedRaw)fail('Conflit : partie modifiée.');
    const old=decode(raw,id);if(old.schema!==SCHEMA)fail('Migrer avant la sauvegarde.');
    const prior=old.saveMeta45,floor=prior.clockFloorMs;
    const known=clock(ms)&&(floor===null||ms>=floor);
    const total=prior.observedPlayMs+observed,revision=old.revision+1;
    if(!int(total)||!int(revision))fail('Compteurs hors limites.');
    const saveMeta45={schema:META,lastSavedAt:known?new Date(ms).toISOString():null,clockSource:'device',clockFloorMs:known?ms:floor,observedPlayMs:total,playTimeComplete:prior.playTimeComplete,saveKind:kind,build:buildId,...facts(payload)};
    const next=JSON.stringify({...old,revision,payload,saveMeta45});decode(next,id);
    t.put(key,next);return {status:'saved',raw:next};
   });
   // The D43 IndexedDB adapter resolves only on transaction.oncomplete.
   committed=true;return result;
  }finally{control.release(observed,committed);}
 }
 return Object.freeze({decode,display,migrate,save,tracker,schema:SCHEMA});
}
return Object.freeze({build,SCHEMA,META});
});