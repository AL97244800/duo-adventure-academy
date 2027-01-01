// D44: make deliberate in-game profile/display restarts preserve fictive RAM,
// without browser storage or a persistent/operation-capable storage broker.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {renderGame:renderGame43}=require('./build-lab43.cjs');
function validateSnapshot(snapshot){
 const uuid='[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
 const keyPattern=new RegExp('^(?:academy-(?:profiles-v1|active-v1|school02|motion-v1|graphics-v1)|pad-rumble|academy-game04(?:-'+uuid+')?(?:-backup)?|academy-touch-preferences-v1:(?:legacy|'+uuid+')|academy-nal-(?:vault-)?fiction-v1:'+uuid+')$');
 if(!Array.isArray(snapshot)||snapshot.length>256)return null;
 const seen=new Set(),out=[];let total=0;const bytes=s=>{let n=0;for(const char of s){const c=char.codePointAt(0);n+=c<=0x7f?1:c<=0x7ff?2:c<=0xffff?3:4}return n};
 for(const entry of snapshot){
  if(!Array.isArray(entry)||entry.length!==2||typeof entry[0]!=='string'||typeof entry[1]!=='string'||entry[0].length>120||!keyPattern.test(entry[0])||seen.has(entry[0])||entry[1].length>2000000)return null;
  total+=bytes(entry[0])+bytes(entry[1]);if(total>2000000)return null;
  seen.add(entry[0]);out.push([entry[0],entry[1]]);
 }
 return out;
}
function activeOf(snapshot){const marker=snapshot.find(x=>x[0]==='academy-active-v1'),id=marker?marker[1]:'legacy';return /^(?:legacy|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/.test(id)?id:null;}
function renderGame(){
 let html=renderGame43();
 const replaceOnce=(from,to)=>{if(html.split(from).length!==2)throw Error('Substitution D44 ambiguë : '+from.slice(0,80));html=html.replace(from,()=>to)};
 const guard="if(window.top===window||self.origin!=='null'){document.body.replaceChildren(document.createTextNode('Laboratoire : ouvre uniquement le cadre de test protégé.'));throw Error('Cadre de test opaque requis');}";
 replaceOnce('(()=>{\n'+guard+'\nconst devMode=true;', '(()=>{\n'+guard+'\nwindow.__ACADEMY_MENU44__=true;\n'+validateSnapshot.toString()+'\n'+activeOf.toString()+'\nfunction lab44Boot(labRAM,lab44Port){\nconst devMode=true;');
 const oldRam="const labRAM=new Map();\nconst localStorage=Object.freeze({getItem:k=>labRAM.has(String(k))?labRAM.get(String(k)):null,setItem:(k,v)=>{k=String(k);v=String(v);let bytes=v.length;for(const [key,value] of labRAM)if(key!==k)bytes+=value.length;if(bytes>2000000)throw new DOMException('Laboratoire : mémoire pleine','QuotaExceededError');labRAM.set(k,v)},removeItem:k=>labRAM.delete(String(k))});";
 const newRam="const localStorage=Object.freeze({getItem:k=>labRAM.has(String(k))?labRAM.get(String(k)):null,setItem:(k,v)=>{k=String(k);v=String(v);const next=new Map(labRAM);next.set(k,v);if(!validateSnapshot([...next]))throw new DOMException('Laboratoire : mémoire ou clé interdite','QuotaExceededError');labRAM.set(k,v)},removeItem:k=>labRAM.delete(String(k))});";
 replaceOnce(oldRam,newRam);
 const reloadCount=[...html.matchAll(/\blocation\.reload\(\)/g)].length;if(reloadCount!==2)throw Error('D44 : rechargements imprévus ('+reloadCount+')');html=html.replace(/\blocation\.reload\(\)/g,'lab44Reload()');
 const oldEnd="document.querySelector('#academyHome section').append(lab43Scenario,lab43Stats,lab43Status);\n})();";
 replaceOnce(oldEnd,`const lab44Group=document.querySelector('#home44LabGroup'),lab44Nav=document.querySelector('#homeLabNav');
if(!lab44Group||!lab44Nav)throw Error('Menu D44 Laboratoire introuvable');
lab44Group.append(lab43Scenario,lab43Stats,lab43Status);
lab44Nav.hidden=false;
let lab44Restarting=false,lab44Timer=null;
function lab44Refuse(){
 if(!lab44Restarting)return;lab44Restarting=false;clearTimeout(lab44Timer);switchingProfile=false;
 try{
  // switchProfile updated only the active marker before requesting restart.
  // Keep the entire old RAM, revert that marker to its current-profile token.
  const prior=profileToken?.activeRaw??null;
  if(localStorage.getItem(activeKey)!==prior){if(prior===null)localStorage.removeItem(activeKey);else localStorage.setItem(activeKey,prior)}
  ensureProfileCurrent();
 }catch{markStorageConflict()}
 const notice=document.getElementById('lab44RestartNotice')||document.createElement('p');notice.id='lab44RestartNotice';notice.setAttribute('role','alert');notice.textContent='Redémarrage fictif refusé : la partie précédente reste en mémoire. Réessaie ou réinitialise le Laboratoire.';notice.style.cssText='position:fixed;z-index:99999;bottom:0;left:0;right:0;margin:0;padding:10px;background:#572b25;color:#fff;text-align:center';
 document.body.append(notice);
}
function lab44Reload(){
 if(lab44Restarting)return;
 lab44Restarting=true;switchingProfile=true;
 const snapshot=validateSnapshot([...labRAM]);
 if(!snapshot||!activeOf(snapshot)){lab44Refuse();return}
 lab44Timer=setTimeout(lab44Refuse,12000);
 try{lab44Port.postMessage({type:'lab44-restart',snapshot})}catch{lab44Refuse()}
}
lab44Port.onmessage=e=>{if(e.data?.type==='lab44-refused')lab44Refuse()};
if(storageConflict||recoveryRequired||!profileToken)throw Error('Profil fictif invalide ou à récupérer');
lab44Port.postMessage({type:'lab44-booted',active:activeProfile});
}
let lab44Started=false;
const origin=new URL(location.href).origin;
function lab44Fail(){
 document.body.replaceChildren(document.createTextNode('Laboratoire : démarrage refusé. Réinitialise le test depuis le bandeau.'));
}
const lab44BootTimeout=setTimeout(lab44Fail,8000);
function lab44Init(e){
 if(lab44Started||e.source!==parent||e.origin!==origin||e.data?.type!=='lab44-init'||e.ports.length!==1)return;
 const snapshot=validateSnapshot(e.data.snapshot);
 if(!snapshot||!activeOf(snapshot)){e.ports[0].postMessage({type:'lab44-failed'});lab44Fail();return}
 lab44Started=true;clearTimeout(lab44BootTimeout);window.removeEventListener('message',lab44Init);
 try{lab44Boot(new Map(snapshot),e.ports[0])}catch(e2){e.ports[0].postMessage({type:'lab44-failed'});lab44Fail();throw e2}
}
window.addEventListener('message',lab44Init);
parent.postMessage({type:'lab44-ready'},origin);
})();`);
 // A sandbox without allow-modals cannot show the old prompt/confirm.
 // Expose an honest disabled state instead of silently ignoring those actions.
 replaceOnce("for(const row of $('#profileList').children)for(const button of [...row.children].slice(1))button.hidden=!manage;","if(manage)$('#profile44Intro').textContent='Renommer ou supprimer un profil individuel : non disponible dans le Laboratoire. Les données fictives peuvent être effacées via Réinitialiser le test.';for(const row of $('#profileList').children)for(const button of [...row.children].slice(1)){button.hidden=!manage;button.disabled=true;button.title='Non disponible dans le Laboratoire';}");
 // Move the existing Dev tools into the dedicated submenu, but remove their
 // direct reset link: explicit reset is owned by the host and discards RAM.
 replaceOnce('root.prepend(panel);}',"panel.id='lab44LegacyTools';exit.remove();document.querySelector('#home44LabGroup').append(panel);}");
 return html;
}
function hostRuntime(){
 let current=null,pending=null;
 const screen=document.getElementById('screen'),note=document.getElementById('lab44HostNote');
 const clear=(record)=>{if(!record)return;clearTimeout(record.timer);if(record.port){record.port.onmessage=null;record.port.close();record.port=null}record.snapshot=null;record.frame.remove()};
 function refuse(){
  if(!pending)return;
  clear(pending);pending=null;
  note.textContent='Redémarrage refusé : la partie de test reste en mémoire.';
  current?.port?.postMessage({type:'lab44-refused'});
 }
 function frame(snapshot,old=null){
  const iframe=document.createElement('iframe');iframe.title='Jeu expérimental fictif';iframe.setAttribute('sandbox','allow-scripts allow-forms');iframe.referrerPolicy='no-referrer';
  iframe.id=old?'laboratoire-pending':'laboratoire';if(old){iframe.style.visibility='hidden';iframe.style.pointerEvents='none';iframe.setAttribute('aria-hidden','true');iframe.tabIndex=-1}
  const record={frame:iframe,port:null,snapshot,expected:activeOf(snapshot),timer:null,booted:false};
  if(old)pending=record;else current=record;
  record.timer=setTimeout(()=>{if(pending===record)refuse();else if(current===record&&!record.booted){record.snapshot=null;note.textContent='Démarrage impossible : réinitialise le test.'}},10000);
  iframe.src='jeu-test.html';screen.append(iframe);return record
 }
 function receive(record,data){
  if(!data||typeof data!=='object'||Array.isArray(data))return;
  if(data.type==='lab44-booted'&&Object.keys(data).length===2&&!record.booted){
   if(data.active!==record.expected){if(record===pending)refuse();return}
   if(record!==current&&record!==pending)return;
   record.booted=true;clearTimeout(record.timer);record.snapshot=null;
   if(record===pending){const old=current;current=record;pending=null;clear(old);
    record.frame.id='laboratoire';record.frame.style.visibility='';record.frame.style.pointerEvents='';record.frame.removeAttribute('aria-hidden');record.frame.removeAttribute('tabindex');
   }
   note.textContent='Session volatile, aucun accès aux aventures.';return
  }
  if(data.type==='lab44-failed'&&record===pending){refuse();return}
  // Only current, booted child via the dedicated capability, never ordinary
  // window messages, stale frames, actor windows, or the inactive candidate.
  if(data.type!=='lab44-restart'||record!==current||!record.booted)return;
  const snapshot=Object.keys(data).length===2?validateSnapshot(data.snapshot):null;
  if(pending||!snapshot||!activeOf(snapshot)){record.port.postMessage({type:'lab44-refused'});return}
  note.textContent='Redémarrage du profil de test…';frame(snapshot,record)
 }
 window.addEventListener('message',e=>{
  if(e.origin!=='null'||e.data?.type!=='lab44-ready'||Object.keys(e.data).length!==1)return;
  const record=[current,pending].find(r=>r?.frame.contentWindow===e.source);
  if(!record||record.port||record.snapshot===null)return;
  const channel=new MessageChannel();record.port=channel.port1;record.port.onmessage=event=>receive(record,event.data);
  record.frame.contentWindow.postMessage({type:'lab44-init',snapshot:record.snapshot},'*',[channel.port2])
 });
 document.getElementById('reset').onclick=()=>{if(!window.confirm('Réinitialiser le Laboratoire ? Toutes les parties fictives de cette séance seront effacées. Les aventures Aventurier restent intactes.'))return;clear(pending);clear(current);pending=current=null;note.textContent='Session volatile, aucun accès aux aventures.';frame([])};
 frame([])
}
function renderHost(){
 const csp="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-src 'self'; base-uri 'none'; form-action 'none'";
 return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="'+csp+'"><title>Laboratoire Noki · Testeur</title><style>body{margin:0;background:#101827;color:white;font:16px system-ui;display:grid;grid-template-rows:auto minmax(0,1fr);height:100vh;height:100dvh}header{background:#522d20;padding:6px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}strong{color:#ffd49f}button{min-height:44px;padding:8px;font:inherit}@media(max-height:420px) and (orientation:landscape){header{padding:3px 6px;flex-wrap:nowrap}header strong{font-size:12px;max-width:145px}#lab44HostNote{font-size:11px;flex:1;min-width:0}header button{font-size:12px;min-width:105px}}#screen{position:relative;min-height:0}iframe{position:absolute;inset:0;width:100%;height:100%;border:0}</style></head><body><header><strong>⚠ TESTEUR · données fictives</strong><span id="lab44HostNote" role="status">Session volatile, aucun accès aux aventures.</span><button id="reset">Réinitialiser le test</button></header><main id="screen"></main><script>'+validateSnapshot.toString()+'\n'+activeOf.toString()+'\n('+hostRuntime.toString()+')()</script></body></html>';
}
function build(dir){fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'index.html'),renderHost());fs.writeFileSync(path.join(dir,'jeu-test.html'),renderGame())}
if(require.main===module)build(process.argv[2]);
module.exports={renderGame,renderHost,validateSnapshot,activeOf,build};
