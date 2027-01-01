'use strict';
function patchMenu44(s){
  const one=(a,b)=>{if(s.split(a).length!==2)throw new Error('D44 menu anchor ambiguous: '+a.slice(0,100)); s=s.replace(a,b)};
  one("const isolatedPreview=typeof previewStoragePrefix!=='undefined';","const isolatedPreview=typeof previewStoragePrefix!=='undefined';\nconst menu44=window.__ACADEMY_MENU44__===true;\nconst d44UI=menu44;");
  one("if(metroMode){root.dataset.metro='prototype';","if(menu44)root.dataset.ui44='true';\nif(metroMode){root.dataset.metro='prototype';");
  const css=`
/* D44 - Console home: essential actions remain above fold; submenus own scroll. */
#duo11[data-ui44="true"] #academyHome{padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left))!important;overscroll-behavior:contain}
#duo11[data-ui44="true"] #academyHome>section{width:min(720px,100%);max-width:720px!important;display:grid;grid-template-columns:1fr!important;gap:8px!important;align-content:start;margin:auto;box-sizing:border-box}
#duo11[data-ui44="true"] :is(#academyHome,#profilePanel) :focus-visible{outline:3px solid #ffe4a0;outline-offset:3px}
#duo11[data-ui44="true"] :is(#academyHome,#profilePanel) [hidden]{display:none!important}
#duo11[data-ui44="true"] #home44Header{display:flex;align-items:center;justify-content:center;gap:10px;min-width:0;text-align:center}
#duo11[data-ui44="true"] #home44Header h1{font-size:clamp(20px,4vw,30px);color:#f5d28e;line-height:1.04;margin:0;letter-spacing:.025em}
#duo11[data-ui44="true"] #home44Header span{font-size:25px;color:#a8e8d1;flex:none}
#duo11[data-ui44="true"] #home44Main{display:grid;gap:8px;min-width:0}
#duo11[data-ui44="true"] #home44ProfileCard{padding:7px 10px;border:1px solid #73978b;border-radius:12px;background:#1a303bc9;text-align:left;overflow-wrap:anywhere;line-height:1.35;min-width:0}
#duo11[data-ui44="true"] #homeProfile{font-size:16px;font-weight:700;color:#fff4d8}
#duo11[data-ui44="true"] #home44Progress,#duo11[data-ui44="true"] #home44Save{font-size:12px;color:#d9e7da}
#duo11[data-ui44="true"] #home44Save[data-warning="true"]{font-weight:700;color:#ffd2a6}
#duo11[data-ui44="true"] #home44Primary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
#duo11[data-ui44="true"] #home44Primary button{min-width:0;min-height:54px;padding:9px 10px;line-height:1.25;font-size:clamp(14px,2.1vw,17px);font-weight:700;white-space:normal;overflow-wrap:anywhere;background:linear-gradient(145deg,#345c56,#253e4a);border:1px solid #9cad8c;border-radius:10px;touch-action:manipulation}
#duo11[data-ui44="true"] #home44Primary #homePlay{background:linear-gradient(145deg,#32694f,#285044);border-color:#b4d3a6;color:#fffbeb}
#duo11[data-ui44="true"] #home44Primary #homeNewGame{background:linear-gradient(145deg,#5b4b36,#423e3d);border-color:#dcc18c;color:#fff1b7}
#duo11[data-ui44="true"] #home44Secondary{display:flex;gap:5px;flex-wrap:wrap;justify-content:center}
#duo11[data-ui44="true"] #home44Secondary button{flex:1 1 92px;min-width:0;min-height:44px;font-size:13px;padding:5px;background:#1e3640;color:#e3eddf;border-color:#78998b;white-space:normal;touch-action:manipulation}
#duo11[data-ui44="true"] .home44View{min-width:0;display:grid;gap:8px;text-align:left}
#duo11[data-ui44="true"] .home44View button{min-height:44px;white-space:normal;overflow-wrap:anywhere;touch-action:manipulation}
#duo11[data-ui44="true"] #home44Back{min-height:44px;width:100%;background:#213c45;border-color:#a1b5ab;font-weight:700}
#duo11[data-ui44="true"] #home44SettingsView .homeGroup,#duo11[data-ui44="true"] #home44PauseView .homeGroup{grid-column:1!important;grid-row:auto!important}
#duo11[data-ui44="true"] #home44HelpView #homeHelpText{font-size:13px;line-height:1.5}
#duo11[data-ui44="true"] #home44Tip{font-size:11px;color:#d3d9bd;margin:0;line-height:1.2}
#duo11[data-ui44="true"] #home44LabGroup{border:1px solid #b88959;border-radius:9px;padding:8px}
#duo11[data-ui44="true"] #profilePanel>section{max-width:min(620px,100%);width:100%;max-height:100%;box-sizing:border-box;overflow:auto;display:grid;align-content:start;gap:8px}
#duo11[data-ui44="true"] #profilePanel h2{color:#f5d28e;margin:0;line-height:1.15;font-size:24px}
#duo11[data-ui44="true"] #profilePanel p{margin:0;line-height:1.35}
#duo11[data-ui44="true"] #profilePanel #profileCreate{display:grid;gap:9px}
#duo11[data-ui44="true"] #profilePanel #profileCreate label{display:grid;gap:4px;min-width:0}
#duo11[data-ui44="true"] #profilePanel #profileCreate input{width:100%;max-width:100%;min-width:0;min-height:44px;box-sizing:border-box;font-size:16px;border:1px solid #78998b;border-radius:8px;padding:8px;color:#fff;background:#172b35;user-select:text;-webkit-user-select:text;touch-action:manipulation}
#duo11[data-ui44="true"] #profilePanel #profileList{display:grid;gap:6px;min-width:0}
#duo11[data-ui44="true"] #profilePanel #profileList>div{display:flex;gap:6px;flex-wrap:wrap;min-width:0}
#duo11[data-ui44="true"] #profilePanel #profileList>div>button:first-child{flex:1;min-width:0;text-align:left}
#duo11[data-ui44="true"] #profilePanel :is(button,select){min-height:44px;min-width:44px;touch-action:manipulation;white-space:normal;overflow-wrap:anywhere}
#duo11[data-ui44="true"] #profilePanel #profileList button{max-width:100%}
@media (min-width:600px) and (max-height:500px){
 #duo11[data-ui44="true"] #academyHome>section{width:100%;gap:5px!important}
 #duo11[data-ui44="true"] #home44Header h1{font-size:20px}
 #duo11[data-ui44="true"] #home44Header span{font-size:20px}
 #duo11[data-ui44="true"] #home44Main{gap:5px}
 #duo11[data-ui44="true"] #home44ProfileCard{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:2px 6px;padding:4px 8px}
 #duo11[data-ui44="true"] #home44Save{grid-column:1/-1}
 #duo11[data-ui44="true"] #home44Primary{gap:5px}
 #duo11[data-ui44="true"] #home44Primary button{min-height:44px;padding:5px;font-size:15px}
 #duo11[data-ui44="true"] #home44Secondary{gap:4px}
 #duo11[data-ui44="true"] #home44Secondary button{padding:3px}
}
`;
  const idx=s.indexOf("</style>"); if(idx<0)throw Error('style missing'); s=s.slice(0,idx)+css+s.slice(idx);
  // Scoped state is initialized alongside homeOpen, before any early callback.
  one("let difficulty='expert',homeOpen=false;","let difficulty='expert',homeOpen=false;let home44View='main',home44Context='main',home44Started=false,home44SchoolOrigin=null,home44ProfileMode='choose',home44ProfileReturn=null;");
  // Restore focus to the launcher, never to the inert canvas.
  one("document.getElementById('profilePanel').hidden=true;clear();c.focus()}","document.getElementById('profilePanel').hidden=true;clear();if(menu44&&homeOpen){updateMenu44Summary();showMenu44View('main',false);(home44ProfileReturn||$('#homeProfiles')).focus({preventScroll:true});home44ProfileReturn=null;return}c.focus()}");
  one("if(p.id!=='legacy')row.append(del)}list.append(row)}}","if(p.id!=='legacy')row.append(del)}list.append(row)}if(menu44)renderProfile44()}");
  one("if(homeOpen||schoolOpen||profileOpen||runeOpen||mode!=='play'||P[0]?.dead)return;clear();schoolOpen=true;","if(homeOpen||schoolOpen||profileOpen||runeOpen||((mode!=='play'||P[0]?.dead)&&!(menu44&&options?.fromHome)))return;clear();schoolOpen=true;");
  one("function closeSchool(){if(academy42)","function closeSchool(){if(menu44)home44SchoolOrigin=null;if(academy42)");
  one("$('#schoolClose').onclick=closeSchool;","$('#schoolClose').onclick=menu44?closeSchool44:closeSchool;");
  // In capture phase, Esc and Tab obey the currently visible home/profile/school scope.
  const helpers=`
function menu44Button(id,label,fn){const b=document.createElement('button');b.type='button';b.id=id;b.textContent=label;b.onclick=fn;return b}
function menu44Box(id,cls){const box=document.createElement('div');box.id=id;if(cls)box.className=cls;return box}
function organizeMenu44(){
 const section=home.querySelector('section');
 const oldNodes=[...section.children];
 const header=menu44Box('home44Header');
 const icon=document.createElement('span');icon.textContent='✦';icon.setAttribute('aria-hidden','true');
 const title=document.createElement('h1');title.id='home44Title';title.textContent='DUO ADVENTURE ACADEMY';header.append(icon,title);
 const main=menu44Box('home44Main');
 const card=menu44Box('home44ProfileCard'),progress=menu44Box('home44Progress'),save=menu44Box('home44Save');
 card.append($('#homeProfile'),progress,save);
 const primary=menu44Box('home44Primary');
 const play=$('#homePlay');play.textContent='▶ Continuer l’aventure';play.onclick=()=>{home44Started=true;closeHome()};
 const newGame=menu44Button('homeNewGame','✦ Nouvelle partie',()=>openProfiles44('new',$('#homeNewGame')));
 const study=menu44Button('homeAcademy','📖 Académie',()=>openSchool44());
 const choose=$('#homeProfiles');choose.textContent='👤 Choisir un profil';choose.onclick=()=>openProfiles44('choose',choose);
 primary.append(play,newGame,study,choose);
 const secondary=menu44Box('home44Secondary');
 const parent=$('#nalParentButton');if(parent){parent.textContent='Espace parent';secondary.append(parent)}
 if(!parent&&$('#jan15ParentButton'))secondary.append($('#jan15ParentButton'));
 const settings=menu44Button('homeSettings','⚙ Paramètres',()=>showMenu44View('settings'));
 const help=menu44Button('homeHelpNav','? Aide',()=>showMenu44View('help'));
 const pause=menu44Button('homePauseActions','Options d’aventure',()=>showMenu44View('pause'));pause.hidden=true;
 const lab=menu44Button('homeLabNav','Scénarios de test',()=>showMenu44View('lab'));lab.hidden=true;
 secondary.append(settings,help,pause,lab);
 main.append(card,primary,secondary);
 const back=menu44Button('home44Back','← Retour au menu',()=>showMenu44View('main'));back.hidden=true;
 const settingsView=menu44Box('home44SettingsView','home44View');settingsView.append($('#homeSettingsGroup'));
 const helpView=menu44Box('home44HelpView','home44View');
 for(const id of ['homeHelp','homeHelpText','homeTutorial','homePrologue']){const el=$('#'+id);if(el)helpView.append(el)}
 const pauseView=menu44Box('home44PauseView','home44View');pauseView.append($('#homeAdventureGroup'),$('#homeSavesGroup'));
 const holding=menu44Box('home44HiddenFunctions');holding.hidden=true;
 // Keep the keyboard and world actions wired, but do not expose magical
 // teleport to the merchant in primary/pause navigation.
 for(const id of ['shop','homeLearningGroup','homeParentGroup']){const el=$('#'+id);if(el)holding.append(el)}
 const labView=menu44Box('home44LabGroup','home44View');
 const tip=document.createElement('p');tip.id='home44Tip';tip.textContent=isolatedPreview?'Aperçu expérimental · profils fictifs uniquement.':'Parties locales · aucun compte requis.';
 oldNodes.forEach(el=>{if(el.parentNode===section)el.remove()});
 section.append(header,main,back,settingsView,helpView,pauseView,labView,tip,holding);
 home.setAttribute('role','dialog');home.setAttribute('aria-modal','true');home.setAttribute('aria-label','Menu principal');
 // Profile view: separate creation, choosing, and management, while keeping
 // the original guarded storage operations and confirmation handlers.
 const profileSection=$('#profilePanel section'),profileTitle=profileSection.querySelector('h2'),profileIntro=profileSection.querySelector('p');
 profileTitle.id='profile44Title';profileIntro.id='profile44Intro';
 const transfers=$('#profileExport').parentElement;transfers.id='profile44Transfers';
 const manage=menu44Button('profile44Manage','Gérer les profils et transferts',()=>{home44ProfileMode='manage';renderProfile44()});
 const backChoose=menu44Button('profile44BackChoose','← Choisir un profil',()=>{home44ProfileMode='choose';renderProfile44()});
 const another=menu44Button('profile44New','✦ Créer une nouvelle partie',()=>{home44ProfileMode='new';renderProfile44()});
 const close=$('#profileClose');profileSection.insertBefore(close,profileTitle);close.textContent='← Retour au menu précédent';
 profileSection.insertBefore(manage,transfers);profileSection.insertBefore(backChoose,transfers);profileSection.insertBefore(another,transfers);
 $('#profileCreate').querySelector('[type=submit]').textContent='Créer ma nouvelle partie';
 profilePanel.setAttribute('role','dialog');profilePanel.setAttribute('aria-modal','true');profilePanel.setAttribute('aria-labelledby','profile44Title');
 showMenu44View('main',false);
 if(typeof MutationObserver!=='undefined'){
  const observer=new MutationObserver(()=>{if(homeOpen&&home44View==='main')updateMenu44Summary()});
  observer.observe($('#saveStatus'),{attributes:true,attributeFilter:['title'],childList:true,characterData:true,subtree:true});
 }
}
function showMenu44View(view,focus=true){
 if(!menu44||!$('#home44Main'))return;
 const previous=home44View;home44View=view;
 $('#home44Main').hidden=view!=='main';$('#home44Back').hidden=view==='main';
 for(const [name,id] of [['settings','home44SettingsView'],['help','home44HelpView'],['pause','home44PauseView'],['lab','home44LabGroup']])$('#'+id).hidden=view!==name;
 if(view==='settings'&&typeof settings44!=='undefined')settings44?.reset();
 if(view==='help'){updateHelpHints();$('#homeHelpText').hidden=false}
 if(view==='main'){
  updateMenu44Summary();
  if(focus){const target=({settings:'homeSettings',help:'homeHelpNav',pause:'homePauseActions',lab:'homeLabNav'})[previous]||'homePlay';const btn=$('#'+target);(btn?.disabled?$('#homeNewGame'):btn)?.focus({preventScroll:true})}
 }else if(focus)$('#home44Back').focus({preventScroll:true});
 home.scrollTop=0;
}
function updateMenu44Summary(){
 if(!menu44||!$('#home44Progress'))return;
 const p=profiles.find(x=>x.id===activeProfile),level=L.shop?(saved?.n??0):n;
 $('#homeProfile').textContent=(typeof p?.avatar==='string'?p.avatar:'⚔️')+' '+(typeof p?.name==='string'?p.name:'Mon aventure');
 const name=$('#level').options[level]?.textContent||'Forêt des ruines';
 $('#home44Progress').textContent=name+' · '+Math.max(0,team.money)+' pièces · '+accounts[0].owned.size+' acquisitions';
 const play=$('#homePlay'),fresh=$('#homeNewGame'),study=$('#homeAcademy'),state=$('#home44Save');
 play.disabled=storageConflict||recoveryRequired;fresh.disabled=storageConflict;study.disabled=storageConflict||recoveryRequired;
 const status=$('#saveStatus'),statusWarning=/^⚠/.test(status.textContent.trim()),warning=play.disabled||statusWarning;
 state.dataset.warning=String(warning);
 state.textContent=storageConflict?'Stockage indisponible ou conflit : recharge pour protéger les aventures.':recoveryRequired?'Sauvegarde illisible et protégée : choisis un autre profil ou une nouvelle partie.':statusWarning?status.textContent:status.title||((profileToken?.primaryRaw||profileToken?.backupRaw)?'Sauvegarde locale présente · date et heure antérieures inconnues':'Prête à commencer · aucune sauvegarde antérieure.');
 play.title=warning?state.textContent:'Reprendre le profil actif';
 $('#home44Title').textContent=home44Context==='pause'?'PAUSE · DUO ADVENTURE':'DUO ADVENTURE ACADEMY';
 $('#homePauseActions').hidden=home44Context!=='pause';
}
function openProfiles44(mode,launcher){
 if(!menu44)return;
 home44ProfileMode=mode;home44ProfileReturn=launcher;home.style.display='none';showProfiles();
}
function renderProfile44(){
 if(!menu44||!$('#profile44Title'))return;
 const create=home44ProfileMode==='new',manage=home44ProfileMode==='manage';
 $('#profile44Title').textContent=create?'Nouvelle partie':manage?'Gérer les profils':'Choisir un profil';
 $('#profile44Intro').textContent=create?'Une nouvelle aventure indépendante : aucune progression existante ne sera effacée.':manage?'Les actions de gestion ne démarrent pas de nouvelle partie. Toute suppression exige une confirmation.':'Chaque profil possède sa propre progression. Choisis l’aventure à reprendre.';
 $('#profileCreate').hidden=!create;$('#profileList').hidden=create;$('#profile44Manage').hidden=create||manage;$('#profile44BackChoose').hidden=!manage;$('#profile44New').hidden=create;$('#profile44Transfers').hidden=!manage;
 for(const row of $('#profileList').children)for(const button of [...row.children].slice(1))button.hidden=!manage;
 if(create){
  // Controller users may accept the suggested pseudonym without a virtual keyboard.
  let i=2,name='Aventurier '+i;while(profiles.some(p=>p.name===name)){i++;name='Aventurier '+i}
  if(!$('#profileName').value.trim())$('#profileName').value=name;
  $('#profileCreate').querySelector('[type=submit]').disabled=storageConflict;
  const controller=['standard-gamepad','unknown-gamepad'].includes(controlHints.device());
  (controller?$('#profileCreate').querySelector('[type=submit]'):$('#profileName')).focus({preventScroll:true});
  if(!controller)$('#profileName').select();
 }else ($('#profileList').querySelector('button')||$('#profileClose')).focus({preventScroll:true});
}
function openSchool44(){
 if(!menu44||!homeOpen)return;
 const origin=home44Context;closeHome();
 openSchool({configureOnly:true,fromHome:true});
 if(schoolOpen){home44SchoolOrigin=origin;$('#schoolClose').textContent='← Retour au menu';$('#schoolClose').focus({preventScroll:true})}
 else showHome(origin);
}
function closeSchool44(){
 const origin=home44SchoolOrigin;closeSchool();
 $('#schoolClose').textContent='Reprendre le jeu';
 if(origin)showHome(origin);
}
function backHome44(){
 if(!menu44||!homeOpen)return false;
 if(typeof settings44!=='undefined'&&home44View==='settings'&&settings44?.back())return true;
 if(home44View!=='main'){showMenu44View('main');return true}
 if(!$('#homePlay').disabled){home44Started=true;closeHome()}
 return true;
}
function menu44Capture(e){
 if(!menu44||e.defaultPrevented||nalPanelVisible()||runeOpen)return;
 const scope=profileOpen?$('#profilePanel'):schoolOpen?$('#schoolPanel'):homeOpen?home:null;
 if(!scope)return;
 if(e.key==='Escape'){
  if(e.repeat)return;e.preventDefault();e.stopImmediatePropagation();
  if(profileOpen){if(home44ProfileMode==='manage'){home44ProfileMode='choose';renderProfile44()}else closeProfiles()}
  else if(schoolOpen)closeSchool44();else backHome44();
 }else if(e.key==='Tab'){
  const controls=[...scope.querySelectorAll('button,input,select,a[href],summary,textarea')].filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden'&&!el.closest('[inert]'));
  if(!controls.length)return;
  const active=document.activeElement,first=controls[0],last=controls[controls.length-1];
  if(!controls.includes(active)||e.shiftKey&&active===first||!e.shiftKey&&active===last){e.preventDefault();(e.shiftKey?last:first).focus()}
 }
}
`;
  one("function homeHint(){",helpers+"\nfunction homeHint(){");
  one("function showHome(){if(schoolOpen||profileOpen||runeOpen)return;clear();if(janEdition&&!$('#jan15HomeNotice'))","function showHome(entry){if(schoolOpen||profileOpen||runeOpen)return;clear();if(menu44)home44Context=entry==='main'||entry==='pause'?entry:(home44Started?'pause':'main');if(!menu44&&janEdition&&!$('#jan15HomeNotice'))");
  one("if(metroMode&&!$('#metroPrototypeNotice'))","if(!menu44&&metroMode&&!$('#metroPrototypeNotice'))");
  one("$('#shop').setAttribute('aria-label',$('#shop').textContent);}","$('#shop').setAttribute('aria-label',$('#shop').textContent);if(menu44){showMenu44View('main',false);(($('#homePlay').disabled)?$('#homeNewGame'):$('#homePlay')).focus({preventScroll:true})}}");
  one("function closeHome(){homeOpen=false;","function closeHome(){if(menu44)home44Started=true;homeOpen=false;");
  // The actual write succeeded; date/time reflect this local session only.
  one("$('#saveStatus').title='Dernière sauvegarde : '+new Date().toLocaleTimeString();","$('#saveStatus').title=menu44?'Dernière sauvegarde de cette session : '+new Date().toLocaleString('fr-FR'):'Dernière sauvegarde : '+new Date().toLocaleTimeString();");
  // Keep the old implementation for all historical editions; mount only D44.
  one("if(janCurriculum&&$('#homeParentGroup'))$('#homeParentGroup').append($('#jan15ParentButton'));if(!devMode&&!new URLSearchParams(location.search).has('autoplay'))showHome();","if(janCurriculum&&$('#homeParentGroup'))$('#homeParentGroup').append($('#jan15ParentButton'));if(menu44){organizeMenu44();root.addEventListener('keydown',menu44Capture,true)}if((menu44||!devMode)&&!new URLSearchParams(location.search).has('autoplay'))showHome('main');");
  // Existing prologue is mounted after home; move its trigger into Help.
  one("$('#homePlay').after(prologueButton);","if(menu44)$('#home44HelpView').append(prologueButton);else $('#homePlay').after(prologueButton);");
  // Route the existing game-menu click and keyboard Escape consistently.
  one("homeButton.onclick=showHome;","homeButton.onclick=menu44?()=>showHome('pause'):showHome;");
  one("else if(L.shop)leave();return}if(homeOpen||schoolOpen||profileOpen||runeOpen)return;","else if(L.shop)leave();else if(menu44&&!homeOpen)showHome('pause');return}if(homeOpen||schoolOpen||profileOpen||runeOpen)return;");
  // Separate profile selection / creation also when invoked by legacy toolbar.
  one("$('#profiles').onclick=showProfiles;","$('#profiles').onclick=menu44?()=>{home44ProfileMode='choose';showProfiles()}:showProfiles;");
  // D44 directional navigation follows the visible 2x2 home cards;
  // synchronize focus on fresh input after mouse or keyboard interaction.
  one("if(!controls.includes(menuFocus))menuFocus=controls.includes(document.activeElement)?document.activeElement:controls[0];","if(menu44&&(dir||confirm||back)&&controls.includes(document.activeElement))menuFocus=document.activeElement;else if(!controls.includes(menuFocus))menuFocus=controls.includes(document.activeElement)?document.activeElement:controls[0];");
  one("menuFocus=controls[(i+(dir==='up'||dir==='left'?-1:1)+controls.length)%controls.length]","menuFocus=menu44&&homeOpen&&home44View==='main'&&!profileOpen&&!schoolOpen&&!runeOpen?menu44Direction(controls,menuFocus,dir)||controls[(i+(dir==='up'||dir==='left'?-1:1)+controls.length)%controls.length]:controls[(i+(dir==='up'||dir==='left'?-1:1)+controls.length)%controls.length]");
  one("function menu44Capture(e){",`function menu44Direction(controls,active,dir){
 const origin=active.getBoundingClientRect(),horizontal=dir==='left'||dir==='right',sign=dir==='left'||dir==='up'?-1:1,cx=origin.x+origin.width/2,cy=origin.y+origin.height/2;
 let best=null,score=Infinity;
 for(const el of controls){if(el===active)continue;const r=el.getBoundingClientRect(),dx=r.x+r.width/2-cx,dy=r.y+r.height/2-cy,along=(horizontal?dx:dy)*sign,across=Math.abs(horizontal?dy:dx);if(along<=2||across>along*1.6)continue;const d=along+across*2.7;if(d<score){score=d;best=el}}
 return best;
}
function menu44Capture(e){`);
  // Return from gamepad menus via precise same actions, preserving text entry.
  one("else if(profileOpen)closeProfiles();else if(schoolOpen)closeSchool();else if(collectionPanel.style.display==='grid')closeCollection();","else if(profileOpen){if(menu44&&home44ProfileMode==='manage'){home44ProfileMode='choose';renderProfile44()}else closeProfiles()}else if(schoolOpen){if(menu44)closeSchool44();else closeSchool()}else if(collectionPanel.style.display==='grid'){if(!(menu44&&typeof settings44!=='undefined'&&settings44?.back()))closeCollection()}");
  one("else if(homeOpen)closeHome();else if(L.shop)leave();menuFocus=null","else if(homeOpen){if(menu44)backHome44();else closeHome()}else if(L.shop)leave();menuFocus=null");
  one("if(fresh('menu')&&homeOpen)closeHome()","if(fresh('menu')&&homeOpen){if(menu44)backHome44();else closeHome()}");
  one("if(homeOpen)closeHome();else showHome()}","if(homeOpen)closeHome();else showHome(menu44?'pause':undefined)}");
  // Respect that menu/profile texts may remain active after programmatic close.
  one("function openSchool(options){","function openSchool(options){if(menu44&&!home44SchoolOrigin)$('#schoolClose').textContent='Reprendre le jeu';");
  // Close profile selection focuses the visible home launcher; new form resets on cancel.
  one("profileOpen=false;document.getElementById('profilePanel').hidden=true;clear();if(menu44","profileOpen=false;if(menu44)$('#profileName').value='';document.getElementById('profilePanel').hidden=true;clear();if(menu44");
  return s;
}
module.exports={patchMenu44};
if(require.main===module){const fs=require('node:fs');const file=process.argv[2]||'index.html';fs.writeFileSync(file,patchMenu44(fs.readFileSync(file,'utf8')));}
