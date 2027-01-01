'use strict';
// Combined D47–49 adult Lab, with the original D44 host and opaque RAM.
const fs=require('node:fs');
const path=require('node:path');
const lab47=require('./build-lab47.cjs');
function renderGame(){
 const html=lab47.renderGame(),anchor='window.__ACADEMY_CORRECTION47__=true;';
 if(html.split(anchor).length!==2)throw Error('Activation D49 ambiguë.');
 return html.replace(anchor,()=>anchor+'\nwindow.__ACADEMY_WORKSPACE49__=true;');
}
function renderHost(){const host=lab47.renderHost(),compact='@media(max-width:480px) and (orientation:portrait){header{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px;padding:3px 6px}header strong{grid-column:1;grid-row:1;font-size:12px;line-height:1.2}header button{grid-column:2;grid-row:1;min-height:44px;font-size:12px;padding:5px 8px}#lab44HostNote{grid-column:1/-1;grid-row:2;font-size:11px;line-height:1.2;min-width:0}}';if(host.split('</style>').length!==2)throw Error('Style hôte D49 ambigu');return host.replace('</style>',()=>compact+'</style>');}
function build(dir){fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'index.html'),renderHost());fs.writeFileSync(path.join(dir,'jeu-test.html'),renderGame())}
if(require.main===module)build(process.argv[2]);
module.exports={renderGame,renderHost,build};
