const {test,expect}=require('@playwright/test');const cp=require('node:child_process');const path=require('node:path');const crypto=require('node:crypto');
const {renderChooser,renderGame}=require('../tools/build-aventurier52.cjs');
const root=path.join(__dirname,'..'),origin='http://127.0.0.1:8080',sourceRoot='2d8d9b87a27b99f9704b7cd848fea70430a379df';
const urls={A02:origin+'/legacy02.html',A03:origin+'/legacy03.html'},sources={A02:'conjugaison-defis-academie-02',A03:'conjugaison-defis-academie-03'},prefix=e=>'academy-preview:'+sources[e]+':play:',sourceKey=e=>prefix(e)+'academy-game04',chooserURL=origin+'/aventurier51/index.html',gameURL=origin+'/aventurier51/jeu.html',catalogKey='academy-aventurier51-catalog-v1';
const blob=e=>cp.execFileSync('git',['show',sourceRoot+':test-academie-conjugaison-'+e.slice(1)+'/index.html'],{cwd:root});
const originals={A02:blob('A02'),A03:blob('A03')};
for(const [e,hash] of [['A02','780d85f7bd5a449d1aa58f86471ed27858f4b2de'],['A03','04ef2460051c2e1d53f429480384d24de4eefbd7']])if(crypto.createHash('sha1').update('blob '+originals[e].length+'\0').update(originals[e]).digest('hex')!==hash)throw Error('Source publique '+e+' non exacte.');
const chooser=renderChooser(),game=renderGame(),program={verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'};
const seed=e=>({schema:2,difficulty:'expert',world:null,level:0,money:e==='A02'?57:91,ore:{Fer:e==='A02'?4:9},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program}});
const sentinels={'academy-game04':'STABLE FICTIF',[prefix('A02').replace(':play:',':dev:')+'academy-game04']:'LAB A02 FICTIF',[prefix('A03').replace(':play:',':dev:')+'academy-game04']:'LAB A03 FICTIF',[prefix('A02')+'academy-nal-fiction-v1:legacy']:'NAL FICTIF'};
const get=(p,k)=>p.evaluate(k=>localStorage.getItem(k),k),catalog=async p=>JSON.parse(await get(p,catalogKey));
const sourceBytes=p=>p.evaluate(({sources,sentinels})=>Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).filter(k=>Object.values(sources).some(e=>k.startsWith('academy-preview:'+e+':play:'))||Object.hasOwn(sentinels,k)).sort().map(k=>[k,localStorage.getItem(k)])),{sources,sentinels});
async function route(page){await page.route('**/*',r=>{const u=r.request().url();if(u===urls.A02||u===urls.A03)return r.fulfill({contentType:'text/html; charset=utf-8',body:originals[u===urls.A02?'A02':'A03']});if(u===chooserURL)return r.fulfill({contentType:'text/html; charset=utf-8',body:chooser});if(u===gameURL)return r.fulfill({contentType:'text/html; charset=utf-8',body:game});return r.abort()});}
async function initialize(page){await route(page);await page.addInitScript(({sources,seedA02,seedA03,sentinels})=>{const edition=location.pathname==='/legacy02.html'?'A02':location.pathname==='/legacy03.html'?'A03':null;if(!edition)return;const P='academy-preview:'+sources[edition]+':play:',k=P+'academy-game04';if(!localStorage.getItem(k)){localStorage.setItem(k,JSON.stringify(edition==='A02'?seedA02:seedA03));localStorage.setItem(P+'academy-profiles-v1',JSON.stringify([{id:'legacy',name:'Fiction commune',avatar:'⚔️'}]));localStorage.setItem(P+'academy-active-v1','legacy');for(const [k,v] of Object.entries(sentinels))localStorage.setItem(k,v);localStorage.setItem(P+'academy-motion-v1',edition==='A02'?'reduce':'standard');localStorage.setItem(P+'academy-graphics-v1','light');localStorage.setItem(P+'pad-rumble','off');}}, {sources,seedA02:seed('A02'),seedA03:seed('A03'),sentinels});
 await page.addInitScript(()=>{if(!location.pathname.startsWith('/aventurier51/'))return;window.storageAudit=[];window.failCatalogWrite=false;const key='academy-aventurier51-catalog-v1';for(const op of ['getItem','setItem','removeItem','clear']){const fn=Storage.prototype[op];Storage.prototype[op]=function(...args){window.storageAudit.push([op,args[0]]);if(op==='setItem'&&args[0]===key&&window.failCatalogWrite)throw new DOMException('Quota fictif','QuotaExceededError');return fn.apply(this,args)}}});
 await page.clock.install({time:new Date('2027-01-02T12:00:00Z')});
}
async function exerciseSource(page,e){await page.goto(urls[e]);await page.locator('#homePlay').click();await page.locator('#noki').click();await page.locator('#study35Activities [data-study35=practice]').click();await page.locator('#schoolAnswer').fill('être tenu');await page.locator('#schoolValidate').click();await page.locator('#schoolAnswer').fill('avoir tenu');await page.locator('#schoolValidate').click();await expect(page.locator('#schoolFeedback')).toContainText('+6 points');}
async function archives(page){return page.evaluate(async()=>{const db=await new Promise((ok,ko)=>{const r=indexedDB.open('academy-adventure-continuity43',1);r.onupgradeneeded=()=>r.result.createObjectStore('continuity');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});const result=await new Promise((ok,ko)=>{const t=db.transaction('continuity','readonly'),s=t.objectStore('continuity'),p=s.getAllKeys(),v=s.getAll();t.onabort=()=>ko(t.error);t.oncomplete=()=>ok(Object.fromEntries(p.result.map((k,i)=>[k,v.result[i]])))});db.close();return result})}
async function find(page,e){await page.locator(e==='A02'?'#find39':'#find51').click();await expect(page.getByText('Source : Académie '+e.slice(1)+' sur cet appareil.',{exact:false})).toBeVisible();}
async function prepare(page,e){await find(page,e);await page.getByRole('button',{name:'Préparer une copie de cette aventure'}).click();await expect(page.locator('#status')).toContainText('Archive locale prête');await expect(page.getByText('Copie figée · Académie '+e.slice(1),{exact:false})).toBeVisible();}
async function install(page){await page.locator('#install51').click();await expect(page.locator('#status')).toContainText('Installation terminée');return catalog(page);}

