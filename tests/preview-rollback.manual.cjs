// Voluntary browser compatibility proof: no network request or real profile.
// Fetch the public main ref beforehand (read-only), npm install, then:
// PLAYWRIGHT_BROWSERS_PATH=... node --test tests/preview-rollback.manual.cjs
// ACADEMY_PREVIEW_MODE=adult02 : ancien aperçu 02 et drapeaux fictifs 0.8b ; adult03 : aperçu 03 et prisme fictif 0.8d ; adult04 : aperçu QA 04 ; adult05 : aperçu PC corrigé 05 ; adult06 : apprenti et Plume ; adult07 : HUD immersif ; adult08 : joystick, préférences et caméra protégée ; adult09 : correction WebKit ; adult10 : clairière étalon et réactivité ; adult11 : Merlin, prologue et cycles Plume/Cristal ; adult12 : effets graphiques légers et deux compétences NAL fictives ; adult13 : refuge du Gardien, guide Parent fictif ; adult14 : espace Parent refondu.
const {test}=require('node:test');const assert=require('node:assert/strict');
const fs=require('node:fs/promises');const os=require('node:os');const path=require('node:path');const http=require('node:http');const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright');const {buildPreview}=require('../tools/build-preview.cjs');
const root=path.resolve(__dirname,'..');
const previousRef=process.env.ACADEMY_PREVIEW_BASE||'origin/main';
const mode=process.env.ACADEMY_PREVIEW_MODE||'legacy07';
if(!['legacy07','adult02','adult03','adult04','adult05','adult06','adult07','adult08','adult09','adult10','adult11','adult12','adult13','adult14'].includes(mode))throw Error('Mode de preuve inconnu');
const previousPath=mode==='legacy07'?'test-metroidvania-07/index.html':'test-foret-adulte-'+mode.slice(-2)+'/index.html';
const bonusFlags=mode!=='legacy07'?['puzzle:forest:water','forest:donjon:guardian','cleared:0','forest:beacon:aube','forest:beacon:vent','forest:beacon:ciel','puzzle:forest:beacons',...(['adult03','adult04','adult05','adult06','adult07','adult08','adult09','adult10','adult11','adult12','adult13','adult14'].includes(mode)?['puzzle:forest:prism']:[])]:[];
const gitBlob=relative=>execFileSync('git',['show',`${previousRef}:${relative}`],{cwd:root,maxBuffer:4*1024*1024});
async function serve(directory){
 const server=http.createServer(async(req,res)=>{
  const relative=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(directory,'.'+relative+(relative.endsWith('/')?'index.html':''));
  if(!file.startsWith(directory+path.sep)){res.writeHead(403).end();return}
  try{const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.js')?'text/javascript; charset=utf-8':'application/octet-stream'}).end(data)}catch(e){res.writeHead(404).end()}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 return {origin:'http://127.0.0.1:'+server.address().port,close:()=>new Promise(resolve=>server.close(resolve))};
}

test('Chromium local : export ancien, import nouveau, retour ancien, isolation play/dev/stable', {timeout:90000},async t=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'academy-rollback-proof-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));
 await fs.mkdir(path.join(dir,'stable','modules','lumea'),{recursive:true});await fs.mkdir(path.join(dir,'old'));
 await fs.writeFile(path.join(dir,'stable','index.html'),gitBlob('index.html'));await fs.writeFile(path.join(dir,'stable','modules','lumea','school.js'),gitBlob('modules/lumea/school.js'));await fs.writeFile(path.join(dir,'old','index.html'),gitBlob(previousPath));await fs.writeFile(path.join(dir,'index.html'),'<!doctype html><title>Fixture locale</title>');
 const namespace='proof-rollback';buildPreview({destination:path.join(dir,'new'),namespace});
 const web=await serve(dir);let browser;
 try{
  browser=await chromium.launch();
  const ctx=await browser.newContext({acceptDownloads:true});await ctx.route('**/*',route=>route.request().url().startsWith(web.origin+'/')?route.continue():route.abort());
  const oldPrefix=mode==='legacy07'?'academy-metroidvania07:':'academy-preview:foret-adulte-'+mode.slice(-2)+':play:',newPrefix=`academy-preview:${namespace}:play:`,devPrefix=`academy-preview:${namespace}:dev:`;
  const fixture={schema:2,level:0,money:83,difficulty:'expert',history:{'fiche-fictive':{ok:true,tries:2,independent:true}},ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:['credit-fictif'],rewards:['visited:0','puzzle:forest',...bonusFlags]};
  const oldTouchKey=oldPrefix+'academy-touch-preferences-v1:legacy',oldTouchValue=JSON.stringify({version:1,layout:'dpad',size:120,left:24,right:24,bottom:0,joystickOpacity:80,actionsOpacity:10,boost:false,actionMap:{X:'g',A:'r',B:'f',Y:'w'}});
  const stableKeys={'academy-game04':JSON.stringify({...fixture,money:93}),'academy-game04-backup':JSON.stringify({...fixture,money:90}),'academy-profiles-v1':JSON.stringify([{id:'legacy',name:'Stable fictive',avatar:'⭐'}]),'academy-active-v1':'legacy','academy-school02':JSON.stringify(fixture.history),'pad-rumble':'off','academy-dev:academy-game04':JSON.stringify({...fixture,money:95})};
  if(['adult08','adult09','adult10','adult11','adult12','adult13','adult14'].includes(mode))stableKeys[oldTouchKey]=oldTouchValue;
  if(['adult11','adult12','adult13','adult14'].includes(mode))stableKeys['academy-graphics-v1']='stable-fictive';
  if(['adult12','adult13','adult14'].includes(mode))stableKeys[oldPrefix+'academy-graphics-v1']='light';
  let blank=await ctx.newPage();await blank.goto(web.origin);await blank.evaluate(({fixture,stableKeys,oldPrefix})=>{for(const [k,v] of Object.entries(stableKeys))localStorage.setItem(k,v);localStorage.setItem(oldPrefix+'academy-game04',JSON.stringify(fixture));localStorage.setItem(oldPrefix+'academy-profiles-v1',JSON.stringify([{id:'legacy',name:'Ancienne fictive',avatar:'🌿'}]));localStorage.setItem(oldPrefix+'academy-active-v1','legacy')},{fixture,stableKeys,oldPrefix});await blank.close();
  const errors=[];const waitSave=page=>page.locator('#saveStatus').filter({hasText:'Sauvegardé'}).waitFor({timeout:15000});
  const open=async(url)=>{const page=await ctx.newPage();page.on('pageerror',e=>errors.push([url,e.message]));await page.goto(web.origin+url);await waitSave(page);return page};
  const openProfiles=async(page)=>{if(await page.locator('#profiles').isVisible()){await page.locator('#profiles').click();return}if(!await page.locator('#academyHome').isVisible())await page.locator('#gameMenu').click();await page.locator('#homeProfiles').click()};
  const exportFile=async(page)=>{await openProfiles(page);const [d]=await Promise.all([page.waitForEvent('download'),page.locator('#profileExport').click()]);return await fs.readFile(await d.path())};
  const importFile=async(page,bytes)=>{await openProfiles(page);page.once('dialog',d=>d.accept());await Promise.all([page.waitForEvent('framenavigated',{predicate:f=>f===page.mainFrame(),timeout:15000}),page.locator('#profileFile').setInputFiles({name:'partie-fictive.academy.json',mimeType:'application/json',buffer:bytes})]);if(await page.locator('#academyHome').count()&&await page.locator('#academyHome').isVisible())await page.locator('#homePlay').click();await waitSave(page)};
  const checkProgress=s=>{assert.equal(s.money,83);assert.ok(s.owned.includes('jump'));assert.ok(s.rewards.includes('puzzle:forest'));for(const flag of bonusFlags)assert.ok(s.rewards.includes(flag),flag);assert.ok(s.credited.includes('credit-fictif'));assert.equal(s.history['fiche-fictive'].tries,2)};
  const checkStable=async(page)=>assert.deepEqual(await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(stableKeys)),stableKeys);
  const current=async(page,prefix)=>page.evaluate(prefix=>{const id=localStorage.getItem(prefix+'academy-active-v1')||'legacy';return {id,save:JSON.parse(localStorage.getItem(prefix+'academy-game04'+(id==='legacy'?'':'-'+id))) }},prefix);
  let old=await open('/old/?autoplay=1');await checkStable(old);checkProgress((await current(old,oldPrefix)).save);const oldFile=await exportFile(old);checkProgress(JSON.parse(oldFile).save);if(['adult08','adult09','adult10','adult11','adult12','adult13','adult14'].includes(mode)){assert.equal(await old.evaluate(()=>document.querySelector('#duo11').dataset.touchLayout),'dpad');assert.ok(!oldFile.toString('utf8').includes('joystickOpacity'),'les préférences ne voyagent pas avec la progression');}if(['adult12','adult13','adult14'].includes(mode)){assert.equal(await old.locator('#homeGraphics').inputValue(),'light');assert.ok(!oldFile.toString('utf8').includes('academy-graphics-v1'));}await old.close();
  let fresh=await open('/new/?autoplay=1');await checkStable(fresh);assert.equal((await current(fresh,newPrefix)).save.money,10);await openProfiles(fresh);assert.equal(await fresh.locator('#qrSend').isDisabled(),true);assert.equal(await fresh.locator('#qrReceive').isDisabled(),true);await fresh.locator('#profileClose').click();await importFile(fresh,oldFile);const newResult=await current(fresh,newPrefix);assert.notEqual(newResult.id,'legacy');checkProgress(newResult.save);if(['adult08','adult09','adult10','adult11','adult12','adult13','adult14'].includes(mode)){assert.equal(await fresh.evaluate(()=>document.querySelector('#duo11').dataset.touchLayout),'joystick');assert.equal(await fresh.evaluate(()=>document.querySelector('#duo11').style.getPropertyValue('--touch-joystick-opacity')),'0.3');}await checkStable(fresh);assert.equal(await fresh.evaluate(prefix=>JSON.parse(localStorage.getItem(prefix+'academy-game04')).money,newPrefix),10);
  if(['adult12','adult13','adult14'].includes(mode))assert.equal(await fresh.locator('#homeGraphics').inputValue(),'standard');
  if(['adult11','adult12','adult13','adult14'].includes(mode)&&await fresh.locator('#homeGraphics').count()){await fresh.locator('#gameMenu').click();await fresh.locator('#homeGraphics').selectOption('light');await fresh.locator('#homePlay').click();assert.equal(await fresh.evaluate(prefix=>localStorage.getItem(prefix+'academy-graphics-v1'),newPrefix),'light');await checkStable(fresh);if(['adult12','adult13','adult14'].includes(mode)){await fresh.locator('#gameMenu').click();await fresh.locator('#homeGraphics').selectOption('standard');await fresh.locator('#homePlay').click();assert.equal(await fresh.evaluate(prefix=>localStorage.getItem(prefix+'academy-graphics-v1'),newPrefix),'standard');await checkStable(fresh)}}
  const newFile=await exportFile(fresh);checkProgress(JSON.parse(newFile).save);assert.ok(!newFile.toString('utf8').includes('academy-graphics-v1'));await fresh.close();
  let dev=await open('/new/?dev=1');await dev.getByRole('button',{name:'+1000 pièces',exact:true}).click();assert.ok((await current(dev,devPrefix)).save.money>=1000);assert.equal(await dev.evaluate(({newPrefix,id})=>JSON.parse(localStorage.getItem(newPrefix+'academy-game04-'+id)).money,{newPrefix,id:newResult.id}),83);await checkStable(dev);await dev.close();
  old=await open('/old/?autoplay=1');checkProgress(await old.evaluate(prefix=>JSON.parse(localStorage.getItem(prefix+'academy-game04')),oldPrefix));await importFile(old,newFile);const rollback=await current(old,oldPrefix);assert.notEqual(rollback.id,'legacy');checkProgress(rollback.save);checkProgress(await old.evaluate(prefix=>JSON.parse(localStorage.getItem(prefix+'academy-game04')),oldPrefix));await checkStable(old);assert.equal(await old.evaluate(({newPrefix,id})=>JSON.parse(localStorage.getItem(newPrefix+'academy-game04-'+id)).money,{newPrefix,id:newResult.id}),83);assert.deepEqual(errors,[]);await old.close();await ctx.close();
  t.diagnostic('Progression 83 pièces, jump, crédit/récompense et 2 essais conservés ; clés stables et, en mode 08 à 13, préférences anciennes inchangées ; aucune erreur JS. Les copies Git stable et ancienne ne sont pas modifiées ; stable non ouverte pendant les comparaisons.');
 }finally{try{if(browser)await browser.close()}finally{await web.close()}}
});
