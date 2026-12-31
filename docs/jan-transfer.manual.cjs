const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{storageCode}=require('../tools/build-preview.cjs');
const oldFile=process.env.ACADEMY_D32_EXACT;
if(!oldFile)throw Error('Indiquer ACADEMY_D32_EXACT avec le HTML D32 publié.');
const oldHtml=fs.readFileSync(oldFile),oldHash=crypto.createHash('sha256').update(oldHtml).digest('hex');
assert.equal(oldHash,'73c51a982f434019d69ebcf86519758ae50e308c55ab3727b1000a148535480a');
const load=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let newHtml='<!doctype html><meta charset="utf-8"><button id=list>Rechercher</button><button id=copy hidden>Copier la sélection</button><p id=result></p>';
for(const file of ['modules/saves/profiles.js','modules/saves/storage.js','modules/saves/jan-transfer.js','modules/lumea/school.js','modules/lumea/adaptive/jan15.js'])newHtml+='<script>'+load(file)+'</script>';
newHtml+='<script>(()=>{const devMode=false;'+storageCode('conjugaison-defis-01')+`
const profiles=AcademyProfiles,saves=AcademySaves,jan32=AcademyJan15.build(AcademySchool);
let i=profiles.readIndex(localStorage),listed;
const defaultProfile={id:'legacy',name:'Aventure neuve',avatar:'⚔️'};
i.raw=profiles.writeIndex(localStorage,i.raw,[defaultProfile]);localStorage.setItem(profiles.activeKey,'legacy');
document.querySelector('#list').onclick=()=>{try{listed=AcademyJanTransfer.list(readD32Source,profiles);document.querySelector('#result').textContent=listed.profiles.map(p=>p.name).join(' · ');document.querySelector('#copy').hidden=false}catch(e){document.querySelector('#result').textContent=e.message}};
document.querySelector('#copy').onclick=()=>{try{const r=AcademyJanTransfer.copy({source:readD32Source,target:localStorage,sourceId:'legacy',sourceIndexRaw:listed.indexRaw,targetIndexRaw:i.raw,profiles,saves,jan32});document.querySelector('#result').textContent='Copie '+r.id}catch(e){document.querySelector('#result').textContent=e.message}};
})()</script>`;
(async()=>{
 const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width:1366,height:768}});
 try{
  const origin='http://127.0.0.1:8098',errors=[],external=[];
  await context.route('**/*',r=>r.request().url()===origin+'/old/'?r.fulfill({contentType:'text/html; charset=utf-8',body:oldHtml}):r.request().url()===origin+'/new/'?r.fulfill({contentType:'text/html; charset=utf-8',body:newHtml}):(external.push(r.request().url()),r.abort()));
  let page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.clock.install({time:new Date('2027-01-02T12:00:00Z')});
  await page.goto(origin+'/old/');await page.locator('#homePlay').click();await page.locator('#noki').click();
  const card=()=>page.evaluate(()=>{let v=document.querySelector('.cueVerb strong')?.textContent,t=document.querySelector('.cueTense strong')?.textContent,person=document.querySelector('.cuePerson strong')?.textContent;const c=AcademySchool.cards.find(c=>{let [a,b,d]=c.prompt.split(' · ');return a===v&&b===t&&(d?.replace(/\s*\(.*\)$/,'')||undefined)===(person||undefined)});if(!c)throw Error('Question inconnue');return c});
  const answer=async(v)=>{await page.locator('#schoolAnswer').fill(v);await page.locator('#schoolValidate').click()};
  const first=await card();await answer('erreur fictive');await answer(first.a);await page.locator('#schoolValidate').click();
  for(let i=0;i<16&&!await page.locator('#plumeGoMerchant').isVisible();i++){
    const c=await card();await answer(c.a);if(!await page.locator('#plumeGoMerchant').isVisible())await page.locator('#schoolValidate').click();
  }
  assert.ok(await page.locator('#plumeGoMerchant').isVisible());await page.locator('#plumeGoMerchant').click();await page.locator('[data-buy=jump]').click();
  await page.locator('#jan15Merchant').click();await answer((await card()).a);
  await page.close();
  const sourcePrefix='academy-preview:conjugaison-15-jan-01:play:',targetPrefix='academy-preview:conjugaison-defis-01:play:';
  const state0=(await context.storageState()).origins[0].localStorage.filter(x=>x.name.startsWith(sourcePrefix));const source=JSON.parse(state0.find(x=>x.name===sourcePrefix+'academy-game04').value);
  assert.ok(source.owned.includes('jump'));assert.ok(source.jan15State.events.some(e=>e.outcome==='error'));
  page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(prefix=>{window.sourceReads=[];window.sourceWrites=[];for(const name of ['getItem','setItem','removeItem']){const original=Storage.prototype[name];Storage.prototype[name]=function(key,...v){if(typeof key==='string'&&key.startsWith(prefix))(name==='getItem'?window.sourceReads:window.sourceWrites).push(key);return original.call(this,key,...v)}}},sourcePrefix);
  await page.goto(origin+'/new/');assert.deepEqual(await page.evaluate(()=>window.sourceReads),[]);assert.deepEqual(await page.evaluate(()=>window.sourceWrites),[]);
  await page.locator('#list').click();assert.match(await page.locator('#result').innerText(),/Mon aventure/);
  assert.ok((await page.evaluate(()=>window.sourceReads)).every(k=>k===sourcePrefix+'academy-profiles-v1'));
  await page.locator('#copy').click();let result=await page.locator('#result').innerText();assert.match(result,/^Copie [a-f0-9-]+$/);
  let id=result.slice(6),dest=await page.evaluate(({targetPrefix,id})=>JSON.parse(localStorage.getItem(targetPrefix+'academy-game04-'+id)),{targetPrefix,id});
  assert.deepEqual(dest,source);assert.deepEqual(await page.evaluate(()=>window.sourceWrites),[]);
  const state1=(await context.storageState()).origins[0].localStorage.filter(x=>x.name.startsWith(sourcePrefix));assert.deepEqual(state1,state0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({coins:source.money,owned:source.owned,events:source.jan15State.events.length,history:Object.keys(source.history).length,sourceKeys:state0.length,sourceReads:await page.evaluate(()=>window.sourceReads.length),sourceWrites:0,sourceBytesSame:true,allCopyFieldsSame:true,errors,external}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
