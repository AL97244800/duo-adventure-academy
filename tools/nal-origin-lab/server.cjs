'use strict';
/* Standalone loopback-only browser test server. No endpoint accepts or stores
 * a school record, delivers a secret, or transmits a real mission. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const moduleDirectory=path.resolve(__dirname,'../../modules/lumea/adaptive');
const src=(dir,file)=>{const s=fs.readFileSync(path.join(dir,file),'utf8');if(/<\/script\b/i.test(s))throw Error('script end');return s};
const descriptor=src(__dirname,'descriptor.js'),parent=[src(moduleDirectory,'import-schema.js'),src(moduleDirectory,'parent-journal.js'),descriptor,src(__dirname,'parent.js')],adventurer=[descriptor,src(__dirname,'adventurer.js')];
const html=(title,body,scripts)=>`<!doctype html><html lang="fr"><meta charset="utf-8"><title>${title}</title>${body}${scripts.map(s=>`<script>${s}</script>`).join('')}</html>`;
const parentHtml=html('Parent : laboratoire fictif',`<h1>Parent : laboratoire fictif</h1><p>Aucun travail scolaire, aucune saisie personnelle, aucune authentification Parent.</p>
<label>Compétence de démonstration<select id="skill"><option value="orthographe.homophones.a-a">a / à</option><option value="orthographe.homophones.et-est">et / est</option></select></label>
<label><input type="checkbox" id="confirm">Je valide cette mission fictive.</label><button id="approve">Préparer une mission fictive</button><button id="remove">Retirer le choix</button>
<p id="status" role="status">Aucune mission proposée.</p><label>Code minimal de démonstration<textarea id="descriptor" readonly></textarea></label>
<p id="ready" role="status">Marqueur en préparation</p><p>Marqueur technique aléatoire : <span id="sentinel"></span></p>`,parent);
const vaultScripts=[src(moduleDirectory,'import-schema.js'),src(moduleDirectory,'parent-journal.js'),descriptor,src(path.resolve(__dirname,'..'),'nal-fixture-store.js'),src(path.resolve(__dirname,'..'),'nal-fixture-retention.js'),src(__dirname,'vault.js')];
const vaultHtml=html('Parent : coffre fictif',`<h1>Coffre de laboratoire — uniquement fictif</h1><p>Utilisez une phrase inventée pour ce test, jamais un vrai secret. Aucun texte scolaire. Ce verrou local ne certifie pas l'identité du parent.</p>
<label>Phrase fictive (16 à 128 caractères)<input id="pass" type="password" maxlength="128" autocomplete="off"></label>
<label>Compétence fictive<select id="skill"><option value="orthographe.homophones.a-a">a / à</option><option value="orthographe.homophones.et-est">et / est</option></select></label>
<label>Conservation<select id="days"><option>30</option><option selected>90</option><option>180</option></select></label>
<label><input id="confirm" type="checkbox">Confirmer cette action fictive</label>
<button id="create">Créer le coffre fictif</button><button id="open">Ouvrir et préparer une proposition</button><button id="lock">Effacer l'affichage</button><button id="purge">Supprimer le coffre fictif</button>
<p id="status" role="status">Coffre verrouillé.</p><label>Code minimal fictif<textarea id="descriptor" readonly></textarea></label>
<p>Expiration vérifiée à l'ouverture, aucune exécution en arrière-plan. Un code déjà copié n'est pas révocable.</p>`,vaultScripts);
const adventurerHtml=html('Aventurier : laboratoire fictif',`<h1>Aventurier : laboratoire fictif</h1><p>Ce laboratoire n'est pas le jeu. Un code ne constitue ni une preuve de réussite, ni un objectif parental authentifié.</p>
<label>Coller le code minimal fictif<textarea id="mission-input" maxlength="256" autocomplete="off" spellcheck="false"></textarea></label><button id="accept">Proposer l'activité</button><button id="clear">Effacer</button><p id="mission-status" role="status">Aucune activité proposée.</p>`,adventurer);
const hash=s=>`'sha256-${crypto.createHash('sha256').update(s).digest('base64')}'`;
const policy=scripts=>`default-src 'none'; script-src ${scripts.map(hash).join(' ')}; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; frame-ancestors 'none'; worker-src 'none'; img-src 'none'; media-src 'none'; font-src 'none'; style-src 'none'; manifest-src 'none'`;
function make(kind){
 const requests=[];const server=http.createServer((req,res)=>{
  // No body read, no reflected query, no log or external transmission; the
  // list is memory-only and returned solely to Playwright for synthetic tests.
  requests.push({method:req.method,url:req.url});
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
  // Deliberately hostile test page on the Adventurer origin, without CSP.
  // It exists solely to prove the Parent protections even if the other origin
  // has arbitrary scripts. Never deploy this server or this route.
  if(kind==='adventurer'&&req.method==='GET'&&req.url==='/attacker'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end('<!doctype html><meta charset="utf-8"><title>Attacker fixture</title><p>Untrusted test origin</p>');return}
  res.setHeader('Content-Security-Policy',policy(kind==='parent'?(req.url==='/vault'?vaultScripts:parent):adventurer));res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  if(kind==='parent'){
   res.setHeader('Cross-Origin-Opener-Policy','same-origin');res.setHeader('Cross-Origin-Resource-Policy','same-origin');res.setHeader('X-Frame-Options','DENY');
  }
  if(req.method!=='GET'||(req.url!=='/'&&!(kind==='parent'&&req.url==='/vault'))){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});res.end('Not found');return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(kind==='parent'?(req.url==='/vault'?vaultHtml:parentHtml):adventurerHtml);
 });
 server.on('upgrade',(req,socket)=>{requests.push({method:'UPGRADE',url:req.url});socket.destroy()});
 return {server,requests};
}
async function start(){
 const p=make('parent'),a=make('adventurer');
 const listen=s=>new Promise((resolve,reject)=>{s.once('error',reject);s.listen(0,'127.0.0.1',()=>resolve(`http://127.0.0.1:${s.address().port}`))});
 try{const [parentUrl,adventurerUrl]=await Promise.all([listen(p.server),listen(a.server)]);return {parentUrl,adventurerUrl,parentRequests:p.requests,adventurerRequests:a.requests,close:()=>Promise.all([p,a].map(({server})=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections?.()})))};}
 catch(e){p.server.close();a.server.close();throw e}
}
if(require.main===module)start().then(lab=>console.log(`Laboratoire uniquement : Parent ${lab.parentUrl} ; Aventurier ${lab.adventurerUrl}`)).catch(()=>{console.error('Laboratoire indisponible');process.exitCode=1});
module.exports={start};
