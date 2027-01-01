const {test,expect}=require('@playwright/test');const cp=require('node:child_process');const path=require('node:path');const crypto=require('node:crypto');
const {renderChooser,renderGame}=require('../tools/build-aventurier51.cjs');const root=path.join(__dirname,'..'),origin='http://127.0.0.1:8080',sourceURL=origin+'/legacy03.html',chooserURL=origin+'/aventurier51/index.html',gameURL=origin+'/aventurier51/jeu.html';
const original=cp.execFileSync('git',['show','d164eb0de37d383a4158099d07a53482b7aa841c:test-academie-conjugaison-03/index.html'],{cwd:root});
if(crypto.createHash('sha1').update('blob '+original.length+'\0').update(original).digest('hex')!=='04ef2460051c2e1d53f429480384d24de4eefbd7')throw Error('Source publique Académie03 non exacte.');
const chooser=renderChooser(),game=renderGame(),P='academy-preview:conjugaison-defis-academie-03:play:',sourceKey=P+'academy-game04',catalogKey='academy-aventurier51-catalog-v1',program={verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'};
const seed={schema:2,difficulty:'expert',world:null,level:0,money:57,ore:{Fer:4},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program}};
const sentinels={'academy-game04':'STABLE FICTIF',[P.replace(':play:',':dev:')+'academy-game04']:'LAB FICTIF',[P+'academy-nal-fiction-v1:legacy']:'NAL FICTIF'};
const get=(p,k)=>p.evaluate(k=>localStorage.getItem(k),k);
const catalog=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),catalogKey);
const sourceBytes=p=>p.evaluate(({P,sentinels})=>Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).filter(k=>k.startsWith(P)||Object.hasOwn(sentinels,k)).sort().map(k=>[k,localStorage.getItem(k)])),{P,sentinels});
async function route(page){await page.route('**/*',r=>{const u=r.request().url();if(u===sourceURL)return r.fulfill({contentType:'text/html; charset=utf-8',body:original});if(u===chooserURL)return r.fulfill({contentType:'text/html; charset=utf-8',body:chooser});if(u===gameURL)return r.fulfill({contentType:'text/html; charset=utf-8',body:game});return r.abort()});}
async function source(page){await route(page);await page.addInitScript(({P,sourceKey,seed,sentinels})=>{if(location.pathname==='/legacy03.html'&&!localStorage.getItem(sourceKey)){localStorage.setItem(sourceKey,JSON.stringify(seed));for(const [k,v] of Object.entries(sentinels))localStorage.setItem(k,v);localStorage.setItem(P+'academy-motion-v1','reduce');localStorage.setItem(P+'academy-graphics-v1','light');localStorage.setItem(P+'pad-rumble','off');}}, {P,sourceKey,seed,sentinels});
 await page.addInitScript(()=>{if(!location.pathname.startsWith('/aventurier51/'))return;window.storageAudit=[];window.failCatalogWrite=false;const key='academy-aventurier51-catalog-v1';for(const op of ['getItem','setItem','removeItem','clear']){const fn=Storage.prototype[op];Storage.prototype[op]=function(...args){window.storageAudit.push([op,args[0]]);if(op==='setItem'&&args[0]===key&&window.failCatalogWrite)throw new DOMException('Quota fictif','QuotaExceededError');return fn.apply(this,args)}}});
 await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});
 await page.goto(sourceURL);await page.locator('#homePlay').click();await page.locator('#noki').click();await page.locator('#study35Activities [data-study35=practice]').click();await page.locator('#schoolAnswer').fill('être tenu');await page.locator('#schoolValidate').click();await page.locator('#schoolAnswer').fill('avoir tenu');await page.locator('#schoolValidate').click();await expect(page.locator('#schoolFeedback')).toContainText('+6 points');
 await page.goto(chooserURL);expect(await page.evaluate(()=>window.storageAudit)).toEqual([]);return sourceBytes(page);
}
async function archives(page){return page.evaluate(async()=>{const db=await new Promise((ok,ko)=>{const r=indexedDB.open('academy-adventure-continuity43',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});const result=await new Promise((ok,ko)=>{const t=db.transaction('continuity','readonly'),s=t.objectStore('continuity'),p=s.getAllKeys(),v=s.getAll();t.onabort=()=>ko(t.error);t.oncomplete=()=>ok(Object.fromEntries(p.result.map((k,i)=>[k,v.result[i]])))});db.close();return result})}

const depsSource=`const j=AcademyJan15,s=AcademySchool,deps={profiles:AcademyProfiles,janTransfer:AcademyJanTransfer,continuity:AcademyContinuity43,touch:AcademyTouchPreferences,saves:AcademySaves,jan35:j.buildAcademy(s),study35:AcademyStudy35.build(s),context42:AcademyContext42.build(AcademyTransfer36.build(s,j)),diagnostic42:AcademyDiagnosticState42.build(s,j),levels:AcademyWorlds.levels,forest:AcademyForest.adult};const legacy=AcademyLegacy43.build(deps),permanent=AcademyPermanent51.build({legacy,continuity:AcademyContinuity43,touch:AcademyTouchPreferences,validateMetadata:window.AcademySaveMeta51?.validate});`;
async function nativeDeps(page){await page.evaluate(src=>{const out=new Function(src+'return {legacy,permanent};')();window.__audit51=out},depsSource)}
async function adopt(page){await page.locator('#find51').click();await page.getByRole('button',{name:'Préparer une copie de cette aventure'}).click();await expect(page.locator('#status')).toContainText('Archive locale prête');await page.locator('#install51').click();await expect(page.locator('#status')).toContainText('Installation terminée');return catalog(page)}
test('D51 audit lecture post-commit incertaine gèle le writer même si le readback retourne stale',async({page})=>{
 const before=await source(page);await adopt(page);await nativeDeps(page);
 const result=await page.evaluate(async key=>{
  const original=localStorage.getItem(key);let wrote=false,thrown=false,spoof=false,writes=0;
  const adapter={getItem(k){if(wrote&&!thrown){thrown=true;throw Error('lecture post-commit fictive impossible')}return spoof?original:localStorage.getItem(k)},setItem(k,v){writes++;localStorage.setItem(k,v);wrote=true}};
  let uncertain=false,blocked=false;
  await __audit51.permanent.exclusive(adapter,navigator.locks,w=>{
   try{w.storage.setItem('academy-graphics-v1','standard')}catch(e){uncertain=true}
   spoof=true; // neither old state nor durable commit can now be trusted
   try{w.storage.setItem('academy-motion-v1','standard')}catch(e){blocked=true}
  });
  return {uncertain,blocked,writes,changed:localStorage.getItem(key)!==original};
 },catalogKey);
 expect(result).toEqual({uncertain:true,blocked:true,writes:1,changed:true});expect(await sourceBytes(page)).toEqual(before)
});
test('D51 audit source changes after stage: no archive or target, only fictitious mutation',async({page})=>{
 const before=await source(page);await nativeDeps(page);
 const r=await page.evaluate(async ({sourceKey,catalogKey})=>{
  const {legacy}=__audit51,db=await new Promise((ok,ko)=>{const req=indexedDB.open(AcademyLegacy43.DB_NAME,1);req.onupgradeneeded=()=>req.result.createObjectStore('continuity');req.onsuccess=()=>ok(req.result);req.onerror=()=>ko(req.error)}),list=legacy.list(localStorage,true);
  const s=legacy.stage({storage:localStorage,consent:true,sourceId:'legacy',indexRaw:list.indexRaw,destinationId:crypto.randomUUID()});
  const old=localStorage.getItem(sourceKey),changed=JSON.parse(old);changed.money++;const next=JSON.stringify(changed);localStorage.setItem(sourceKey,next); // deliberately adversarial fictitious source only
  let rejected=false;try{await legacy.adopt(db,s)}catch{rejected=true}
  const keys=await new Promise((ok,ko)=>{const t=db.transaction('continuity','readonly'),q=t.objectStore('continuity').getAllKeys();t.onabort=()=>ko(t.error);t.oncomplete=()=>ok(q.result)});db.close();
  return {rejected,keys,catalog:localStorage.getItem(catalogKey),sourceUnchanged:localStorage.getItem(sourceKey)===next}
 },{sourceKey,catalogKey});
 expect(r).toEqual({rejected:true,keys:[],catalog:null,sourceUnchanged:true});const after=await sourceBytes(page);delete after[sourceKey];delete before[sourceKey];expect(after).toEqual(before)
});
