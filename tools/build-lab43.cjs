'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {renderPreview,storageCode}=require('./build-preview.cjs');
const ns='conjugaison-defis-academie-03';
const guard="if(window.top===window||self.origin!=='null'){document.body.replaceChildren(document.createTextNode('Laboratoire : ouvre uniquement le cadre de test protégé.'));throw Error('Cadre de test opaque requis');}";
const ram="const previewStoragePrefix='academy-preview:conjugaison-defis-academie-03:dev:';\nconst labRAM=new Map();\nconst localStorage=Object.freeze({getItem:k=>labRAM.has(String(k))?labRAM.get(String(k)):null,setItem:(k,v)=>{k=String(k);v=String(v);let bytes=v.length;for(const [key,value] of labRAM)if(key!==k)bytes+=value.length;if(bytes>2000000)throw new DOMException('Laboratoire : mémoire pleine','QuotaExceededError');labRAM.set(k,v)},removeItem:k=>labRAM.delete(String(k))});";
const csp="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; connect-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'";
function renderGame(){
 let html=renderPreview({namespace:ns});
 const replaceOnce=(from,to)=>{if(html.split(from).length!==2)throw Error('Substitution laboratoire ambiguë '+from.slice(0,40));html=html.replace(from,to)};
 replaceOnce(storageCode(ns),ram);
 replaceOnce("const devMode=new URLSearchParams(location.search).get('dev')==='1';",guard+"\nconst devMode=true;");
 replaceOnce('<head>','<head><meta http-equiv="Content-Security-Policy" content="'+csp+'"><meta name="referrer" content="no-referrer">');
 if(/window\.localStorage|readD(?:32|33|35|39)Source\s*=(?!=)/.test(html))throw Error('Lecteur ancien dans le jeu isolé');
 const controls="const lab43Scenario=document.createElement('button');lab43Scenario.id='lab43All';lab43Scenario.textContent='Scénario fictif : tous les pouvoirs et objets disponibles';const lab43Status=document.createElement('p');lab43Status.id='lab43Status';lab43Scenario.onclick=()=>{for(const entry of [...items,...abilities])accounts[0].owned.add(entry[0]);accounts[0].climb=true;team.money=999;balance();lab43Status.textContent=saveAcademy()?'Scénario fictif chargé':'Sauvegarde RAM impossible';};const lab43Stats=document.createElement('button');lab43Stats.id='lab43Stats';lab43Stats.textContent='Bilan de test (fictif)';lab43Stats.onclick=()=>{lab43Status.textContent=JSON.stringify({errors:janEvents.filter(e=>e.outcome==='error').length,powers:accounts[0].owned.size,expected:new Set([...items,...abilities].map(x=>x[0])).size,coins:team.money,transferDisabled:(()=>{try{transferData();return false}catch{return true}})(),importDisabled:(()=>{try{importTransfer('{}');return false}catch(e){return String(e).includes('Import désactivé')}})()})};document.querySelector('#academyHome section').append(lab43Scenario,lab43Stats,lab43Status);";
 replaceOnce('requestAnimationFrame(frame);\n})();','requestAnimationFrame(frame);\n'+controls+'\n})();');
 return html;
}
function renderHost(){
 return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; frame-src \'self\'; base-uri \'none\'; form-action \'none\'"><title>Laboratoire Noki · Testeur</title><style>body{margin:0;background:#101827;color:white;font:16px system-ui;display:grid;grid-template-rows:auto minmax(0,1fr);height:100vh;height:100dvh}header{background:#522d20;padding:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}strong{color:#ffd49f}button{min-height:44px;padding:8px;font:inherit}iframe{width:100%;height:100%;border:0}</style></head><body><header><strong>⚠ TESTEUR · données fictives</strong><span>Session volatile, aucun accès aux aventures.</span><button id="reset">Réinitialiser le test</button></header><iframe id="laboratoire" title="Jeu expérimental fictif" sandbox="allow-scripts allow-forms" referrerpolicy="no-referrer" src="jeu-test.html"></iframe><script>document.getElementById("reset").onclick=()=>{const old=document.getElementById("laboratoire");old.replaceWith(old.cloneNode(false))}</script></body></html>';
}
function build(dir){fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'index.html'),renderHost());fs.writeFileSync(path.join(dir,'jeu-test.html'),renderGame())}
if(require.main===module)build(process.argv[2]);
module.exports={renderGame,renderHost,build};
