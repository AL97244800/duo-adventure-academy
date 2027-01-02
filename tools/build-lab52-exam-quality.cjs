'use strict';
// A separate internal, adult opaque Lab gate. No publication.
const lab=require('./build-lab52-recevoir.cjs'),fs=require('node:fs'),path=require('node:path');
function renderGame(){const html=lab.renderGame(),anchor='window.__ACADEMY_RECEVOIR52__=true;';if(html.split(anchor).length!==2)throw Error('Ancre examen D52 ambiguë');return html.replace(anchor,()=>anchor+'\nwindow.__ACADEMY_EXAM_QUALITY52__=true;')}
const renderHost=lab.renderHost;
function build(dir){fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'index.html'),renderHost());fs.writeFileSync(path.join(dir,'jeu-test.html'),renderGame())}
if(require.main===module)build(process.argv[2]);
module.exports={renderGame,renderHost,build};
