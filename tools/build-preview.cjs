#!/usr/bin/env node
'use strict';
// Build a standalone experimental Academy copy. This tool performs no network
// access, deployment or write to the source files. Use a fresh output directory.
const fs=require('node:fs');
const path=require('node:path');
const SOURCE_ROOT=path.resolve(__dirname,'..');
const ORIGINAL_STORAGE="const localStorage=devMode?{getItem:k=>window.localStorage.getItem('academy-dev:'+k),setItem:(k,v)=>window.localStorage.setItem('academy-dev:'+k,v),removeItem:k=>window.localStorage.removeItem('academy-dev:'+k)}:window.localStorage;";
const NAMESPACE=/^[a-z0-9][a-z0-9-]{0,40}$/;
const SCRIPT=/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;

function checkNamespace(namespace){
 if(typeof namespace!=='string'||!NAMESPACE.test(namespace))throw Error('Namespace obligatoire : 1–41 caractères minuscules, chiffres et tirets.');
 return namespace;
}
function storageCode(namespace){
 checkNamespace(namespace);
 // The explicit play/dev segment makes even future key names disjoint.
 const isolated=`const previewStoragePrefix=${JSON.stringify('academy-preview:'+namespace+':')}+(devMode?'dev:':'play:');\nconst localStorage=Object.freeze({getItem:k=>window.localStorage.getItem(previewStoragePrefix+k),setItem:(k,v)=>window.localStorage.setItem(previewStoragePrefix+k,v),removeItem:k=>window.localStorage.removeItem(previewStoragePrefix+k)});`;
 // Narrow, one-way D32 migration exception only in the dedicated D33 play
 // build. No call on boot; the explicitly requested profile-copy UI invokes it.
 // No API accepts a prefix, a storage instance, or a mutation operation.
 if(!['conjugaison-defis-01','conjugaison-defis-academie-01','conjugaison-defis-academie-02','conjugaison-defis-academie-03'].includes(namespace))return isolated;
 const permitted=/^(?:academy-(?:profiles-v1|active-v1|school02)|academy-game04(?:-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})?(?:-backup)?)$/i;
 const d32=`\nconst readD32Source=devMode?null:(key)=>{if(typeof key!=='string'||!(${permitted}).test(key)||key!==key.toLowerCase())throw Error('Clé de copie D32 interdite.');return window.localStorage.getItem('academy-preview:conjugaison-15-jan-01:play:'+key)};`;
 // D35 offers two distinct read-only readers; the parent must choose one
 // before scanning. Neither call path accepts arbitrary namespace/prefix.
 const d33=`\nconst readD33Source=devMode?null:(key)=>{if(typeof key!=='string'||!(${permitted}).test(key)||key!==key.toLowerCase())throw Error('Clé de copie D33 interdite.');return window.localStorage.getItem('academy-preview:conjugaison-defis-01:play:'+key)};`;
 // D39 : lecture de l'Académie 01 uniquement dans l'Académie 02.
 const d35=`\nconst readD35Source=devMode?null:(key)=>{if(typeof key!=='string'||!(${permitted}).test(key)||key!==key.toLowerCase())throw Error('Clé de copie D35 interdite.');return window.localStorage.getItem('academy-preview:conjugaison-defis-academie-01:play:'+key)};`;
 // D42: autorisation de lecture de la seule Académie 02, dans l’Académie 03.
 const d39=`\nconst readD39Source=devMode?null:(key)=>{if(typeof key!=='string'||!(${permitted}).test(key)||key!==key.toLowerCase())throw Error('Clé de copie D39 interdite.');return window.localStorage.getItem('academy-preview:conjugaison-defis-academie-02:play:'+key)};`;
 return isolated+d32+(namespace.startsWith('conjugaison-defis-academie-')?d33:'')+(['conjugaison-defis-academie-02','conjugaison-defis-academie-03'].includes(namespace)?d35:'')+(namespace==='conjugaison-defis-academie-03'?d39:'');

}
function codeOnly(text){return text.replace(/^\s*\/\/.*$/gm,'')}
function checkStorageAccess(text,insideGame){
 const clean=codeOnly(text);
 // Fail closed on new storage mechanisms or references bypassing the adapter.
 // This is a conservative source check, not a JS security sandbox.
 if(/\b(?:sessionStorage|indexedDB|caches)\b|\bdocument\s*(?:\.\s*cookie\b|\[\s*['"]cookie['"]\s*\])|\b(?:window|globalThis|self|document)\s*(?:\.\s*localStorage\b|\[\s*['"]localStorage['"]\s*\])/.test(clean))throw Error('Accès de stockage non isolé détecté ; adapte le générateur avant publication.');
 if(!insideGame&&/\blocalStorage\b/.test(clean))throw Error('Un module accède directement au stockage : injecter l’adaptateur de jeu.');
 if(insideGame&&(/\blocalStorage\s*\[/.test(clean)||[...clean.matchAll(/\blocalStorage\s*\.\s*([\w$]+)/g)].some(m=>!['getItem','setItem','removeItem'].includes(m[1]))))throw Error('Opération de stockage non prise en charge par l’adaptateur isolé.');
}
function within(root,file){const rel=path.relative(root,file);return rel!==''&&!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel)}
function renderPreview({sourceRoot=SOURCE_ROOT,namespace}){
 checkNamespace(namespace);
 const root=fs.realpathSync(sourceRoot),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 let bound=0,modules=0;
 const result=html.replace(SCRIPT,(match,attrs,body)=>{
  const src=attrs.match(/^\s+src\s*=\s*(["'])([^"']+)\1\s*$/i);
  if(src){
   const relative=src[2];
   // Only the project's classic, relative application modules are inlined.
   if(body.trim()||!/^modules\/[a-zA-Z0-9/_-]+\.js$/.test(relative)||relative.includes('..'))throw Error('Script relatif non pris en charge : '+relative);
   const file=fs.realpathSync(path.join(root,relative)),moduleRoot=fs.realpathSync(path.join(root,'modules'));
   if(!within(moduleRoot,file)||!within(root,file)||!fs.statSync(file).isFile())throw Error('Module hors du projet : '+relative);
   const source=fs.readFileSync(file,'utf8');
   if(/<\/script\b/i.test(source))throw Error('Fin de balise script dangereuse dans '+relative);
   checkStorageAccess(source,false);modules++;
   return `<script>\n/* Module intégré : ${relative} */\n${source}\n</script>`;
  }
  if(attrs.trim())throw Error('Balise script non prise en charge : '+attrs.trim());
  const occurrences=body.split(ORIGINAL_STORAGE).length-1;
  if(occurrences){
   if(occurrences!==1||++bound!==1||!body.includes('const devMode='))throw Error('Adaptateur de stockage ambigu.');
   checkStorageAccess(body.replace(ORIGINAL_STORAGE,''),true);
   return `<script>${body.replace(ORIGINAL_STORAGE,storageCode(namespace))}</script>`;
  }
  checkStorageAccess(body,false);return match;
 });
 if(bound!==1||modules===0)throw Error('Structure du jeu inattendue : scripts ou adaptateur de stockage manquants.');
 if(/<script\b[^>]*\bsrc\s*=/i.test(result))throw Error('Scripts externes encore présents dans le bundle.');
 return result;
}
function safeDestination(destination,sourceRoot){
 if(typeof destination!=='string'||!destination.trim())throw Error('Dossier de destination obligatoire.');
 const proposed=path.resolve(destination);
 const parent=fs.realpathSync(path.dirname(proposed));
 const dest=path.join(parent,path.basename(proposed));
 const root=fs.realpathSync(sourceRoot);
 const denied=p=>p.split(path.sep).some(segment=>['main','.git'].includes(segment.toLowerCase()));
 if(denied(proposed)||denied(dest)||dest===root||dest===path.join(root,'index.html')||/\.html?$/i.test(dest))throw Error('Destination interdite : utiliser un dossier neuf d’aperçu, jamais main ni index.html.');
 // lstat catches even a dangling symlink. Do not overwrite any existing path.
 try{fs.lstatSync(dest);throw Error('Destination existante : choisir un nouveau dossier.')}catch(e){if(e.code!=='ENOENT')throw e}
 return dest;
}
function buildPreview({destination,namespace,sourceRoot=SOURCE_ROOT}){
 checkNamespace(namespace);
 const dest=safeDestination(destination,sourceRoot),html=renderPreview({sourceRoot,namespace});
 fs.mkdirSync(dest); // no recursive creation or overwrite of parent folders
 fs.writeFileSync(path.join(dest,'index.html'),html,{encoding:'utf8',flag:'wx'});
 fs.writeFileSync(path.join(dest,'LIRE-MOI.txt'),[
  'Aperçu expérimental Duo Adventure Academy — utilisation adulte avec profils fictifs.',
  'Serveur HTTP local : depuis ce dossier, python3 -m http.server 8080 puis ouvrir http://127.0.0.1:8080/.',
  `Namespace : academy-preview:${namespace}:play: (jeu) et academy-preview:${namespace}:dev: (?dev=1).`,
  'Les clés de stockage du jeu principal ne sont pas utilisées. N’importe pas une sauvegarde réelle dans un aperçu.',
  'Tous les scripts locaux du jeu sont intégrés dans index.html. Le QR est désactivé dans cet aperçu pour éviter les scripts distants ; import/export par fichier seulement.',
  'Un namespace protège des collisions accidentelles, pas d’un script tiers hostile sur la même origine. Préférer une origine locale distincte pour les essais.',
  'Aucune publication effectuée par ce script.'
 ].join('\n')+'\n',{encoding:'utf8',flag:'wx'});
 return {destination:dest,namespace,modules:[...html.matchAll(/Module intégré : (modules\/[^*]+) \*\//g)].map(m=>m[1])};
}
if(require.main===module){
 try{
  const args=process.argv.slice(2);if(args.length!==3||args[1]!=='--namespace')throw Error('Usage : node tools/build-preview.cjs DOSSIER_NEUF --namespace IDENTIFIANT');
  const result=buildPreview({destination:args[0],namespace:args[2]});console.log(`Aperçu local : ${result.destination}/index.html (${result.namespace}, ${result.modules.length} modules intégrés)`);
 }catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={buildPreview,renderPreview,storageCode};
