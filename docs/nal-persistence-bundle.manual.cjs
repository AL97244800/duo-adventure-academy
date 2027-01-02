// Bundle local check: node tools/build-preview.cjs /tmp/noki-check08g --namespace check-08g
// python3 -m http.server 8093 --bind 127.0.0.1 --directory /tmp/noki-check08g
// PLAYWRIGHT_BROWSERS_PATH=... node docs/nal-persistence-bundle.manual.cjs
const {chromium}=require('playwright');const {expect}=require('@playwright/test');
(async()=>{const browser=await chromium.launch();try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),origin='http://127.0.0.1:8093',prefix='academy-preview:check-08g:play:',external=[],errors=[];
 const sentinels=['academy-game04','academy-preview:foret-adulte-04:play:academy-game04','academy-preview:check-08g:dev:academy-game04','academy-nal-fiction-v1:00000000-0000-4000-8000-000000000001'];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{if(r.request().url().startsWith(origin+'/'))return r.continue();external.push(r.request().url());return r.abort()});await page.addInitScript(keys=>{for(const k of keys)if(localStorage.getItem(k)===null)localStorage.setItem(k,'FAUX')},sentinels);
 await page.clock.setFixedTime(new Date(2026,11,27,12));await page.goto(origin+'/');await page.locator('#homeProfiles').tap();await page.locator('#profileName').fill('Essai fictif');await page.locator('#profileCreate button').tap();await expect(page.locator('#nalParentButton')).toBeVisible();
 const id=await page.evaluate(k=>localStorage.getItem(k),prefix+'academy-active-v1'),key=prefix+'academy-nal-fiction-v1:'+id;
 expect(id).not.toBe('legacy');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
 await page.locator('#nalParentButton').tap();page.once('dialog',d=>d.accept());await page.locator('#nalPersist').tap();
 async function openMission(){await page.locator('#nalDemoClose').tap();await page.locator('#homePlay').tap();await page.locator('#noki').tap();await page.locator('#nalMissionButton').tap()}
 async function answer(){const q=await page.locator('#nalQuestion').innerText();await page.locator(q.includes('renard')?'#nalChoiceAccent':'#nalChoiceA').tap();await expect(page.locator('#nalMissionFeedback')).toContainText('Bien joué');await page.locator('#nalNext').tap();return q}
 async function parent(){await page.locator('#nalDemoClose').tap();await page.locator('#schoolClose').tap();await page.locator('#gameMenu').tap();await page.locator('#nalParentButton').tap()}
 await openMission();const a=await answer(),b=await answer();expect(a).not.toBe(b);await parent();await page.reload();await page.locator('#nalParentButton').tap();await expect(page.locator('#nalEvidence')).toContainText('2 réussite(s) autonome(s)');await page.locator('#nalDemoClose').tap();
 await page.clock.setFixedTime(new Date(2026,11,28,12));await page.reload();await page.locator('#nalParentButton').tap();await openMission();expect([a,b]).not.toContain(await answer());await parent();await expect(page.locator('#nalEvidence')).toContainText('Rappels à échéance observés en démonstration : 1');
 expect(await page.evaluate(({key,sentinels,prefix,id})=>{const game=JSON.parse(localStorage.getItem(prefix+'academy-game04-'+id));return JSON.parse(localStorage.getItem(key)).events.length===3&&game.money===10&&game.owned.length===0&&sentinels.every(k=>localStorage.getItem(k)==='FAUX')&&Object.keys(localStorage).filter(k=>k.includes('academy-nal-fiction-v1:')).length===2},{key,sentinels,prefix,id})).toBe(true);
 page.once('dialog',d=>d.accept());await page.locator('#nalErase').tap();expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();expect(external).toEqual([]);expect(errors).toEqual([]);
 console.log('Bundle NAL tactile : opt-in, rappel simulé inédit, clé préfixée et purge, 4 sentinelles intactes, zéro réseau externe/JS, jeu inchangé.');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
