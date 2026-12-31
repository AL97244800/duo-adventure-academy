// Test uniquement sur profils synthétiques dans un contexte Chromium neuf.
// Servir deux bundles sous la même origine: /s1/ (namespace metro31-slice1)
// et /s2/ (namespace metro31-s2-slice2). Le transfert programmatique entre
// clés TESTE le repli de compatibilité; aucun import réel n'est disponible.
const {chromium}=require('playwright');const {expect}=require('@playwright/test');const assert=require('node:assert/strict');
const origin=process.env.ACADEMY_URL||'http://127.0.0.1:8125',oldKey='academy-preview:metro31-slice1:play:academy-game04',key='academy-preview:metro31-s2-slice2:play:academy-game04';
const durable=s=>Object.fromEntries(['money','ore','art','forged','owned','weapon','climb','credited','history'].map(k=>[k,s[k]]));
(async()=>{const browser=await chromium.launch();try{
 const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[],outside=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await page.goto(origin+'/s1/?autoplay=1');await page.locator('#duo11 > canvas').focus();
 await page.locator('#journal').click();await page.locator('#questAction').click();let count=0;
 for(;count<22;count++){const card=await page.evaluate(()=>{const v=document.querySelector('#schoolQuestion .cueVerb strong')?.textContent,t=document.querySelector('#schoolQuestion .cueTense strong')?.textContent,p=document.querySelector('#schoolQuestion .cuePerson strong')?.textContent;return AcademySchool.cards.find(c=>{const [a,b,d]=c.prompt.split(' · ');return a===v&&b===t&&d?.replace(/\s*\(.*\)$/,'')===p})});assert.ok(card);await page.locator('#schoolAnswer').fill(card.a);await page.locator('#schoolValidate').click();if((await page.locator('#masteryStatus').innerText()).includes('Objectif d’entraînement atteint'))break;await page.locator('#schoolValidate').click()}
 await page.locator('#schoolClose').click();await page.locator('#journal').click();await page.locator('#questAction').click();await page.locator('[data-buy="jump"]').click();await page.locator('#leave').click();await page.locator('#duo11 > canvas').focus();await page.keyboard.down('d');await page.waitForTimeout(600);await page.keyboard.up('d');await page.waitForTimeout(200);
 const old=await page.evaluate(k=>{dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(k))},oldKey);assert.equal(old.world.revision,31);assert.ok(old.owned.includes('jump'));assert.ok(old.world.hero.x>30);
 // Synthetic cross-revision save deliberately copied to a fresh namespace;
 // the original key is only observed and never rewritten by S2.
 await page.evaluate(({source,dest})=>{localStorage.setItem(dest,JSON.stringify(source));localStorage.setItem('academy-game04','SENTINEL')},{source:old,dest:key});
 await page.goto(origin+'/s2/?autoplay=1');await page.waitForTimeout(300);
 async function state(){return page.evaluate(k=>{dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(k))},key)}
 const migrated=await state();assert.equal(migrated.world.revision,32);assert.equal(migrated.world.graphRev,32);assert.equal(migrated.world.hero.x+13,38);assert.equal(migrated.world.hero.y+32,780);assert.deepEqual(durable(migrated),durable(old));for(const r of old.rewards)assert.ok(migrated.rewards.includes(r));assert.equal(migrated.rewards.filter(r=>r.startsWith('metro32:cell:')).length,1);assert.ok(!migrated.rewards.includes('metro31:gate:h-r:open'));
 const untouched=await page.evaluate(k=>localStorage.getItem(k),oldKey);
 // Invalid S2 snapshots: mismatching graph revision, next mode, overlapping
 // gate, tampered terrain identity. The durable ledger survives each repli.
 for(const [label,change] of [
  ['graphRev',w=>{w.graphRev=31}],
  ['next',w=>{w.mode='next';w.wait=0}],
  ['overlap',w=>{w.hero.x=650;w.hero.y=435;w.roomId='R'}],
  ['terrain ID',w=>{w.platforms.find(t=>t.metroId==='h-shutter').metroId='forged'}]
 ]){
  // Let current page finish its own save before controlled synthetic edit.
  await page.goto(origin+'/s2/?autoplay=1');await page.waitForTimeout(250);const raw=await state();change(raw.world);
  await page.goto('about:blank'); // prevents game pagehide from overwriting test fixture.
  await page.goto(origin+'/s2/?autoplay=1'); // load once on proper origin for explicit storage edit after page suspension below.
  // Edit via new same-origin document, not active game, to avoid autosave races.
  await page.goto(origin+'/blank.html');await page.evaluate(({k,raw})=>localStorage.setItem(k,JSON.stringify(raw)),{k:key,raw});await page.goto(origin+'/s2/?autoplay=1');await page.waitForTimeout(250);
  const rest=await state();assert.equal(rest.world.revision,32);assert.equal(rest.world.hero.x+13,38);assert.equal(rest.world.hero.y+32,780);assert.equal(rest.world.mode,'play');assert.deepEqual(durable(rest),durable(old));assert.equal(rest.level,0);assert.ok(!rest.rewards.includes('metro31:gate:h-r:open'));console.log('Repli conservateur',label,'OK')
 }
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),oldKey),untouched);assert.equal(await page.evaluate(()=>localStorage.getItem('academy-game04')),'SENTINEL');
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);console.log('PASS : état 31→32 fictif : pièces/pouvoir/école préservés, refuge sûr, 4 snapshots invalides, S1 et stable intacts, aucun JS/réseau externe')
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
