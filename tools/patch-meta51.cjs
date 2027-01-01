'use strict';
function patchStorage(s){
 const edit=(a,b)=>{if(s.split(a).length!==2)throw Error('D51 storage anchor '+a.slice(0,40));s=s.replace(a,b)};
 edit('function writeSave(storage,key,raw){','function writeSave(storage,key,raw,decorate){');
 const marker='  const previous=storage.getItem(key);\n  if(previous&&previous!==raw)';
 edit(marker,`  const previous=storage.getItem(key);
  // D51: the new primary contains the metadata of this exact successful
  // write. No second metadata key can advance if primary setItem fails.
  // Backup remains the previous byte-exact snapshot. Its rotation happens
  // first (legacy behavior); if primary fails, the old primary is unchanged.
  if(decorate!==undefined){
    if(typeof decorate!=='function'||!root.AcademySaveMeta51)throw Error('Métadonnées indisponibles.');
    const backupRaw=storage.getItem(key+'-backup');let rotate=false,old=null;
    try{old=JSON.parse(previous);if(!validSave(old)||old.world!=null&&!validWorld(old.world,old.level))old=null}catch(e){}
    if(old){let fullBackup=false;try{const b=JSON.parse(backupRaw);fullBackup=validSave(b)&&b.world!=null&&validWorld(b.world,b.level)}catch(e){}rotate=old.world!=null||!fullBackup}
    const meta=decorate({previousRaw:previous,backupRaw,rotate});
    if(!root.AcademySaveMeta51.validate(meta))throw Error('Métadonnées de sauvegarde invalides.');
    next.saveMeta51=meta;raw=JSON.stringify(next);
    if(rotate)storage.setItem(key+'-backup',previous);
    storage.setItem(key,raw);return worldSaved;
  }
  if(previous&&previous!==raw)`);
 return s;
}
function patchIndex(s){
 const edit=(a,b)=>{if(s.split(a).length!==2)throw Error('D51 index anchor '+a.slice(0,60));s=s.replace(a,b)};
 edit('<script src="modules/saves/storage.js"></script>','<script src="modules/saves/storage.js"></script>\n<script src="modules/saves/save-meta51.js"></script>');
 edit("const menu44=window.__ACADEMY_MENU44__===true;","const menu44=window.__ACADEMY_MENU44__===true;\nconst saveMeta51Mode=window.__ACADEMY_SAVE_META51__===true;");
 edit('let pendingWorld=null;',`let pendingWorld=null,meta51Session=null,meta51Binding=null;
function meta51UUID(){
 const crypto=globalThis.crypto;if(crypto?.randomUUID)return crypto.randomUUID();
 const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
 const h=Array.from(b,v=>v.toString(16).padStart(2,'0')).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
}
function bootMeta51(v){
 if(!saveMeta51Mode||meta51Session)return;
 try{
  const edition=!devMode&&window.__ACADEMY_PERMANENT51_EDITION__==='aventurier51'?'aventurier51':isolatedPreview?/^academy-preview:([a-z0-9-]+):(?:play|dev):$/.exec(previewStoragePrefix)?.[1]:'root';
  meta51Binding={profileId:activeProfile,sourceKind:devMode?'test':'play',edition};
  const fresh=!v&&!!profileToken&&profileToken.primaryRaw===null&&profileToken.backupRaw===null&&(activeProfile!=='legacy'||profileToken.legacySchoolRaw===null);
  const chosen=AcademySaveMeta51.validate(v?.saveMeta51,meta51Binding),primary=AcademySaveMeta51.fromRaw(profileToken?.primaryRaw,meta51Binding);if(v&&Object.hasOwn(v,'saveMeta51')&&!chosen)throw Error('Métadonnées antérieures invalides ; originale conservée.');const previousFromBackup=!!chosen&&(!primary||AcademySaveMeta51.snapshotId(primary)!==AcademySaveMeta51.snapshotId(chosen));
  meta51Session=AcademySaveMeta51.createSession({binding:meta51Binding,previous:v?.saveMeta51,previousFromBackup,newAdventure:fresh,wallNow:()=>Date.now(),monoNow:()=>performance.now(),randomUUID:meta51UUID});
  const m=meta51Session.current();if(m)$('#saveStatus').title=meta51Date(m);else if(v)$('#saveStatus').title='Dernière sauvegarde : date antérieure inconnue';
 }catch(e){meta51Session=null;recoveryRequired=true;$('#saveStatus').textContent='⚠ Métadonnées de sauvegarde indisponibles : original conservé.';/* Restore old progress, but do not invite unsaved play. */}
}
function meta51Date(m){return 'Dernière sauvegarde : '+(AcademySaveMeta51.formatDate(m?.lastSavedAt??null)||'date inconnue')+' (heure de l’appareil)'}
function meta51ProfileInfo(id){
 if(!meta51ModeReady())return '';
 try{const key=AcademySaves.profileKey(id),v=AcademySaves.readSave(localStorage,key);if(!v)return 'Aucune sauvegarde lisible';const m=AcademySaveMeta51.display(v.saveMeta51,{...meta51Binding,profileId:id});return 'Dernière sauvegarde : '+(m.lastSavedAt||'date inconnue')+(m.playTime?' · '+m.playTime:'');}catch{return 'Date indisponible'}
}
function meta51ModeReady(){return saveMeta51Mode&&!!meta51Binding}
function refreshMeta51Details(){
 const panel=$('#saveMeta51Details');if(!panel||!meta51ModeReady())return;const m=meta51Session?.current(),p=AcademySaveMeta51.display(m||null,meta51Binding);
 let backup=null,copy=null,exists=false;try{const raw=localStorage.getItem(AcademySaves.profileKey(activeProfile)+'-backup');exists=raw!==null;backup=AcademySaveMeta51.fromRaw(raw,meta51Binding);if(backup&&m?.backup?.snapshotId===AcademySaveMeta51.snapshotId(backup)&&m.backup.savedAt===backup.lastSavedAt)copy=AcademySaveMeta51.formatDate(m.backup.copiedAt)}catch{}
 const rows=['Première sauvegarde de l’aventure : '+(p.createdAt||'date inconnue'),'Dernière sauvegarde : '+(p.lastSavedAt||'date inconnue'),'Dernière session : '+(p.lastSessionStartedAt||'date inconnue'),'Temps de jeu : '+(p.playTime||'durée inconnue'),'Sauvegarde de secours : '+(!exists?'aucune':AcademySaveMeta51.formatDate(backup?.lastSavedAt??null)||'date d’origine inconnue'),'Date de copie du secours : '+(copy||'inconnue ou non vérifiable'),'Les dates reflètent l’horloge de cet appareil. Les dates pédagogiques sont distinctes.'];
 panel.replaceChildren(...rows.map(text=>{const el=document.createElement('p');el.textContent=text;el.style.margin='4px 0';return el}));
}
`);
 edit('function saveAcademy(){if(switchingProfile)','function saveAcademy(intent){if(switchingProfile)');
 edit("let guard=null;try{ensureProfileCurrent();const raw=JSON.stringify(makeSavePayload());guard=AcademyProfiles.guardProfileStorage(localStorage,profileToken);const worldSaved=window.AcademySaves.writeSave(guard,profileSaveKey(),raw);profileToken=guard.snapshot();",`let guard=null,ticket=null;try{ensureProfileCurrent();const raw=JSON.stringify(makeSavePayload());guard=AcademyProfiles.guardProfileStorage(localStorage,profileToken);if(saveMeta51Mode&&!meta51Session)throw Error('Métadonnées non initialisées : sauvegarde suspendue');const decorate=saveMeta51Mode?args=>{ticket=meta51Session.prepare({...args,kind:intent==='manual'?'manual':'automatic'});return ticket.metadata}:undefined;const worldSaved=window.AcademySaves.writeSave(guard,profileSaveKey(),raw,decorate);profileToken=guard.snapshot();if(ticket)meta51Session.commit(ticket);`);
 edit("$('#saveStatus').title=menu44?'Dernière sauvegarde de cette session : '+new Date().toLocaleString('fr-FR'):'Dernière sauvegarde : '+new Date().toLocaleTimeString();return true}catch(e){if(guard)","$('#saveStatus').title=saveMeta51Mode?meta51Date(meta51Session.current()):menu44?'Dernière sauvegarde de cette session : '+new Date().toLocaleString('fr-FR'):'Dernière sauvegarde : '+new Date().toLocaleTimeString();return true}catch(e){if(ticket)meta51Session.abort(ticket);if(guard)");
 edit("const key=profileSaveKey(),v=window.AcademySaves.readSave(localStorage,key);if(!v)","const key=profileSaveKey(),v=window.AcademySaves.readSave(localStorage,key);if(saveMeta51Mode)bootMeta51(v);if(!v)");
 edit("b.textContent=p.avatar+' '+p.name+(p.id===activeProfile?' · En cours':' · Reprendre');b.onclick=()=>switchProfile(p.id);","b.textContent=p.avatar+' '+p.name+(p.id===activeProfile?' · En cours':' · Reprendre');if(meta51ModeReady()){const note=document.createElement('small');note.style.display='block';note.style.whiteSpace='normal';note.textContent=meta51ProfileInfo(p.id);b.append(note)}b.onclick=()=>switchProfile(p.id);");
 edit("const pauseView=menu44Box('home44PauseView','home44View');pauseView.append($('#homeAdventureGroup'),$('#homeSavesGroup'));","const pauseView=menu44Box('home44PauseView','home44View');pauseView.append($('#homeAdventureGroup'),$('#homeSavesGroup'));if(saveMeta51Mode){const status=document.createElement('p');status.id='saveMeta51ManualStatus';status.setAttribute('role','status');status.style.margin='0';const manual=menu44Button('saveMeta51Manual','Sauvegarder maintenant',()=>{const ok=saveAcademy('manual');status.textContent=ok?'Sauvegarde enregistrée.':'Sauvegarde non enregistrée ; ancienne partie protégée.';refreshMeta51Details();updateMenu44Summary()});const details=document.createElement('details'),title=document.createElement('summary'),p=document.createElement('div');title.textContent='Dates et temps de jeu';title.style.minHeight='44px';p.id='saveMeta51Details';details.append(title,p);pauseView.append(manual,status,details);}");
 edit("if(view==='help'){updateHelpHints();$('#homeHelpText').hidden=false}","if(view==='help'){updateHelpHints();$('#homeHelpText').hidden=false}\n if(view==='pause'&&saveMeta51Mode)refreshMeta51Details();");
 edit("window.addEventListener('pagehide',saveAcademy);","window.addEventListener('pagehide',()=>{meta51Session?.interrupt();saveAcademy()});");
 edit("window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();saveAcademy()}});","window.addEventListener('blur',()=>{clear();meta51Session?.interrupt()});window.addEventListener('focus',()=>meta51Session?.interrupt());document.addEventListener('visibilitychange',()=>{meta51Session?.interrupt();if(document.hidden){clear();saveAcademy()}});");
 for(const [a,b] of [
  ["function closeHome(){","function closeHome(){meta51Session?.interrupt();"],
  ["function showHome(entry){","function showHome(entry){meta51Session?.interrupt();"],
  ["function showProfiles(){","function showProfiles(){meta51Session?.interrupt();"],
  ["function closeProfiles(){","function closeProfiles(){meta51Session?.interrupt();"],
  ["function openSchool(options){","function openSchool(options){meta51Session?.interrupt();"],
  ["function closeSchool(){","function closeSchool(){meta51Session?.interrupt();"],
  ["function showCollection(kind){","function showCollection(kind){meta51Session?.interrupt();"],
  ["function closeCollection(){","function closeCollection(){meta51Session?.interrupt();"],
  ["function showJournal(){","function showJournal(){meta51Session?.interrupt();"],
  ["function closeJournal(){","function closeJournal(){meta51Session?.interrupt();"],
  ["function load(i){","function load(i){meta51Session?.interrupt();"],
  ["function leave(){","function leave(){meta51Session?.interrupt();"],
  ["function switchProfile(id){","function switchProfile(id){meta51Session?.interrupt();"]
 ])edit(a,b);
 edit("function frame(t){pollPads();if(prologue.isOpen()||(typeof g.isContextLost==='function'&&g.isContextLost()))","function frame(t){pollPads();const noDraw=prologue.isOpen()||(typeof g.isContextLost==='function'&&g.isContextLost());if(meta51Session)meta51Session.sample(!noDraw&&!homeOpen&&!schoolOpen&&!profileOpen&&!runeOpen&&!switchingProfile&&!document.hidden&&document.hasFocus()&&mode==='play'&&!L.shop&&!P[0]?.dead);if(noDraw)");
 return s;
}
module.exports={patchIndex,patchStorage};
if(require.main===module){const fs=require('node:fs');const [index,storage]=process.argv.slice(2);fs.writeFileSync(index,patchIndex(fs.readFileSync(index,'utf8')));fs.writeFileSync(storage,patchStorage(fs.readFileSync(storage,'utf8')));}
