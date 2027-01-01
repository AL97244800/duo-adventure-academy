'use strict';
// D47/D48 only in the adult, opaque, volatile Laboratory. D44 and all prior
// builders remain unchanged; this just opts into the correction runtime.
const fs=require('node:fs');
const path=require('node:path');
const lab44=require('./build-lab44.cjs');
function renderGame(){
 let html=lab44.renderGame();
 const anchor='window.__ACADEMY_MENU44__=true;';
 if(html.split(anchor).length!==2)throw Error('D47 : activation du Laboratoire ambiguë.');
 return html.replace(anchor,()=>anchor+'\nwindow.__ACADEMY_CORRECTION47__=true;');
}
const renderHost=lab44.renderHost;
function build(dir){fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'index.html'),renderHost());fs.writeFileSync(path.join(dir,'jeu-test.html'),renderGame())}
if(require.main===module)build(process.argv[2]);
module.exports={renderGame,renderHost,build};
