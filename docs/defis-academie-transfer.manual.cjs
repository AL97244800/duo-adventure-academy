const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{storageCode}=require('../tools/build-preview.cjs');
const oldFile=process.env.ACADEMY_D33_EXACT;
if(!oldFile)throw Error('Indiquer ACADEMY_D33_EXACT avec le HTML D33 publié.');
const oldHtml=fs.readFileSync(oldFile),oldHash=crypto.createHash('sha256').update(oldHtml).digest('hex');
assert.equal(oldHash,'74b587bf148d4a734dfcada29af9e3facf00222f3c0966ec575e7deb2ab938d4');
const load=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let newHtml='<!doctype html><meta charset="utf-8"><button id=list>Rechercher</button><select id=source hidden></select><button id=copy hidden>Copier la sélection</button><p id=result></p>';
for(const file of ['modules/saves/profiles.js','modules/saves/storage.js','modules/saves/jan-transfer.js','modules/lumea/school.js','modules/lumea/adaptive/jan15.js'])newHtml+='<script>'+load(file)+'</script>';
newHtml+='<script>(()=>{const devMode=false;'+storageCode('conjugaison-defis-academie-01')+`
const profiles=AcademyProfiles,saves=AcademySaves,jan33=AcademyJan15.buildPermanent(AcademySchool);
let i=profiles.readIndex(localStorage),listed;
const defaultProfile={id:'legacy',name:'Aventure neuve',avatar:'⚔️'};
i.raw=profiles.writeIndex(localStorage,i.raw,[defaultProfile]);localStorage.setItem(profiles.activeKey,'legacy');
document.querySelector('#list').onclick=()=>{try{listed=AcademyJanTransfer.list(readD33Source,profiles,33);const sel=document.querySelector('#source');sel.replaceChildren(...listed.profiles.map(p=>new Option(p.name,p.id)));sel.hidden=false;document.querySelector('#copy').hidden=false}catch(e){document.querySelector('#result').textContent=e.message}};
document.querySelector('#copy').onclick=()=>{try{const r=AcademyJanTransfer.copy({sourceVersion:33,source:readD33Source,target:localStorage,sourceId:document.querySelector('#source').value,sourceIndexRaw:listed.indexRaw,targetIndexRaw:i.raw,profiles,saves,jan33});document.querySelector('#result').textContent='Copie '+r.id}catch(e){document.querySelector('#result').textContent=e.message}};
})()</script>`;
(async()=>{
 const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width:1366,height:768}});
 try{
  const origin='http://127.0.0.1:8098',errors=[],external=[];
  await context.route('**/*',r=>r.request().url()===origin+'/old/'?r.fulfill({contentType:'text/html; charset=utf-8',body:oldHtml}):r.request().url()===origin+'/new/'?r.fulfill({contentType:'text/html; charset=utf-8',body:newHtml}):(external.push(r.request().url()),r.abort()));
  let page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.clock.install({time:new Date('2027-01-02T12:00:00Z')});
  await page.goto(origin+'/old/');
  const click=async selector=>page.locator(selector).click({timeout:15000});
  const sourcePrefix='academy-preview:conjugaison-defis-01:play:',targetPrefix='academy-preview:conjugaison-defis-academie-01:play:',d32Prefix='academy-preview:conjugaison-15-jan-01:play:';
  await click('#homeProfiles');await page.locator('#profileName').fill('Voyageur fictif');await page.locator('#profileAvatar').selectOption('🌿');
  await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),click('#profileCreate button[type=submit]')]);
  await page.locator('#homePlay').waitFor({state:'visible'});
  const profile=await page.evaluate(prefix=>JSON.parse(localStorage.getItem(prefix+'academy-profiles-v1')).find(p=>p.name==='Voyageur fictif'),sourcePrefix);assert.ok(profile.id!=='legacy');
  await click('#homePlay');await click('#noki');
  const card=()=>page.evaluate(()=>{let v=document.querySelector('.cueVerb strong')?.textContent,t=document.querySelector('.cueTense strong')?.textContent,person=document.querySelector('.cuePerson strong')?.textContent;const c=AcademySchool.cards.find(c=>{let [a,b,d]=c.prompt.split(' · ');return a===v&&b===t&&(d?.replace(/\s*\(.*\)$/,'')||undefined)===(person||undefined)});if(!c)throw Error('Question inconnue');return c});
  const answer=async(v)=>{await page.locator('#schoolAnswer').fill(v);await click('#schoolValidate')};
  const first=await card();await answer('erreur fictive');await answer(first.a);assert.match(await page.locator('#schoolFeedback').innerText(),/deuxième essai.*6 points.*2 pièces/);await click('#schoolValidate');
  for(let i=0;i<16&&!await page.locator('#plumeGoMerchant').isVisible();i++){
    const c=await card();await answer(c.a);if(!await page.locator('#plumeGoMerchant').isVisible())await click('#schoolValidate');
  }
  assert.ok(await page.locator('#plumeGoMerchant').isVisible());await click('#plumeGoMerchant');await click('[data-buy=jump]');
  await click('#jan15Merchant');await answer((await card()).a);
  await click('#schoolClose');await click('#leave');await click('#gameMenu');await click('#nalParentButton');await click('#janParentDirect');await page.locator('#janProgramDetails[open]').waitFor({state:'visible'});
  await click('#janProgramDetails details:nth-of-type(1) summary');await click('#janProgramDetails details:nth-of-type(2) summary');
  while(await page.locator('#janProgramVerbs input:checked').count())await page.locator('#janProgramVerbs input:checked').first().uncheck();
  await page.locator('#janProgramVerbs input[value="être"]').check();
  while(await page.locator('#janProgramTenses input:checked').count())await page.locator('#janProgramTenses input:checked').first().uncheck();
  await page.locator('#janProgramTenses input[value="indicatif présent"]').check();
  await click('#janProgramNoDeadline');await click('#janProgramSave');await click('#janStartPractice');const custom=await card();assert.equal(custom.verb,'être');await answer(custom.a);
  await page.evaluate(prefix=>localStorage.setItem(prefix+'academy-game04','SENTINELLE D32 FICTIVE'),d32Prefix);
  await page.close();
  const state0=(await context.storageState()).origins[0].localStorage.filter(x=>x.name.startsWith(sourcePrefix)||x.name.startsWith(d32Prefix));const sourceKey=sourcePrefix+'academy-game04-'+profile.id;
  const source=JSON.parse(state0.find(x=>x.name===sourceKey).value);
  assert.ok(source.owned.includes('jump'));assert.ok(source.jan15State.events.some(e=>e.outcome==='error'));assert.equal(source.history[first.id].reward34.points,6);
  assert.deepEqual(source.jan15State.program,{verbs:['être'],tenses:['indicatif présent'],deadline:null,objective:'balanced'});
  page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(prefixes=>{window.sourceReads=[];window.sourceWrites=[];for(const name of ['getItem','setItem','removeItem']){const original=Storage.prototype[name];Storage.prototype[name]=function(key,...v){if(typeof key==='string'&&prefixes.some(p=>key.startsWith(p)))(name==='getItem'?window.sourceReads:window.sourceWrites).push(key);return original.call(this,key,...v)}}},[sourcePrefix,d32Prefix]);
  await page.goto(origin+'/new/');assert.deepEqual(await page.evaluate(()=>window.sourceReads),[]);assert.deepEqual(await page.evaluate(()=>window.sourceWrites),[]);
  await click('#list');assert.ok((await page.evaluate(()=>window.sourceReads)).every(k=>k===sourcePrefix+'academy-profiles-v1'));
  await page.locator('#source').selectOption(profile.id);await click('#copy');
  const result=await page.locator('#result').innerText();assert.match(result,/^Copie [a-f0-9-]+$/);
  let id=result.slice(6),dest=await page.evaluate(({targetPrefix,id})=>JSON.parse(localStorage.getItem(targetPrefix+'academy-game04-'+id)),{targetPrefix,id});
  assert.deepEqual(dest,source);assert.deepEqual(await page.evaluate(()=>window.sourceWrites),[]);
  let reads=await page.evaluate(()=>window.sourceReads);assert.ok(reads.every(k=>k.startsWith(sourcePrefix)));assert.ok(reads.every(k=>[sourcePrefix+'academy-profiles-v1',sourcePrefix+'academy-active-v1',sourceKey,sourceKey+'-backup'].includes(k)));
  const state1=(await context.storageState()).origins[0].localStorage.filter(x=>x.name.startsWith(sourcePrefix)||x.name.startsWith(d32Prefix));assert.deepEqual(state1.sort((a,b)=>a.name.localeCompare(b.name)),state0.sort((a,b)=>a.name.localeCompare(b.name)));
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({coins:source.money,owned:source.owned,events:source.jan15State.events.length,history:Object.keys(source.history).length,reward34:source.history[first.id].reward34,program:source.jan15State.program,sourceKeys:state0.length,sourceReads:reads.length,sourceWrites:0,sourceBytesSame:true,allCopyFieldsSame:true,errors,external}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