async function changeArchive(page,key,raw){
 return page.evaluate(async({key,raw})=>{const db=await new Promise((ok,ko)=>{const r=indexedDB.open('academy-adventure-continuity43',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});await new Promise((ok,ko)=>{const t=db.transaction('continuity','readwrite');t.objectStore('continuity').put(raw,key);t.oncomplete=ok;t.onabort=()=>ko(t.error)});db.close();},{key,raw});
}
test('A02 archive provenance mismatch refuses install; source changes after frozen snapshot never merge',async({browser},info)=>{
 test.setTimeout(90000);
 const cx=await browser.newContext({viewport:{width:1365,height:632}}),page=await cx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await initialize(page);await exerciseSource(page,'A02');await exerciseSource(page,'A03');await page.goto(chooserURL);
  const old=await sourceBytes(page);await prepare(page,'A02');const frozen=await archives(page),key=Object.keys(frozen).find(k=>!k.includes(':archive:')),id=key.slice(10),saveKey='academy-game04-'+id;
  expect(JSON.parse(frozen[key]).payload).toBe(old[sourceKey('A02')]);
  const damaged=JSON.stringify({...JSON.parse(frozen[key]),format:'d42-compatible'});
  // Tampering only in this fictitious fixture. UI must reread the actual archive at install.
  await changeArchive(page,key,damaged);
  await page.locator('#install51').click();await expect(page.locator('#status')).toContainText('Enveloppe v2 inconnue');
  expect(await get(page,catalogKey)).toBeNull();expect(await sourceBytes(page)).toEqual(old);
  expect(await archives(page)).toEqual({...frozen,[key]:damaged});
  await page.locator('#pending51').click();await expect(page.getByText('Archive incompatible : conservée, ouverture impossible.')).toBeVisible();
  expect(await page.getByRole('button',{name:'Vérifier cette archive'}).count()).toBe(0);
  // Restore exact fixture bytes, then simulate original progressing in another tab.
  await changeArchive(page,key,frozen[key]);
  await page.evaluate(k=>{const v=JSON.parse(localStorage.getItem(k));v.money+=11;localStorage.setItem(k,JSON.stringify(v))},sourceKey('A02'));
  const advanced=await sourceBytes(page);expect(advanced[sourceKey('A02')]).not.toBe(old[sourceKey('A02')]);expect(advanced[sourceKey('A03')]).toBe(old[sourceKey('A03')]);
  await page.locator('#pending51').click();await expect(page.getByText('Archive locale · Académie 02.',{exact:false})).toBeVisible();
  await page.getByRole('button',{name:'Vérifier cette archive'}).click();const c=await install(page);
  const derived=JSON.parse(c.records[saveKey]);const {context42State,diagnostic42State,...prior}=derived;
  expect(prior).toEqual(JSON.parse(old[sourceKey('A02')]));expect(prior.money).not.toBe(JSON.parse(advanced[sourceKey('A02')]).money);
  expect(c.adoptions[id].source).toBe(sources.A02);expect(c.records[saveKey+'-backup']).toBe(c.records[saveKey]);
  expect(context42State).toEqual({version:1,seen:[],totals:{novel:{correct:0,incorrect:0},repeat:{correct:0,incorrect:0}},latest:null});
  expect(diagnostic42State).toEqual({version:1,forms:{}});
  await prepare(page,'A02');await page.locator('#install51').click();await expect(page.getByText('Cette copie existe déjà, elle n’a pas été écrasée.')).toBeVisible();
  expect(await archives(page)).toEqual(frozen);expect(await catalog(page)).toEqual(c);expect(await sourceBytes(page)).toEqual(advanced);
  await page.screenshot({path:info.outputPath('archive-no-merge.png')});
  expect(errors).toEqual([]);
  console.log('A02 mismatch rejected; archive unchanged by install; source advanced by 11, adopted old snapshot, original A03 and lab sentinels unchanged.');
 }finally{await cx.close()}
});
