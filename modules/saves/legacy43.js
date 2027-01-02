/* D43: explicit read-only adoption from exact A03 and A02 playable editions.
 * Internal pilot. No activation of Aventurier, uploaded source, real NAL vault,
 * write or cleanup of the historical localStorage scope. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyLegacy43=api})(globalThis,()=>{'use strict';
const PREFIX='academy-preview:conjugaison-defis-academie-03:play:';
const DB_NAME='academy-adventure-continuity43',STORE='continuity';
const ID=/^(?:legacy|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;
const avatars=['⚔️','🛡️','🔮','🌿','🦊','⭐'];
const keys=['academy-motion-v1','academy-graphics-v1','pad-rumble'];
const fail=msg=>{throw Error(msg)};
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,ks)=>object(x)&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k));
const same=(a,b)=>a===b||(Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>same(x,b[i])))||(object(a)&&object(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k])));
const parse=(raw,label,max)=>{if(typeof raw!=='string'||raw.length===0||raw.length>max)fail(label+' absente ou trop volumineuse.');try{return JSON.parse(raw)}catch{fail(label+' illisible.')}};
const yes=consent=>{if(consent!==true)fail('Autorisation explicite requise.')};
function build({profiles,janTransfer,continuity,touch,saves,jan35,study35,context42,diagnostic42,levels,forest}={}){
 if(!profiles||!janTransfer||!continuity||!touch||typeof janTransfer.validateD42Payload!=='function'||typeof janTransfer.upgradeD39Payload!=='function'||typeof continuity.supportedSource!=='function')fail('Vérification des Académies 02/03 indisponible.');
 const deps={saves,jan35,study35,context42,diagnostic42,levels,forest};
 const prefix=source=>{if(!continuity.supportedSource(source))fail('Édition d’origine non reconnue.');return 'academy-preview:'+source+':play:';};
 function installPayload(raw,source=continuity.SOURCE){
  if(source===continuity.SOURCE_A02)return janTransfer.upgradeD39Payload(raw,deps);
  if(source!==continuity.SOURCE)fail('Édition d’origine non reconnue.');
  janTransfer.validateD42Payload(raw,deps);return raw;
 }
 const validate=(raw,source=continuity.SOURCE)=>{installPayload(raw,source);return true};
 const staged=new WeakMap();
 function index(storage,consent,sourceEdition=continuity.SOURCE){
  yes(consent);if(!storage||typeof storage.getItem!=='function')fail('Stockage historique indisponible.');
  const scoped=prefix(sourceEdition),raw=storage.getItem(scoped+profiles.indexKey);
  if(raw===null)return {indexRaw:null,profiles:[],sourceEdition};
  const rows=parse(raw,'Liste des aventures',60000);
  if(!Array.isArray(rows)||rows.length>200||rows.some(p=>!exact(p,['id','name','avatar'])||
    typeof p.id!=='string'||!ID.test(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>30||/[\u0000-\u001f\u007f-\u009f]/u.test(p.name)||!avatars.includes(p.avatar))||
    new Set(rows.map(p=>p.id)).size!==rows.length)fail('Liste des aventures de l’édition sélectionnée invalide.');
  if(storage.getItem(scoped+profiles.indexKey)!==raw)fail('Liste des aventures modifiée.');
  return {indexRaw:raw,profiles:rows.map(p=>({...p})),sourceEdition};
 }
 function stage({storage,consent,sourceId,indexRaw,destinationId,sourceEdition=continuity.SOURCE}={}){
  yes(consent);if(typeof sourceId!=='string'||!ID.test(sourceId))fail('Profil historique non reconnu.');
  const scoped=prefix(sourceEdition),listed=index(storage,true,sourceEdition),profile=listed.profiles.find(p=>p.id===sourceId);
  if(!profile||listed.indexRaw!==indexRaw||indexRaw===null)fail('Sélection périmée ou inconnue.');
  const sourceKey=profiles.profileKey(sourceId),touchKey=touch.key(sourceId);
  const allow=new Set([profiles.indexKey,profiles.activeKey,sourceKey,sourceKey+'-backup',...keys,touchKey,...(sourceId==='legacy'?[profiles.legacySchoolKey]:[])]);
  const read=Object.freeze({getItem(k){if(!allow.has(k))fail('Clé historique non autorisée.');return storage.getItem(scoped+k);}});
  const token=profiles.captureProfile(read,sourceId,indexRaw);
  if(token.primaryRaw===null)fail('Aucune sauvegarde principale : secours conservé, retour à l’édition d’origine.');
  const payload=JSON.parse(installPayload(token.primaryRaw,sourceEdition));
  if(sourceId==='legacy'&&token.legacySchoolRaw!==null){
   const old=janTransfer.validateD42LegacyHistory(token.legacySchoolRaw);
   // D42 overlays primary history on old legacy-school history. Refuse when
   // migration would need to synthesize or omit durable rows outside payload.
   if(Object.keys(old).some(id=>!Object.hasOwn(payload.history,id)))fail('Historique ancien non intégralement repris dans la sauvegarde : conserver l’original.');
  }
  const preferences=Object.fromEntries([...keys,touchKey].map(k=>[k,read.getItem(k)]));
  if(preferences[keys[0]]!==null&&!['system','reduce','standard'].includes(preferences[keys[0]])||
     preferences[keys[1]]!==null&&!['standard','light'].includes(preferences[keys[1]])||
     preferences[keys[2]]!==null&&!['on','off'].includes(preferences[keys[2]]))fail('Préférences inconnues : original conservé.');
  if(preferences[touchKey]!==null){const p=parse(preferences[touchKey],'Commandes tactiles',4096);if(!same(p,touch.normalize(p)))fail('Commandes tactiles incompatibles.');}
  const current=()=>{profiles.assertProfileCurrent(read,token);if(Object.entries(preferences).some(([k,v])=>read.getItem(k)!==v))fail('Préférences modifiées ; recommencer la sélection.');};
  current();
  const raw=continuity.prepare({id:destinationId,sourceKind:'legacy-play',sourceEdition,sourceKey,payload:token.primaryRaw,
    preferences:JSON.stringify({version:1,profile,values:preferences}),validate});
  const result=Object.freeze({id:destinationId,profile:Object.freeze({...profile}),worldAvailable:payload.world!==null,sourceEdition});
  staged.set(result,{raw,current,pending:false,used:false});return result;
 }
 function adopt(db,selection){
  const stage=staged.get(selection);
  if(!stage||stage.pending||stage.used)return Promise.reject(Error('Sélection interne manquante ou déjà utilisée.'));
  try{stage.current();if(db?.name!==DB_NAME||db.objectStoreNames.length!==1||!db.objectStoreNames.contains(STORE))fail('Base de continuité non autorisée.');}
  catch(e){return Promise.reject(e);}
  stage.pending=true;
  const id=selection.id,k=continuity.key(id),a=continuity.backupKey(id,1);
  // One transaction adds immutable v1 archive and current v2. Both destination
  // keys must be absent; no PUT over an existing adventure. No source mutation.
  return new Promise((resolve,reject)=>{
   let tr,reason;
   try{
    tr=db.transaction(STORE,'readwrite');const s=tr.objectStore(STORE);
    const p=s.get(k),q=s.get(a);let left=2;
    const finish=()=>{if(--left!==0)return;try{
      if(p.result!==undefined||q.result!==undefined)fail('Une partie ou archive porte déjà cet identifiant.');
      stage.current();
      const old=continuity.decode(stage.raw,id,validate);
      const next=JSON.stringify({...old,schema:2,revision:2,format:continuity.formatForSource(old.source)});
      continuity.decode(next,id,validate);
      s.add(stage.raw,a);s.add(next,k);
     }catch(e){reason=e;tr.abort();}};
    p.onsuccess=q.onsuccess=finish;
    tr.onabort=()=>{stage.pending=false;reject(reason||tr.error||Error('Transaction interrompue ; aucune adoption.'))};
    tr.onerror=()=>{};
    tr.oncomplete=()=>{stage.pending=false;stage.used=true;let sourceUnchanged=true;try{stage.current()}catch{sourceUnchanged=false}
      resolve(Object.freeze({id,archive:a,status:'adopted-local-snapshot',sourceUnchanged,activate:false}));};
   }catch(e){stage.pending=false;reason=e;try{tr?.abort()}catch{}reject(e)}
  });
 }
 return Object.freeze({list:index,stage,adopt,validate,installPayload});
}
return Object.freeze({build,PREFIX,DB_NAME,STORE});
});