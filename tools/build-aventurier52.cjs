'use strict';
// D52 candidate only. D51 standalone chooser and protected runtime unchanged.
const fs=require('node:fs'),path=require('node:path');
const previous=require('./build-aventurier51.cjs');
const renderChooser=previous.renderChooser;
function renderGame(options){const h=previous.renderGame(options),a='window.__ACADEMY_VIEWPORT51__=true;';if(h.split(a).length!==2)throw Error('Ancre Aventurier D52 ambiguë');return h.replace(a,()=>a+'window.__ACADEMY_MICROCYCLE52__=true;')}
function build(destination){if(fs.existsSync(destination))throw Error('Dossier neuf requis');fs.mkdirSync(destination);fs.writeFileSync(path.join(destination,'index.html'),renderChooser());fs.writeFileSync(path.join(destination,'jeu.html'),renderGame())}
if(require.main===module)build(process.argv[2]);
module.exports={renderChooser,renderGame,build};
