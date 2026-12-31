const {webkit}=require('playwright');const {expect}=require('@playwright/test');const assert=require('node:assert/strict');
const origin=process.env.ACADEMY_URL||'http://127.0.0.1:8127',ns='conjugaison-defis-01',key='academy-preview:'+ns+':play:academy-game04',old='academy-preview:conjugaison-15-jan-01:play:academy-game04';
(async()=>{const browser=await webkit.launch({executablePath:process.env.ACADEMY_WEBKIT_EXECUTABLE});try{for(const viewport of [{width:390,height:844},{width:844,height:390}]){const context=await browser.newContext({viewport,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});try{
 const page=await context.newPage(),errors=[],outside=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await page.addInitScript(old=>{if(!localStorage.getItem(old))localStorage.setItem(old,'D32 fictif')},old);
 await page.clock.install({time:new Date('2027-01-05T12:00:00Z')});await page.goto(origin+'/?autoplay=1');await page.waitForTimeout(100);
 const frame=await page.locator('#duo11 > canvas').boundingBox();await page.locator('#noki').tap();await expect(page.locator('#schoolPanel')).toBeVisible();await expect(page.locator('#jan15Plan')).toContainText('Révisions courtes');
 const c=await page.evaluate(()=>{const v=document.querySelector('#schoolQuestion .cueVerb strong')?.textContent,t=document.querySelector('#schoolQuestion .cueTense strong')?.textContent,p=document.querySelector('#schoolQuestion .cuePerson strong')?.textContent||'';return AcademySchool.cards.find(c=>{const [a,b,d]=c.prompt.split(' · ');return a===v&&b===t&&(d?.replace(/\s*\(.*\)$/,'')||'')===p})});assert.ok(c);
 await page.locator('#schoolAnswer').scrollIntoViewIfNeeded();const input=await page.locator('#schoolAnswer').boundingBox(),validate=await page.locator('#schoolValidate').boundingBox();
 assert.ok(input.y>=0&&input.y+input.height<=viewport.height+1);assert.ok(validate.y>=0&&validate.y+validate.height<=viewport.height+1);
 await page.locator('#schoolAnswer').fill('incorrect');await page.locator('#schoolValidate').tap();await expect(page.locator('#schoolFeedback')).toContainText('Pas encore');
 await page.locator('#reward34Correction').scrollIntoViewIfNeeded();const correction=await page.locator('#reward34Correction').boundingBox();assert.ok(correction.height>=44);
 await page.locator('#reward34Correction').tap();await expect(page.locator('#schoolFeedback')).toContainText(c.a);
 await page.locator('#schoolAnswer').fill(c.a);await page.locator('#schoolValidate').tap();await expect(page.locator('#schoolFeedback')).toContainText('+2 points');await expect(page.locator('#schoolFeedback')).toContainText('+1 pièce');
 const save=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(save.jan15State.events.length,2);assert.equal(save.jan15State.events[1].outcome,'assisted');assert.equal(save.history[c.id].reward34.coins,1);
 await page.locator('#schoolClose').tap();const after=await page.locator('#duo11 > canvas').boundingBox();assert.deepEqual(after,frame);
 await page.locator('#gameMenu').tap();await page.locator('#jan15ParentButton').tap();await expect(page.locator('#jan15BilanContent')).toContainText('1 aidées');await expect(page.locator('#jan15BilanContent')).toContainText('2 points d’effort et 1 pièces créditées');await page.locator('#schoolClose').tap();
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),old),'D32 fictif');assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);console.log('PASS mobile WebKit WPE Linux simulé',viewport,{input,validate,correction,canvasStable:true})
 }finally{await context.close()}}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
