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
const renderHost=lab47.renderHost;
function build(dir){fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'index.html'),renderHost());fs.writeFileSync(path.join(dir,'jeu-test.html'),renderGame())}
if(require.main===module)build(process.argv[2]);
module.exports={renderGame,renderHost,build};
