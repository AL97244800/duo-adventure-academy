'use strict';
// D52 experiment only: preserve D51 opaque test host and all earlier gates.
const fs=require('node:fs'),path=require('node:path');
const lab51=require('./build-lab51.cjs');
function renderGame(){const html=lab51.renderGame(),anchor='window.__ACADEMY_VIEWPORT51__=true;';if(html.split(anchor).length!==2)throw Error('Ancre D52 ambiguë');return html.replace(anchor,()=>anchor+'\nwindow.__ACADEMY_MICROCYCLE52__=true;')}
const renderHost=lab51.renderHost;
function build(dir){fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'index.html'),renderHost());fs.writeFileSync(path.join(dir,'jeu-test.html'),renderGame())}
if(require.main===module)build(process.argv[2]);
module.exports={renderGame,renderHost,build};
