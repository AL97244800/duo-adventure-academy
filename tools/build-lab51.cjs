'use strict';
// D51 adult Lab: retain the opaque iframe, RAM-only handoff and explicit test reset.
const fs=require('node:fs'),path=require('node:path');
const lab49=require('./build-lab49.cjs');
function once(s,a,b){if(s.split(a).length!==2)throw Error('Ancre D51 : '+a);return s.replace(a,()=>b)}
function renderGame(){
 let html=lab49.renderGame();
 html=once(html,'window.__ACADEMY_WORKSPACE49__=true;','window.__ACADEMY_WORKSPACE49__=true;\nwindow.__ACADEMY_VIEWPORT51__=true;');
 // Do not fullscreen the opaque child: the permanent TESTEUR badge must not disappear.
 html=once(html,"viewport51?'⛶ Plein écran / quitter':'⛶ Rétablir l’affichage'","viewport51?'⛶ Plein écran : bandeau du Laboratoire':'⛶ Rétablir l’affichage'");
 html=once(html,"if(document.fullscreenEnabled&&typeof root.requestFullscreen==='function')","if(window.top===window&&document.fullscreenEnabled&&typeof root.requestFullscreen==='function')");
 html=once(html,"if(document.fullscreenElement){await document.exitFullscreen();return}if(!root.requestFullscreen)throw Error('not supported');await root.requestFullscreen()","throw Error('Utiliser le bandeau du Laboratoire')");
 html=once(html,"Le navigateur ne permet pas le plein écran. Le mode immersif reste actif.","Utilise le bouton Plein écran dans le bandeau du Laboratoire. Le mode immersif reste actif.");
 return html;
}
function renderHost(){
 let html=lab49.renderHost();
 html=once(html,'name="viewport" content="width=device-width,initial-scale=1"','name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"');
 const css='header{box-sizing:border-box;padding:0 6px;padding-top:env(safe-area-inset-top);padding-left:max(6px,env(safe-area-inset-left));padding-right:max(6px,env(safe-area-inset-right));gap:4px}header strong{font-size:13px;line-height:1.15;max-width:none}header button{min-width:44px;min-height:44px;font-size:12px;padding:4px 8px}#lab44HostNote{min-width:0;flex:1;font-size:11px;line-height:1.15}#screen{margin-inline:env(safe-area-inset-left) env(safe-area-inset-right);margin-bottom:env(safe-area-inset-bottom)}@media(orientation:landscape){header{flex-wrap:nowrap;min-height:44px}header strong{flex:0 0 auto;white-space:nowrap}header button{flex:0 0 auto}}@media(orientation:portrait) and (max-width:480px){header{grid-template-columns: minmax(0,1fr) auto auto}header #fullscreen51{grid-column:2;grid-row:1}header #reset{grid-column:3;grid-row:1}#lab44HostNote{grid-column:1/-1;grid-row:2}}@media(orientation:portrait) and (max-width:360px){header{grid-template-columns:minmax(0,1fr) 64px 92px;gap:2px;padding:0 6px;padding-top:env(safe-area-inset-top)}header strong{font-size:11px;white-space:nowrap}header strong small{display:none}header button{font-size:0;min-height:44px;padding:3px}header button::after{font:600 11px system-ui}header #fullscreen51::after{content:"Écran"}header #fullscreen51[aria-pressed="true"]::after{content:"Quitter"}header #reset::after{content:"Effacer test"}#lab44HostNote{font-size:10px;line-height:1.15}}';
 html=once(html,'</style>',css+'</style>');
 html=once(html,'<strong>⚠ TESTEUR · données fictives</strong>','<strong>⚠ TESTEUR <small>· données fictives</small></strong>');
 html=once(html,'<button id="reset">Réinitialiser le test</button>','<button id="fullscreen51" type="button" aria-pressed="false">⛶ Plein écran</button><button id="reset">Réinitialiser le test</button>');
 const script=";(()=>{const b=document.getElementById('fullscreen51'),note=document.getElementById('lab44HostNote');function sync(){b.setAttribute('aria-pressed',String(!!document.fullscreenElement));b.textContent=document.fullscreenElement?'⛶ Quitter':'⛶ Plein écran'}document.addEventListener('fullscreenchange',sync);b.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.body.requestFullscreen)await document.body.requestFullscreen();else throw Error('unsupported')}catch{note.textContent='Plein écran indisponible sur ce navigateur. Test toujours isolé.'}sync()};sync()})();";
 html=once(html,'</script></body></html>',script+'</script></body></html>');
 return html;
}
function build(dir){fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'index.html'),renderHost());fs.writeFileSync(path.join(dir,'jeu-test.html'),renderGame())}
if(require.main===module)build(process.argv[2]);
module.exports={renderGame,renderHost,build};
