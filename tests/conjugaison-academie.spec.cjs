const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-01',key='academy-preview:'+ns+':play:academy-game04',sentinels=['academy-game04','academy-school02','academy-preview:conjugaison-defis-01:play:academy-game04','academy-preview:conjugaison-15-jan-01:play:academy-game04'];
let html;test.beforeAll(()=>{html=renderPreview({namespace:ns})});
async function open(page){
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().endsWith('/study35.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.request().url().startsWith('http://127.0.0.1:8080/')?r.continue():(external.push(r.request().url()),r.abort()));
 await page.addInitScript(keys=>{for(const k of keys)if(!localStorage.getItem(k))localStorage.setItem(k,'FAUX')},sentinels);
 await page.clock.install({time:new Date('2027-01-02T12:00:00Z')});await page.goto('/study35.html');await page.locator('#homePlay').click();await page.locator('#noki').click();await expect(page.locator('#study35Activities')).toBeVisible();return {errors,external};
}
const read=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
const nav=(page,mode)=>page.locator('#study35Activities [data-study35='+mode+']').click();
const answer=async(page,v)=>{await page.locator('#schoolAnswer').fill(v);await page.locator('#schoolValidate').click()};
const target='tenir|passé simple|0';
async function choose(page,mode){
 await nav(page,mode);await page.locator('#study35Verb').selectOption('tenir');await page.locator('#study35Tense').selectOption('passé simple');
}
async function advanceStudy(page){
 const state=await read(page),last=Math.max(...Object.values(state.study35State.cards).map(r=>Math.max(r.observedAt,r.lastMemoryAt??r.observedAt)));
 await page.clock.setSystemTime(new Date(last+5*60e3+1000));expect(await page.evaluate(t=>Date.now()-t,last)).toBeGreaterThanOrEqual(300000);
}
test('D35 : je tins, tableau sans gain, observer-masquer-restituer, cinq minutes, gain plafonné, rechargement',async({page})=>{
 const proof=await open(page),before=await read(page);
 await choose(page,'discover');await page.locator('#study35OpenTable').click();await expect(page.locator('#study35Table')).toContainText('je tins');await expect(page.locator('#study35Table tbody tr')).toHaveCount(6);
 let state=await read(page);expect(state.money).toBe(before.money);expect(state.jan15State.events).toEqual([]);expect(state.study35State.cards[target].memoryAttempts).toBe(0);
 await page.locator('#study35Table [data-card-id="'+target+'"]').click();await expect(page.locator('#study35Flash')).toContainText('je tins');await page.locator('#study35Mask').click();await expect(page.locator('#study35Flash')).toHaveCount(0);await expect(page.locator('#schoolAnswer')).toBeEnabled();await answer(page,'je tins');
 await expect(page.locator('#schoolFeedback')).toContainText('+2 points');state=await read(page);expect(state.money-before.money).toBe(1);expect(state.jan15State.events.at(-1).outcome).toBe('assisted');expect(state.study35State.cards[target].memoryCorrect).toBe(1);expect(state.history[target].independent).not.toBe(true);
 await page.reload();await page.locator('#homePlay').click();await page.locator('#noki').click();await nav(page,'review');await expect(page.locator('#study35ReviewStart')).toBeDisabled();await advanceStudy(page);await nav(page,'review');await expect(page.locator('#study35ReviewStart')).toBeEnabled();
 // The first selected due form can vary across the six table rows; verify score
 // on an actual due card and persistence, not a forced card fixture.
 await page.locator('#study35ReviewStart').click();const c=await page.evaluate(()=>{return AcademySchool.cards.find(x=>x.id===document.querySelector('#schoolQuestion').dataset.cardId)});await answer(page,c.a);expect((await read(page)).jan15State.events.at(-1).outcome).toBe('autonomous');
 expect((await read(page)).money).toBeLessThanOrEqual(before.money+4);
 await page.locator('#schoolClose').click();await page.locator('#inventory').click();await page.locator('#grimoireTabs [data-grimoire-tab=school]').click();await page.locator('#grimoireStudy35').click();await expect(page.locator('#study35Content')).toContainText('Découvrir et comprendre');
 expect(await page.evaluate(keys=>keys.every(k=>localStorage.getItem(k)==='FAUX'),sentinels)).toBe(true);expect(proof.errors).toEqual([]);expect(proof.external).toEqual([]);
});
test('D35 tactile : contrôle de restitution distinct, aucune monnaie, aucune aide',async({page})=>{
 await page.setViewportSize({width:390,height:844});const proof=await open(page);
 await choose(page,'discover');await page.locator('#study35OpenTable').click();await nav(page,'exam');await expect(page.locator('#study35RecallExam')).toBeDisabled();
 await advanceStudy(page);await nav(page,'exam');await expect(page.locator('#study35RecallExam')).toBeEnabled();const before=await read(page);await page.locator('#study35RecallExam').click();
 await expect(page.locator('#study35Activities')).toBeHidden();await expect(page.locator('#reward34Help')).toBeHidden();await expect(page.locator('#study35Table')).toHaveCount(0);
 const c=await page.evaluate(()=>{return AcademySchool.cards.find(x=>x.id===document.querySelector('#schoolQuestion').dataset.cardId)});
 await page.setViewportSize({width:844,height:390});await answer(page,c.a);const after=await read(page);expect(after.money).toBe(before.money);expect(after.owned).toEqual(before.owned);expect(after.history).toEqual(before.history);expect(after.jan15State.events.at(-1).mode).toBe('recall-exam');expect(proof.errors).toEqual([]);expect(proof.external).toEqual([]);
});
test('D35 : une seule forme, restitution aidée puis autonome après délai, sans multiplication de pièces ; Parent',async({page})=>{
 const proof=await open(page);const id='tenir|participe passé|0',before=await read(page);
 await page.locator('#janProgramDetails > summary').click();
 for(const [field,selected] of [['janProgramVerbs','tenir'],['janProgramTenses','participe passé']]){
  const fs=page.locator('#'+field);if(!await fs.isVisible())await fs.locator('..').locator(':scope > summary').click();
  for(const input of await fs.locator('input').all()){if(await input.getAttribute('value')===selected)await input.check();else await input.uncheck()}
 }
 await page.locator('#janProgramSave').click();await nav(page,'memorize');await expect(page.locator('#study35Person')).toHaveValue(id);await page.locator('#study35Observe').click();await page.locator('#study35Mask').click();await answer(page,'tenu');let st=await read(page);expect(st.money).toBe(before.money+1);expect(st.history[id].reward34.help).toBe('none');expect(st.jan15State.events.at(-1).outcome).toBe('assisted');
 await nav(page,'practice');await answer(page,'tenu');st=await read(page);expect(st.money).toBe(before.money+1);expect(st.jan15State.events.at(-1).outcome).toBe('assisted');
 await advanceStudy(page);await nav(page,'practice');await answer(page,'tenu');st=await read(page);expect(st.money).toBe(before.money+3);expect(st.jan15State.events.at(-1).outcome).toBe('autonomous');expect(st.history[id].independent).toBe(true);
 await nav(page,'practice');await answer(page,'tenu');expect((await read(page)).money).toBe(before.money+3);
 await page.locator('#schoolClose').click();await page.locator('#gameMenu').click();await page.locator('#nalParentButton').click();await page.locator('#janParentDirect').click();await expect(page.locator('#jan15BilanContent')).toContainText('Réussies sans aide : 1');await expect(page.locator('#jan15BilanContent')).toContainText('Formes restituées au moins une fois après masquage : 1');await expect(page.locator('#jan15BilanContent')).toContainText('Rappels consolidés : 0');
 expect(proof.errors).toEqual([]);expect(proof.external).toEqual([]);
});
