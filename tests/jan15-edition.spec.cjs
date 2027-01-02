const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-15-jan-ci';
const key='academy-preview:'+ns+':play:academy-game04';
const sentinels=['academy-game04','academy-school02','academy-preview:foret-adulte-14:play:academy-game04','academy-preview:'+ns+':dev:academy-game04'];
let html;
test.beforeAll(()=>{html=renderPreview({namespace:ns})});
async function open(page,{day='2026-12-31',save=null}={}){
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().endsWith('/jan15-ci.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.request().url().startsWith('http://127.0.0.1:8080/')?r.continue():(external.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,sentinels,save})=>{for(const k of sentinels)if(!localStorage.getItem(k))localStorage.setItem(k,'FAUX');if(save&&!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save))},{key,sentinels,save});
 await page.clock.install({time:new Date(day+'T12:00:00Z')});
 await page.goto('/jan15-ci.html');await expect(page.locator('#homePlay')).toBeVisible();await page.locator('#homePlay').click();await page.locator('#noki').click();
 return {errors,external};
}
const read=page=>page.evaluate(key=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(key))},key);
const card=page=>page.evaluate(()=>{let v=document.querySelector('.cueVerb strong')?.textContent,t=document.querySelector('.cueTense strong')?.textContent,person=document.querySelector('.cuePerson strong')?.textContent;const c=AcademySchool.cards.find(c=>{let [a,b,d]=c.prompt.split(' · ');return a===v&&b===t&&(d?.replace(/\s*\(.*\)$/,'')||undefined)===(person||undefined)});if(!c)throw Error('Question inconnue');return c});
const answer=async(page,v)=>{await page.locator('#schoolAnswer').fill(v);await page.locator('#schoolValidate').click()};
const next=page=>page.locator('#schoolValidate').click();
const assertIsolation=async(page,proof)=>{expect(await page.evaluate(keys=>keys.every(k=>localStorage.getItem(k)==='FAUX'),sentinels)).toBe(true);expect(proof.errors).toEqual([]);expect(proof.external).toEqual([])};
test('édition conjugaison : aide/erreur, Plume obtenue chez Merlin, reprise et isolement',async({page})=>{
 test.setTimeout(80000);
 const proof=await open(page);
 let first=await card(page);await page.locator('#plumeLessonButton').click();await answer(page,first.a);
 await expect(page.locator('#schoolFeedback')).toContainText('Réussite avec aide');await expect(page.locator('#plumeDiversity')).toContainText('0/8');
 await next(page);
 let wrong=await card(page);await answer(page,'réponse volontairement fausse');await expect(page.locator('#schoolFeedback')).toContainText('Correction');
 await answer(page,wrong.a);await next(page);
 for(let i=0;i<16&&!await page.locator('#plumeGoMerchant').isVisible();i++){
  const c=await card(page);expect(['cueillir','tenir','voir','recevoir']).toContain(c.verb);await answer(page,c.a);
  if(!await page.locator('#plumeGoMerchant').isVisible())await next(page);
 }
 await expect(page.locator('#plumeGoMerchant')).toBeVisible();
 let progress=await read(page);expect(progress.owned).toEqual([]);
 const autonomous=progress.jan15State.events.filter(e=>e.outcome==='autonomous');
 expect(new Set(autonomous.map(e=>e.cardId)).size).toBeGreaterThanOrEqual(8);
 expect(new Set(autonomous.map(e=>e.cardId.split('|')[0])).size).toBe(4);
 expect(progress.jan15State.events.filter(e=>e.outcome==='assisted')).toHaveLength(2);
 expect(progress.jan15State.events.some(e=>e.outcome==='error')).toBe(true);
 expect(JSON.stringify(progress.jan15State)).not.toContain('réponse volontairement');
 await page.locator('#plumeGoMerchant').click();await expect(page.locator('[data-buy=jump]')).toBeEnabled();await page.locator('[data-buy=jump]').click();
 expect((await read(page)).owned).toContain('jump');
 await page.locator('#jan15Merchant').click();await expect(page.locator('#jan15All')).toBeVisible();await page.locator('#jan15All').check();
 const continued=await card(page);await answer(page,continued.a);const before=await read(page);
 await page.reload();await page.locator('#homePlay').click();await page.locator('#noki').click();await expect(page.locator('#plumeStoryText')).toContainText('acquise');expect((await read(page)).owned).toContain('jump');expect((await read(page)).jan15State.events).toEqual(before.jan15State.events);
 await page.locator('#schoolClose').click();if(await page.locator('#leave').isVisible())await page.locator('#leave').click();
 await page.locator('#gameMenu').click();await page.locator('#homeProfiles').click();
 for(const selector of ['#profileImport','#profileExport','#qrSend','#qrReceive'])await expect(page.locator(selector)).toBeDisabled();
 await assertIsolation(page,proof);
});
test('édition conjugaison : ancien pouvoir fictif préservé et entraînement libre après échéance',async({page})=>{
 const save={schema:2,world:null,level:0,money:83,ore:{Fer:4},art:{},forged:['iron'],owned:['jump'],weapon:'iron',climb:false,credited:['0:5'],rewards:['puzzle:forest'],history:{fictif:{ok:true,tries:2,independent:true}}};
 const proof=await open(page,{day:'2027-01-16',save});await expect(page.locator('#plumeStoryText')).toContainText('acquise');
 const c=await card(page);await answer(page,c.a);const state=await read(page);
 expect(state.owned).toEqual(['jump']);expect(state.history.fictif).toEqual(save.history.fictif);expect(state.credited).toEqual(save.credited);expect(state.jan15State.events).toHaveLength(1);
 await assertIsolation(page,proof);
});
