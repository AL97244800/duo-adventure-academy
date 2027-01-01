'use strict';
// Reference workshop only in the adult, opaque D52 Laboratory.
const fs=require('node:fs'),path=require('node:path');
const lab52=require('./build-lab52.cjs');
function renderGame(){const html=lab52.renderGame(),anchor='window.__ACADEMY_MICROCYCLE52__=true;';if(html.split(anchor).length!==2)throw Error('Ancre Forge D52 ambiguë');return html.replace(anchor,()=>anchor+'\nwindow.__ACADEMY_RECEVOIR52__=true;')}
const renderHost=lab52.renderHost;
function build(dir){fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'index.html'),renderHost());fs.writeFileSync(path.join(dir,'jeu-test.html'),renderGame())}
if(require.main===module)build(process.argv[2]);
module.exports={renderGame,renderHost,build};