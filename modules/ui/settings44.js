/* Menu paramètres D44. Déplace les commandes existantes, ne recrée pas leurs
 * valeurs, gestionnaires, profils ou stockage. Compatible accueil/grimoire. */
(function(root){
 'use strict';
 const categories=[
  {id:'audio',title:'Audio et musique',hint:'Musique et ambiance'},
  {id:'display',title:'Affichage et graphismes',hint:'Effets et plein écran'},
  {id:'controller',title:'Clavier et manette',hint:'Détection et vibrations'},
  {id:'touch',title:'Commandes tactiles',hint:'Placement, transparence, boutons'},
  {id:'accessibility',title:'Accessibilité',hint:'Mouvements et animations'},
  {id:'difficulty',title:'Difficulté',hint:'Combats et aide'}
 ];
 const mounted=new WeakMap();
 function mount(group){
  if(!group||group.id!=='homeSettingsGroup')throw Error('Paramètres indisponibles');
  if(mounted.has(group))return mounted.get(group);
  const doc=group.ownerDocument,el=(tag,text)=>{const n=doc.createElement(tag);if(text)n.textContent=text;return n};
  const get=id=>group.querySelector('#'+id),take=(panel,...nodes)=>{for(const n of nodes)if(n)panel.append(n);};
  const original=Object.fromEntries(['homeDifficulty','homeDifficultyHint','homeAudio','homeMotion','homeGraphics','homeFullscreen','padStatus','homeRumble','homeRumbleTest','homeTouchControls','touchPreferences','fitScreen','homeHelp','homeHelpText','homeTutorial'].map(id=>[id,get(id)]));
  const label=id=>group.querySelector('label[for="'+id+'"]');
  const labels=Object.fromEntries(['homeMotion','homeGraphics','homeTouchControls','homeDifficulty'].map(id=>[id,label(id)]));
  const graphicNote=original.homeGraphics?.nextElementSibling?.matches('small[role=status]')?original.homeGraphics.nextElementSibling:null;
  group.classList.add('settings44');
  const style=el('style');style.textContent=`
#duo11 #homeSettingsGroup.settings44{display:grid;grid-template-columns:minmax(0,1fr);grid-row:auto;gap:8px;min-width:0;max-width:100%;margin:0;box-sizing:border-box;overflow-wrap:anywhere}
#duo11 #homeSettingsGroup.settings44[hidden],#duo11 #homeSettingsGroup.settings44 [hidden]{display:none!important}
#duo11 .settings44 .settings44List{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:7px;min-width:0}
#duo11 .settings44 .settings44List button{display:grid;text-align:left;gap:2px;min-height:48px;white-space:normal;min-width:0;line-height:1.2;padding:8px 10px}
#duo11 .settings44 .settings44List small{font-size:12px;line-height:1.25;color:#d4e4dd}
#duo11 .settings44 .settings44Panel{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;min-width:0;max-width:100%;text-align:left}
#duo11 .settings44 .settings44Panel label{font-weight:600;min-width:0}
#duo11 .settings44 .settings44Panel :is(button,select,input){min-height:44px;max-width:100%;min-width:0;box-sizing:border-box}
#duo11 .settings44 .settings44Panel :is(button,select){white-space:normal}
#duo11 .settings44 .settings44Panel :is(h3,p){margin:0;min-width:0}
#duo11 .settings44 .settings44Panel h3{font-size:18px;color:#f5d28e}
#duo11 .settings44 .settings44Panel :is(button,select,input):focus-visible,#duo11 .settings44List button:focus-visible{outline:2px solid #f5d28e;outline-offset:2px}
#duo11 .settings44 .settings44Panel fieldset{max-width:100%;box-sizing:border-box}
#duo11 .settings44 .settings44HelpFallback{display:grid;gap:6px;min-width:0;grid-column:1/-1}
`;
  // Style attaché à la page, et non au parent courant du groupe (le grimoire
  // déplace le groupe de manière réversible). Pas de ressource externe.
  doc.head.append(style);
  const list=el('nav');list.id='settings44List';list.className='settings44List';list.setAttribute('aria-label','Catégories de paramètres');
  const menus=new Map(),buttons=new Map();let current=null;
  const help=el('div');help.className='settings44HelpFallback';
  take(help,original.homeHelp,original.homeHelpText,original.homeTutorial);
  for(const category of categories){
   const b=el('button');b.type='button';b.dataset.settings44Category=category.id;
   const panel=el('section');panel.id='settings44-'+category.id;panel.className='settings44Panel';panel.hidden=true;panel.setAttribute('aria-labelledby',panel.id+'-title');
   b.setAttribute('aria-controls',panel.id);b.setAttribute('aria-expanded','false');
   b.append(el('strong',category.title),el('small',category.hint));b.onclick=()=>open(category.id);buttons.set(category.id,b);list.append(b);
   const back=el('button','← Tous les paramètres');back.type='button';back.dataset.settings44Back='true';back.onclick=()=>api.back();
   const title=el('h3',category.title);title.id=panel.id+'-title';
   panel.append(back,title);menus.set(category.id,panel);
  }
  const p=id=>menus.get(id);
  take(p('audio'),original.homeAudio,el('small','La musique est désactivée au démarrage. Active-la si tu le souhaites.'));
  take(p('display'),labels.homeGraphics,original.homeGraphics,graphicNote,original.homeFullscreen);
  if(!original.homeFullscreen)take(p('display'),el('small','Plein écran non pris en charge dans cet environnement.'));
  take(p('display'),original.fitScreen);
  take(p('controller'),original.padStatus,original.homeRumble,original.homeRumbleTest,
   el('small','La disposition des boutons dépend de la manette et du système. Consulte Aide pour les gestes du jeu.'));
  take(p('touch'),labels.homeTouchControls,original.homeTouchControls,original.touchPreferences);
  take(p('accessibility'),labels.homeMotion,original.homeMotion,
   el('small','Le mode réduit limite les animations décoratives sans modifier les commandes ni les exercices.'));
  take(p('difficulty'),labels.homeDifficulty,original.homeDifficulty,original.homeDifficultyHint,
   el('small','La difficulté agit sur les combats, jamais sur les objectifs scolaires.'));
  group.append(list,...menus.values(),help);
  function open(id){
   if(!menus.has(id))return false;
   current=id;list.hidden=true;help.hidden=true;
   for(const [key,panel] of menus){panel.hidden=key!==id;buttons.get(key).setAttribute('aria-expanded',String(key===id));}
   menus.get(id).querySelector('[data-settings44-back]').focus();return true;
  }
  function reset({focus=false}={}){
   const prev=current;current=null;list.hidden=false;help.hidden=false;
   for(const [key,panel] of menus){panel.hidden=true;buttons.get(key).setAttribute('aria-expanded','false');}
   if(focus)(buttons.get(prev)||buttons.values().next().value)?.focus();return !!prev;
  }
  const api=Object.freeze({reset,back:()=>current!==null&&reset({focus:true}),active:()=>current});
  // Esc au sein d’une catégorie remonte d’un seul niveau. Les gestionnaires
  // existants (accueil, grimoire, autres menus) restent maîtres au niveau racine.
  group.addEventListener('keydown',e=>{if(e.key==='Escape'&&api.back()){e.preventDefault();e.stopPropagation();}},true);
  mounted.set(group,api);return api;
 }
 root.AcademySettings44=Object.freeze({mount});
})(window);
