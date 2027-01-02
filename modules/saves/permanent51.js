/* D51 / D43 candidate: permanent play catalogue. Initial A03 / A02 adoption remains
 * an Immutable IndexedDB transaction (Legacy43). Runtime writes are synchronous
 * to preserve existing reward/exposure rollback: one local key per commit under
 * an exclusive Web Lock. Never reads or writes original or laboratory scopes.
 * No external imports, network, automatic merge or production activation. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyPermanent51=api})(globalThis,()=>{'use strict';
const KEY='academy-aventurier51-catalog-v1',LOCK='academy-aventurier51-writer-v1';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const SOURCE_ID=/^(?:legacy|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;
const avatars=['⚔️','🛡️','🔮','🌿','🦊','⭐'],INDEX='academy-profiles-v1',ACTIVE='academy-active-v1',devices=['academy-motion-v1','academy-graphics-v1','pad-rumble'];
const max=4000000,maxPart=2000000,maxProfiles=100,object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v),own=(o,k)=>Object.hasOwn(o,k);
const exact=(v,ks)=>object(v)&&Object.keys(v).length===ks.length&&ks.every(k=>own(v,k));
const same=(a,b)=>a===b||(Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>same(x,b[i])))||(object(a)&&object(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>own(b,k)&&same(a[k],b[k])));
const fail=(msg,code)=>{const e=Error(msg);if(code)e.code=code;throw e;};
function json(raw,limit=max){if(typeof raw!=='string'||raw.length===0||raw.length>limit)fail('Document de continuité illisible ou trop grand.');try{return JSON.parse(raw)}catch{fail('Document de continuité illisible.');}}
const validName=v=>typeof v==='string'&&v.trim().length>0&&v.length<=30&&!/[\x00-\x1f\x7f-\x9f]/.test(v);
const profile=(p,legacy=false)=>exact(p,['id','name','avatar'])&&(legacy?SOURCE_ID:UUID).test(p.id)&&validName(p.name)&&avatars.includes(p.avatar);
const gameKey=id=>'academy-game04-'+id;
function gameId(k){const m=/^academy-game04-([0-9a-f-]{36})(?:-backup)?$/.exec(k);return m&&UUID.test(m[1])?m[1]:null}
function touchId(k){const m=/^academy-touch-preferences-v1:([0-9a-f-]{36})$/.exec(k);return m&&UUID.test(m[1])?m[1]:null}
function fictionKey(k){const m=/^academy-nal-(?:vault-)?fiction-v1:([0-9a-f-]{36})$/.exec(k);return !!m&&UUID.test(m[1]);}
const permitted=k=>typeof k==='string'&&(k===INDEX||k===ACTIVE||devices.includes(k)||gameId(k)!==null||touchId(k)!==null);
function build({legacy,continuity,touch,validateMetadata=null,displayMetadata=null}={}){
 if(!legacy||typeof legacy.validate!=='function'||typeof legacy.installPayload!=='function'||!continuity||!touch)fail('Modules de continuité indisponibles.');
 const verified=new WeakMap();
 function validateGame(raw,id){
  const v=json(raw,maxPart);
  if(own(v,'saveMeta51')){
   if(typeof validateMetadata!=='function'||!validateMetadata(v.saveMeta51,{profileId:id,sourceKind:'play',edition:'aventurier51'}))fail('Métadonnées permanentes non reconnues.');
   const {saveMeta51,...payload}=v;legacy.validate(JSON.stringify(payload)); // validation only; raw remains exact
  }else legacy.validate(raw);
  return true;
 }
 function validateRecord(k,v){
  if(typeof v!=='string'||v.length>maxPart||!permitted(k))fail('Clé de partie permanente non autorisée.');
  if(k===INDEX){const rows=json(v,60000);if(!Array.isArray(rows)||rows.length>maxProfiles||rows.some(p=>!profile(p))||new Set(rows.map(p=>p.id)).size!==rows.length)fail('Index permanent invalide.');}
  else if(k===ACTIVE){if(!UUID.test(v))fail('Profil permanent invalide.');}
  else if(k===devices[0]){if(!['system','reduce','standard'].includes(v))fail('Préférence de mouvement invalide.');}
  else if(k===devices[1]){if(!['standard','light'].includes(v))fail('Préférence graphique invalide.');}
  else if(k===devices[2]){if(!['on','off'].includes(v))fail('Préférence de vibration invalide.');}
  else if(touchId(k)){const x=json(v,4096);if(!same(x,touch.normalize(x)))fail('Préférence tactile invalide.');}
  else if(gameId(k))validateGame(v,gameId(k));
 }
 function decode(raw){
  if(raw===null)return {schema:1,revision:0,records:{},adoptions:{}};
  const c=json(raw);
  if(!exact(c,['schema','revision','records','adoptions'])||c.schema!==1||!Number.isSafeInteger(c.revision)||c.revision<1||!object(c.records)||!object(c.adoptions)||Object.keys(c.records).length>4*maxProfiles+5||Object.keys(c.adoptions).length>maxProfiles)fail('Catalogue permanent invalide ; aucune remise à zéro.');
  for(const [k,v] of Object.entries(c.records))validateRecord(k,v);
  const rows=own(c.records,INDEX)?json(c.records[INDEX],60000):[];
  if(!own(c.records,ACTIVE)||!rows.some(p=>p.id===c.records[ACTIVE]))fail('Profil permanent actif absent ou incohérent.');
  const sources=new Set();
  for(const [id,a] of Object.entries(c.adoptions)){
   if(!UUID.test(id)||!exact(a,['source','sourceId','archive'])||!continuity.supportedSource(a.source)||!SOURCE_ID.test(a.sourceId)||a.archive!==continuity.backupKey(id,1)||sources.has(a.source+'|'+a.sourceId))fail('Provenance permanente invalide.');
   sources.add(a.source+'|'+a.sourceId);
  }
  return c;
 }
 function readArchive(db,id){
  if(!db||db.name!=='academy-adventure-continuity43'||!UUID.test(id)||db.objectStoreNames.length!==1||!db.objectStoreNames.contains('continuity'))return Promise.reject(Error('Archive locale non reconnue.'));
  return new Promise((resolve,reject)=>{
   let tr;try{tr=db.transaction('continuity','readonly');const s=tr.objectStore('continuity'),p=s.get(continuity.key(id)),a=s.get(continuity.backupKey(id,1));
    tr.onabort=()=>reject(tr.error||Error('Archive illisible.'));
    tr.oncomplete=()=>{try{
     const current=continuity.decode(p.result,id,legacy.validate),original=continuity.decode(a.result,id,legacy.validate);
     if(current.schema!==2||current.revision!==2||original.schema!==1||original.revision!==1||current.source!==original.source||current.payload!==original.payload||current.preferences!==original.preferences)fail('Archive historique non intacte.');
     const prefs=json(current.preferences,8000);
     if(!exact(prefs,['version','profile','values'])||prefs.version!==1||!profile(prefs.profile,true)||!exact(prefs.values,[...devices,'academy-touch-preferences-v1:'+prefs.profile.id]))fail('Préférences archivées inconnues.');
     for(const [k,v] of Object.entries(prefs.values))if(v!==null)validateRecord(k.startsWith('academy-touch-preferences-v1:')?'academy-touch-preferences-v1:'+id:k,v);
     const result=Object.freeze({id,source:current.source,profile:Object.freeze({...prefs.profile}),worldAvailable:JSON.parse(current.payload).world!==null});
     verified.set(result,{current,original,prefs});resolve(result);
    }catch(e){reject(e)}};
   }catch(e){reject(e)}
  });
 }
 async function listArchives(db){
  if(!db||db.name!=='academy-adventure-continuity43')fail('Archive locale non reconnue.');
  const keys=await new Promise((resolve,reject)=>{const tr=db.transaction('continuity','readonly'),r=tr.objectStore('continuity').getAllKeys(undefined,maxProfiles*3+1);tr.onabort=()=>reject(tr.error);tr.oncomplete=()=>resolve(r.result);});
  if(keys.length>maxProfiles*3)fail('Trop d’archives locales ; aucune fusion automatique.');
  const entries=[],warnings=[];
  for(const k of keys){if(typeof k!=='string'||!k.startsWith('adventure:'))continue;const id=k.slice(10);if(!UUID.test(id))continue;try{entries.push(await readArchive(db,id))}catch(e){warnings.push('Archive incompatible : conservée, ouverture impossible.');}}
  return {entries,warnings};
 }
 function writer(native,lease){
  if(typeof lease!=='function'||!lease()||!native?.getItem||!native?.setItem)fail('Verrou permanent requis.');
  let raw=native.getItem(KEY),catalog=decode(raw),draft=null,dirty=false,poisoned=false;
  const volatile=new Map();
  function current(){if(poisoned||!lease()||native.getItem(KEY)!==raw)fail('Partie permanente modifiée ou verrou perdu. Recharge sans écraser.','WRITE_CONFLICT');}
  function atomic(fn){
   current();if(draft)fail('Transaction permanente imbriquée.');
   draft={...catalog,records:{...catalog.records},adoptions:{...catalog.adoptions}};dirty=false;
   try{const result=fn();if(result&&typeof result.then==='function')fail('Transaction permanente asynchrone interdite.');
    if(dirty){if(catalog.revision>=Number.MAX_SAFE_INTEGER)fail('Révision permanente saturée.');
     draft.revision=catalog.revision+1;const next=JSON.stringify(draft);if(next.length>max)fail('Catalogue permanent trop volumineux ; original conservé.');
     // Cross-key references checked before the single atomic storage write.
     const rows=json(draft.records[INDEX],60000);
     if(!rows.some(p=>p.id===draft.records[ACTIVE]))fail('Profil actif absent ; original conservé.');
     current();
     try{native.setItem(KEY,next);}catch(e){try{if(native.getItem(KEY)!==raw)poisoned=true}catch{poisoned=true}throw e;}
     try{if(native.getItem(KEY)!==next)fail('Écriture permanente non confirmée.','WRITE_CONFLICT');}catch(e){poisoned=true;fail('Issue de l’écriture permanente incertaine ; recharge pour vérifier, aucun nouvel enregistrement.','WRITE_CONFLICT');}
     raw=next;catalog=draft;
    }
    return result;
   }finally{draft=null;dirty=false;}
  }
  const access=()=>draft||catalog;
  function getItem(k){current();if(fictionKey(k))return volatile.get(k)??null;if(!permitted(k))fail('Lecture permanente interdite.');return own(access().records,k)?access().records[k]:null;}
  function change(k,v,remove=false){
   current();if(fictionKey(k)){if(remove)volatile.delete(k);else if(typeof v==='string'&&v.length<=100000)volatile.set(k,v);else fail('Journal fictif temporaire trop grand.');return;}
   if(!permitted(k))fail('Écriture permanente interdite.');
   if(!draft)return atomic(()=>change(k,v,remove));
   if(remove){if(own(draft.records,k)){delete draft.records[k];dirty=true;}}
   else{validateRecord(k,v);if(draft.records[k]!==v){draft.records[k]=v;dirty=true;}}
  }
  const storage=Object.freeze({getItem,setItem:(k,v)=>change(k,String(v)),removeItem:k=>change(k,'',true),atomic});
  function summary(){current();const rows=own(catalog.records,INDEX)?json(catalog.records[INDEX],60000):[];return {profiles:rows.map(p=>{const key=gameKey(p.id),hasSave=own(catalog.records,key);let metadata=null;if(hasSave&&typeof displayMetadata==='function'){const v=json(catalog.records[key],maxPart);metadata=displayMetadata(v.saveMeta51,{profileId:p.id,sourceKind:'play',edition:'aventurier51'});}return {...p,hasSave,active:catalog.records[ACTIVE]===p.id,metadata};}),adoptions:Object.entries(catalog.adoptions).map(([id,a])=>({id,...a}))};}
  function install(selection){
   current();const proof=verified.get(selection);if(!proof)fail('Archive locale vérifiée requise ; fichier ou test refusé.');
   const id=selection.id,old=Object.entries(catalog.adoptions).find(([,a])=>a.source===proof.current.source&&a.sourceId===proof.prefs.profile.id);
   if(old){if(old[0]!==id)fail('Une copie permanente de cette partie existe déjà ; aucune fusion.');const exists=summary().profiles.some(p=>p.id===id&&p.hasSave);return {id,status:exists?'already-installed':'retained-archive',active:exists&&catalog.records[ACTIVE]===id};}
   return atomic(()=>{
    const rows=own(draft.records,INDEX)?json(draft.records[INDEX],60000):[];
    if(rows.length>=maxProfiles||rows.some(p=>p.id===id)||own(draft.records,gameKey(id))||own(draft.records,gameKey(id)+'-backup'))fail('Identifiant permanent déjà utilisé ; aucun écrasement.');
    const p={...proof.prefs.profile,id};
    change(INDEX,JSON.stringify([...rows,p]));
    const payload=legacy.installPayload(proof.current.payload,proof.current.source);
    change(gameKey(id),payload);
    // Initial safety copy uses the same validated runtime shape. Both original
    // raw historical payloads remain immutable and byte-identical in IDB.
    change(gameKey(id)+'-backup',payload);
    for(const [k,v] of Object.entries(proof.prefs.values))if(v!==null){const destination=k.startsWith('academy-touch-preferences-v1:')?'academy-touch-preferences-v1:'+id:k;if(!own(draft.records,destination))change(destination,v);}
    if(!own(draft.records,ACTIVE))change(ACTIVE,id);
    draft.adoptions[id]={source:proof.current.source,sourceId:proof.prefs.profile.id,archive:continuity.backupKey(id,1)};dirty=true;
    return {id,status:'installed',active:draft.records[ACTIVE]===id};
   });
  }
  function select(id){current();const p=summary().profiles.find(p=>p.id===id);if(!p||!p.hasSave&&own(catalog.adoptions,id))fail('Partie permanente non disponible ; archive conservée.');storage.setItem(ACTIVE,id);}
  return Object.freeze({storage,summary,install,select});
 }
 async function exclusive(native,locks,task){
  if(typeof locks?.request!=='function')fail('Ce navigateur ne permet pas de protéger un seul enregistrement à la fois. Partie originale conservée.');
  return locks.request(LOCK,{mode:'exclusive',ifAvailable:true},async lock=>{
   if(!lock)fail('Une autre fenêtre Aventurier est ouverte. Ferme-la avant de continuer.');
   let held=true;try{return await task(writer(native,()=>held));}finally{held=false;}
  });
 }
 return Object.freeze({exclusive,readArchive,listArchives});
}
return Object.freeze({build,KEY,LOCK});
});
