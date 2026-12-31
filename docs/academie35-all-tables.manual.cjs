const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {chromium}=require('playwright');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-01',prefix='academy-preview:'+ns+':play:',key=prefix+'academy-game04';
const html=renderPreview({namespace:ns});
const hash=crypto.createHash('sha256').update(html).digest('hex');
const verbs=['cueillir','tenir','voir','recevoir'];
const tenses=['indicatif présent','imparfait','futur simple','conditionnel présent','passé simple','passé composé','plus-que-parfait','infinitif présent','infinitif passé','participe présent','participe passé','impératif présent'];
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  page.setDefaultTimeout(12000);
  const errors=[],network=[],origin='https://d35qa.local';
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().url().startsWith(origin)?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):(network.push(r.request().url()),r.abort()));
  await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});
  await page.goto(origin+'/');await page.locator('#homePlay').click();await page.locator('#noki').click();
  const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const initial=await read();
  await page.locator('[data-study35=discover]').click();
  let total=0;
  for(const verb of verbs)for(const tense of tenses){
   await page.locator('#study35Verb').selectOption(verb);
   await page.locator('#study35Tense').selectOption(tense);
   await page.locator('#study35OpenTable').click();
   const got=await page.locator('#study35Table .study35Answer').evaluateAll(nodes=>nodes.map(n=>n.textContent));
   const expected=await page.evaluate(([v,t])=>AcademySchool.cards.filter(c=>c.id.startsWith(v+'|'+t+'|')).map(c=>c.a),[verb,tense]);
   assert.deepEqual(got,expected,verb+' '+tense); total+=got.length;
  }
  assert.equal(total,196);const learned=await read();
  assert.equal(learned.money,initial.money);assert.deepEqual(learned.history,initial.history);assert.equal(learned.jan15State.events.length,0);
  assert.equal(Object.keys(learned.study35State.cards).length,196);
  await page.clock.fastForward(5*60e3+1000);
  await page.locator('[data-study35=practice]').click();
  assert.equal(await page.locator('#study35Table').count(),0);
  const ids=new Set(),vb=new Set(),ts=new Set();
  for(let i=0;i<16&&!await page.locator('#plumeGoMerchant').isVisible();i++){
   const card=await page.evaluate(()=>AcademySchool.cards.find(c=>c.id===document.querySelector('#schoolQuestion').dataset.cardId));
   assert.ok(card,'card missing');ids.add(card.id);vb.add(card.verb);ts.add(card.id.split('|')[1]);
   await page.locator('#schoolAnswer').fill(card.a);await page.locator('#schoolValidate').click();
   const saved=await read();assert.equal(saved.jan15State.events.at(-1).outcome,'autonomous');
   if(!await page.locator('#plumeGoMerchant').isVisible())await page.locator('#schoolValidate').click();
  }
  assert.ok(await page.locator('#plumeGoMerchant').isVisible(),'Plume blocked');
  assert.equal(vb.size,4);assert.ok(ts.size>=3);assert.ok(ids.size>=8);
  const ready=await read();
  await page.locator('#plumeGoMerchant').click();await page.locator('[data-buy=jump]').click();const complete=await read();
  assert.ok(complete.owned.includes('jump'));assert.equal(complete.money,ready.money-20);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log(JSON.stringify({hash,forms:total,tables:48,initialMoney:initial.money,learnedMoney:learned.money,autonomous:ready.jan15State.events.length,distinctVerbs:vb.size,distinctTenses:ts.size,moneyBeforePlume:ready.money,moneyAfterPlume:complete.money,owned:complete.owned,zeroJS:errors.length===0,zeroNetwork:network.length===0}));
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
