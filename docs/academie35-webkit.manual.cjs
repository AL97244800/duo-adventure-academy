const {webkit}=require('playwright');const {expect}=require('@playwright/test');const assert=require('node:assert/strict');
const origin=process.env.ACADEMY_URL||'http://127.0.0.1:8127',ns='conjugaison-defis-academie-01',key='academy-preview:'+ns+':play:academy-game04',old='academy-preview:conjugaison-defis-01:play:academy-game04';
(async()=>{const browser=await webkit.launch({executablePath:process.env.ACADEMY_WEBKIT_EXECUTABLE});try{for(const viewport of [{width:390,height:844},{width:844,height:390}]){const context=await browser.newContext({viewport,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});try{
 const page=await context.newPage(),errors=[],outside=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await page.addInitScript(old=>{if(!localStorage.getItem(old))localStorage.setItem(old,'D33 fictif')},old);
 await page.clock.install({time:new Date('2027-01-05T12:00:00Z')});await page.goto(origin+'/?autoplay=1');await page.waitForTimeout(100);
 const frame=await page.locator('#duo11 > canvas').boundingBox();await page.locator('#noki').tap();await expect(page.locator('#study35Activities')).toBeVisible();
 const initialMoney=Number(await page.locator('#schoolBalance').textContent());assert.equal(initialMoney,10);
 await page.locator('[data-study35=discover]').tap();await page.locator('#study35Verb').selectOption('tenir');await page.locator('#study35Tense').selectOption('passé simple');await page.locator('#study35OpenTable').tap();await expect(page.locator('#study35Table tbody tr')).toHaveCount(6);
 const table=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(table.money,initialMoney);assert.equal(table.jan15State.events.length,0);
 await page.locator('[data-card-id="tenir|passé simple|0"]').tap();await expect(page.locator('#study35Flash')).toContainText('je tins');await page.locator('#study35Mask').tap();await expect(page.locator('#study35Flash')).toHaveCount(0);
 await page.locator('#schoolAnswer').scrollIntoViewIfNeeded();const input=await page.locator('#schoolAnswer').boundingBox(),validate=await page.locator('#schoolValidate').boundingBox();assert.ok(input.height>=44&&validate.height>=44);
 await page.locator('#schoolAnswer').fill('je tins');await page.locator('#schoolValidate').tap();await expect(page.locator('#schoolFeedback')).toContainText('+2 points');await expect(page.locator('#schoolFeedback')).toContainText('+1 pièce');
 const save=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(save.money,initialMoney+1);assert.equal(save.jan15State.events.at(-1).mode,'memorize');assert.equal(save.jan15State.events.at(-1).outcome,'assisted');assert.equal(save.study35State.cards['tenir|passé simple|0'].memoryCorrect,1);
 await page.locator('#schoolClose').tap();assert.deepEqual(await page.locator('#duo11 > canvas').boundingBox(),frame);
 await page.locator('#gameMenu').tap();await page.locator('#jan15ParentButton').tap();await expect(page.locator('#jan15BilanContent')).toContainText('Découvertes');await expect(page.locator('#jan15BilanContent')).toContainText('Réussies avec aide');await page.locator('#schoolClose').tap();
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),old),'D33 fictif');assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);console.log('PASS D35 mobile WPE Linux simulé',viewport,{input,validate,canvasStable:true})
 }finally{await context.close()}}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
