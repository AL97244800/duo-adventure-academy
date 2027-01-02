'use strict';
/* Standalone internal prototype. Never writes source files or publishes. */
const fs=require('node:fs'),path=require('node:path');
const {renderPreview,storageCode}=require('./build-preview.cjs');
const ROOT=path.join(__dirname,'..'),NS='conjugaison-defis-academie-03';
const shared=['modules/lumea/school.js','modules/lumea/adaptive/jan15.js','modules/lumea/adaptive/study-memory.js','modules/lumea/adaptive/transfer-questions36.js','modules/lumea/adaptive/context-assessment42.js','modules/lumea/adaptive/diagnostic-state42.js','modules/worlds/levels.js','modules/worlds/forest.js','modules/ui/touch-preferences.js','modules/saves/storage.js','modules/saves/save-meta51.js','modules/saves/profiles.js','modules/saves/jan-transfer.js','modules/saves/continuity43.js','modules/saves/legacy43.js','modules/saves/permanent51.js'];
const lib=(p,root=ROOT)=>{const s=fs.readFileSync(path.join(root,p),'utf8');if(/<\/script\b/i.test(s))throw Error('Module non intégrable '+p);return '<script>\n/* '+p+' */\n'+s+'\n</script>'};
const depsCode=`const j=AcademyJan15,s=AcademySchool,deps={profiles:AcademyProfiles,janTransfer:AcademyJanTransfer,continuity:AcademyContinuity43,touch:AcademyTouchPreferences,saves:AcademySaves,jan35:j.buildAcademy(s),study35:AcademyStudy35.build(s),context42:AcademyContext42.build(AcademyTransfer36.build(s,j)),diagnostic42:AcademyDiagnosticState42.build(s,j),levels:AcademyWorlds.levels,forest:AcademyForest.adult};const legacy=AcademyLegacy43.build(deps),permanent=AcademyPermanent51.build({legacy,continuity:AcademyContinuity43,touch:AcademyTouchPreferences,validateMetadata:AcademySaveMeta51.validate,displayMetadata:AcademySaveMeta51.display});`;
const routeGuard=`if(window.top!==window||self.origin==='null'||location.search||location.hash)throw Error('Ouvre le candidat permanent directement, sans mode test.');`;
const opening=`function openDB(){return new Promise((ok,ko)=>{const r=indexedDB.open(AcademyLegacy43.DB_NAME,1);r.onupgradeneeded=()=>{r.result.createObjectStore('continuity')};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error||Error('Archives locales indisponibles.'));r.onblocked=()=>ko(Error('Une autre fenêtre utilise les archives.'))})}`;
function renderChooser({sourceRoot=ROOT}={}){
 const ui=`(()=>{'use strict';const $=id=>document.getElementById(id),status=$('status'),results=$('results');const say=s=>{status.textContent=s};const text=(tag,s)=>{const n=document.createElement(tag);n.textContent=s;return n};const button=(id,label,fn)=>{const b=text('button',label);if(id)b.id=id;b.addEventListener('click',()=>busy(fn));return b};let running=false;
 async function busy(fn){if(running)return;running=true;for(const b of document.querySelectorAll('button'))b.disabled=true;try{await fn()}catch(e){say('Aucune partie d’origine modifiée. '+e.message)}finally{running=false;for(const b of document.querySelectorAll('button'))b.disabled=false;}}
 ${depsCode}
 ${opening}
 const label=source=>source===AcademyContinuity43.SOURCE?'Académie 03':source===AcademyContinuity43.SOURCE_A02?'Académie 02':'Édition inconnue';
 function card(name,desc){const a=document.createElement('article');a.append(text('h2',name),text('p',desc));results.append(a);return a}
 const show=()=>results.replaceChildren();
 function play(id){return permanent.exclusive(window.localStorage,navigator.locks,writer=>{writer.select(id);}).then(()=>location.href='jeu.html')}
 function showInstall(selection){show();const a=card(selection.profile.avatar+' '+selection.profile.name,'Copie figée · '+label(selection.source)+'. L’original demeure accessible, sans synchronisation ni fusion.');a.append(button('install51','Installer cette copie permanente',()=>install(selection.id)));}
 async function install(id){const db=await openDB();try{const outcome=await permanent.exclusive(window.localStorage,navigator.locks,async w=>w.install(await permanent.readArchive(db,id)));show();const retained=outcome.status==='retained-archive';const a=card(retained?'Archive conservée':'Copie permanente prête',retained?'La partie permanente n’est plus disponible. L’archive n’est pas écrasée : une récupération assistée reste nécessaire.':outcome.status==='already-installed'?'Cette copie existe déjà, elle n’a pas été écrasée.':'Copie installée. L’archive initiale et l’original sont conservés.');if(!retained)a.append(button('open51','Ouvrir cette aventure',()=>play(id)));say(retained?'Aucune recréation automatique.':'Installation terminée, aucune activation automatique.');}finally{db.close()}}
 async function prepare(list,profile){const db=await openDB();let changed=false;try{const selection=await permanent.exclusive(window.localStorage,navigator.locks,async ()=>{
   const existing=(await permanent.listArchives(db)).entries.filter(x=>x.source===list.sourceEdition&&x.profile.id===profile.id);if(existing.length>1)throw Error('Plusieurs archives anciennes : sélection assistée requise.');if(existing.length===1)return existing[0];
   const staged=legacy.stage({storage:window.localStorage,consent:true,sourceId:profile.id,indexRaw:list.indexRaw,sourceEdition:list.sourceEdition,destinationId:crypto.randomUUID()});
   const result=await legacy.adopt(db,staged);changed=!result.sourceUnchanged;
   return permanent.readArchive(db,staged.id);
 });showInstall(selection);say(changed?'La source a changé après la copie figée. Rien n’est fusionné ; vérifie avant installation.':'Archive locale prête. Confirme séparément son installation.');}finally{db.close()}}
 async function source(sourceEdition){${routeGuard}show();const l=legacy.list(window.localStorage,true,sourceEdition);if(!l.profiles.length){say('Aucune '+label(sourceEdition)+' indexée sur cet appareil. Rien n’est créé.');return;}for(const p of l.profiles){const a=card(p.avatar+' '+p.name,'Source : '+label(sourceEdition)+' sur cet appareil. Copie volontaire, aucune écriture à la source.');a.append(button('', 'Préparer une copie de cette aventure',()=>prepare(l,p)));}say('Choisis la partie à copier. Les autres restent inchangées.')}
 async function pending(){${routeGuard}const db=await openDB();try{show();const r=await permanent.listArchives(db);for(const x of r.entries){const a=card(x.profile.avatar+' '+x.profile.name,'Archive locale · '+label(x.source)+'. Déjà installée ou encore à installer ; jamais de fusion automatique.');a.append(button('','Vérifier cette archive',()=>showInstall(x)));}for(const w of r.warnings)results.append(text('p',w));say(r.entries.length?'Choisis une archive.':'Aucune archive locale vérifiée.');}finally{db.close()}}
 async function profiles(){${routeGuard}show();const s=await permanent.exclusive(window.localStorage,navigator.locks,w=>w.summary());for(const p of s.profiles){const adoption=s.adoptions.find(x=>x.id===p.id);const a=card(p.avatar+' '+p.name,(p.active?'Profil actif':'Partie permanente indépendante')+(adoption?' · origine '+label(adoption.source):''));a.append(text('p','Dernière sauvegarde : '+(p.metadata?.lastSavedAt||'date inconnue')),text('p','Temps de jeu : '+(p.metadata?.playTime||'durée inconnue')));if(p.hasSave||!s.adoptions.some(x=>x.id===p.id))a.append(button('','Reprendre',()=>play(p.id)));else a.append(text('p','Partie indisponible : archive conservée.'));}say(s.profiles.length?'Choisis ton aventure permanente.':'Aucune partie permanente installée.');}
 for(const [id,fn] of [['find51',()=>source(AcademyContinuity43.SOURCE)],['find39',()=>source(AcademyContinuity43.SOURCE_A02)],['pending51',pending],['profiles51',profiles]])$(id).addEventListener('click',()=>busy(fn));
})();`;
 return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>Aventurier · pilote interne</title><style>body{margin:0 auto;padding:16px;max-width:720px;color:#f4f4dc;background:#172b35;font:16px/1.5 system-ui}h1{font-size:clamp(24px,6vw,36px)}button{display:block;width:100%;margin:8px 0;padding:10px;min-height:44px;background:#32585b;color:#fff4d1;border:1px solid #9dbba9;border-radius:8px;font:inherit;cursor:pointer}article{padding:12px;border:1px solid #759389;border-radius:12px;margin:9px 0;background:#203d43}button:focus-visible{outline:3px solid #ffdc84}#status{padding:8px;background:#123039}</style></head><body><main><h1>Aventurier · pilote interne</h1><p>Données fictives uniquement pour ce prototype. Ne remplace pas les Académies 02/03.</p><button id="profiles51">Mes aventures permanentes</button><button id="find51">Autoriser et retrouver mes aventures de l’Académie 03</button><button id="find39">Autoriser et retrouver mes aventures de l’Académie 02</button><button id="pending51">Retrouver une archive déjà préparée</button><p id="status" role="status">Aucune lecture des anciennes éditions avant ton autorisation.</p><div id="results"></div></main>'+shared.map(p=>lib(p,sourceRoot)).join('\n')+'<script>'+ui+'</script></body></html>';
}
function renderGame({sourceRoot=ROOT}={}){
 let h=renderPreview({sourceRoot,namespace:NS});
 const replace=(a,b)=>{if(h.split(a).length!==2)throw Error('Ancre permanente ambiguë '+a.slice(0,100));h=h.replace(a,b)};
 replace('<head>',"<head><meta name=\"referrer\" content=\"no-referrer\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; connect-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'\">");
 // Preserve only the feature flag scope; the physical adapter is separate.
 replace(storageCode(NS),"const previewStoragePrefix='academy-preview:conjugaison-defis-academie-03:play:';\nconst localStorage=permanentSession.storage;\nconst readD32Source=null,readD33Source=null,readD35Source=null,readD39Source=null;");
 replace("const devMode=new URLSearchParams(location.search).get('dev')==='1';","const devMode=false;");
 replace("if(!profiles.some(p=>p.id==='legacy')){profiles.unshift({...legacyProfile});indexRaw=AcademyProfiles.writeIndex(localStorage,indexRaw,profiles)}if(!profiles.some(p=>p.id===activeProfile))activeProfile='legacy';","if(!profiles.some(p=>p.id===activeProfile)||activeProfile==='legacy')throw Error('Sélection permanente absente.');");
 const anchor="let guard=null,ticket=null;try{ensureProfileCurrent();const raw=JSON.stringify(makeSavePayload());guard=AcademyProfiles.guardProfileStorage(localStorage,profileToken);if(saveMeta51Mode&&!meta51Session)throw Error('Métadonnées non initialisées : sauvegarde suspendue');const decorate=saveMeta51Mode?args=>{ticket=meta51Session.prepare({...args,kind:intent==='manual'?'manual':'automatic'});return ticket.metadata}:undefined;const worldSaved=window.AcademySaves.writeSave(guard,profileSaveKey(),raw,decorate);profileToken=guard.snapshot();if(ticket)meta51Session.commit(ticket);";
 replace(anchor,"let guard=null,ticket=null;try{const committed=localStorage.atomic(()=>{ensureProfileCurrent();const raw=JSON.stringify(makeSavePayload());const transactionGuard=AcademyProfiles.guardProfileStorage(localStorage,profileToken);if(saveMeta51Mode&&!meta51Session)throw Error('Métadonnées non initialisées : sauvegarde suspendue');const decorate=saveMeta51Mode?args=>{ticket=meta51Session.prepare({...args,kind:intent==='manual'?'manual':'automatic'});return ticket.metadata}:undefined;const worldSaved=window.AcademySaves.writeSave(transactionGuard,profileSaveKey(),raw,decorate);return {worldSaved,token:transactionGuard.snapshot()}});const worldSaved=committed.worldSaved;profileToken=committed.token;if(ticket)meta51Session.commit(ticket);");
 // Visible provenance also in the protected game's own profile selector:
 // two copies can share the same historical name and ID across editions.
 replace("b.textContent=p.avatar+' '+p.name+(p.id===activeProfile?", "b.textContent=p.avatar+' '+p.name+permanentOrigin(p.id)+(p.id===activeProfile?");
 const homeA="(p?.avatar||'⚔️')+' '+(p?.name||'Mon aventure')";
 if(h.split(homeA).length!==3)throw Error('Ancre profil permanent ambiguë');
 h=h.replaceAll(homeA,()=>homeA+'+permanentOrigin(p?.id)');
 replace("(typeof p?.avatar==='string'?p.avatar:'⚔️')+' '+(typeof p?.name==='string'?p.name:'Mon aventure');","(typeof p?.avatar==='string'?p.avatar:'⚔️')+' '+(typeof p?.name==='string'?p.name:'Mon aventure')+permanentOrigin(p?.id);");
 const before='<script>\n(()=>{\nconst devMode=false;';
 const newStart=`${['modules/saves/continuity43.js','modules/saves/legacy43.js','modules/saves/permanent51.js'].map(p=>lib(p,sourceRoot)).join('\n')}
<script>
(async()=>{try{${routeGuard}
window.__ACADEMY_VIEWPORT51__=true;window.__ACADEMY_MENU44__=true;window.__ACADEMY_CORRECTION47__=true;window.__ACADEMY_WORKSPACE49__=true;window.__ACADEMY_PERMANENT51_EDITION__='aventurier51';window.__ACADEMY_SAVE_META51__=true;
${depsCode}
await permanent.exclusive(window.localStorage,navigator.locks,async permanentSession=>{
 const info=permanentSession.summary(),selected=info.profiles.find(p=>p.active);
 const permanentOrigin=id=>{const a=info.adoptions.find(x=>x.id===id);return a?' · '+(a.source===AcademyContinuity43.SOURCE_A02?'Académie 02':'Académie 03'):''};
 if(!selected||!selected.hasSave&&info.adoptions.some(x=>x.id===selected.id))throw Error('Sauvegarde permanente absente ; aucune restauration automatique.');
 (()=>{\nconst devMode=false;`;
 replace(before,newStart);
 replace('requestAnimationFrame(frame);\n})();\n</script>',`requestAnimationFrame(frame);
})();
 // Existing game pagehide listener commits before releasing this lease.
 await new Promise(resolve=>window.addEventListener('pagehide',resolve,{once:true}));
 });
 }catch(e){const main=document.createElement('main');main.id='permanent51Blocked';const h=document.createElement('h2');h.textContent='Aventurier : reprise protégée';const p=document.createElement('p');p.textContent=e.message;const a=document.createElement('a');a.href='index.html';a.textContent='Revenir au choix de partie';main.append(h,p,a);document.body.replaceChildren(main);}
})();window.addEventListener('pageshow',e=>{if(e.persisted)location.replace('index.html')});
</script>`);
 if(h.includes("window.localStorage.getItem('academy-preview:"))throw Error('Lecteur d’une ancienne édition dans le jeu permanent.');
 return h;
}
function build(destination){if(fs.existsSync(destination))throw Error('Dossier neuf requis.');fs.mkdirSync(destination);fs.writeFileSync(path.join(destination,'index.html'),renderChooser());fs.writeFileSync(path.join(destination,'jeu.html'),renderGame())}
if(require.main===module)build(process.argv[2]);
module.exports={renderChooser,renderGame,build};
