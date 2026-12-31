const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-01',key='academy-preview:'+ns+':play:academy-game04';
const oldKey='academy-preview:conjugaison-15-jan-01:play:academy-game04';
let html;test.beforeAll(()=>{html=renderPreview({namespace:ns})});
async function open(page){
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().endsWith('/reward34.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.request().url().startsWith('http://127.0.0.1:8080/')?r.continue():(external.push(r.request().url()),r.abort()));
 await page.addInitScript(k=>{if(!localStorage.getItem(k))localStorage.setItem(k,'FAUX D32')},oldKey);
 await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});
 await page.goto('/reward34.html');await page.locator('#homePlay').click();await page.locator('#noki').click();
 if(await page.locator('#janStartPractice').isVisible())await page.locator('#janStartPractice').click();
 return {errors,external};
}
const read=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
async function card(page){return page.evaluate(()=>{let v=document.querySelector('.cueVerb strong')?.textContent,t=document.querySelector('.cueTense strong')?.textContent,person=document.querySelector('.cuePerson strong')?.textContent;const c=AcademySchool.cards.find(c=>{let [a,b,d]=c.prompt.split(' · ');return a===v&&b===t&&(d?.replace(/\s*\(.*\)$/,'')||undefined)===(person||undefined)});if(!c)throw Error('Question inconnue');return c})}
const answer=async(page,v)=>{await page.locator('#schoolAnswer').fill(v);await page.locator('#schoolValidate').click()};
test('D34 : correction visible, moins de pièces, effort valorisé et preuve distincte',async({page})=>{
 const proof=await open(page);const first=await card(page),before=await read(page);
 await answer(page,'réponse volontairement fausse');await expect(page.locator('#schoolFeedback')).toContainText('Pas encore');
 await expect(page.locator('#reward34Correction')).toBeVisible();await answer(page,first.a);
 await expect(page.locator('#schoolFeedback')).toContainText('deuxième essai');await expect(page.locator('#schoolFeedback')).toContainText('+6 points');await expect(page.locator('#schoolFeedback')).toContainText('+2 pièces');
 let state=await read(page);expect(state.money-before.money).toBe(2);expect(state.history[first.id].independent).not.toBe(true);expect(state.history[first.id].reward34).toMatchObject({points:6,coins:2,misses:1});expect(state.jan15State.events.at(-1).outcome).toBe('assisted');
 await page.locator('#schoolValidate').click();const second=await card(page);expect(second.id).not.toBe(first.id);await page.locator('#reward34Correction').click();await expect(page.locator('#schoolFeedback')).toContainText(second.a);await answer(page,second.a);await expect(page.locator('#schoolFeedback')).toContainText('+2 points');await expect(page.locator('#schoolFeedback')).toContainText('+1 pièce');state=await read(page);expect(state.money-before.money).toBe(3);expect(state.history[second.id].independent).not.toBe(true);
 await page.locator('#schoolValidate').click();const third=await card(page);await answer(page,third.a);await expect(page.locator('#schoolFeedback')).toContainText('+10 points');state=await read(page);expect(state.money-before.money).toBe(6);expect(state.history[third.id].independent).toBe(true);
 const history=state.history;await page.reload();await page.locator('#homePlay').click();await page.locator('#noki').click();expect((await read(page)).history).toEqual(history);expect(await page.evaluate(k=>localStorage.getItem(k),oldKey)).toBe('FAUX D32');expect(proof.errors).toEqual([]);expect(proof.external).toEqual([]);
});
test('D34 : autres exercices, correction remédiation et coût d’indices explicite',async({page})=>{
 const proof=await open(page);
 await page.locator('#schoolBackGrimoire').click();await page.locator('#schoolRem').click();await page.locator('#remTopic').selectOption('nominal');const prompt=await page.locator('#schoolQuestion').innerText();const c=await page.evaluate(p=>AcademyRemediation.cards.find(c=>c.prompt===p),prompt);const before=await read(page);
 await answer(page,'incorrect');await answer(page,'incorrect encore');await answer(page,c.a);await expect(page.locator('#schoolFeedback')).toContainText('troisième essai');await expect(page.locator('#schoolFeedback')).toContainText('+4 points');const state=await read(page);expect(state.money-before.money).toBe(1);expect(state.history[c.id].errors).toBe(2);expect(state.history[c.id].independent).not.toBe(true);
 expect(proof.errors).toEqual([]);expect(proof.external).toEqual([]);
});
test('D34 : correction D32 copiée le même jour ne devient pas autonome',async({page})=>{
 const id='voir|infinitif présent|0',save={schema:2,world:null,level:0,money:23,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{[id]:{ok:true,tries:2,errors:1,jan15Practice:true}},jan15State:{events:[{cardId:id,day:'2027-01-01',outcome:'error',mode:'practice',rule:'a-revoir'},{cardId:id,day:'2027-01-01',outcome:'assisted',mode:'practice',rule:null}],seen:[id],program:{verbs:['voir'],tenses:['infinitif présent'],deadline:null,objective:'balanced'}}};
 await page.addInitScript(({key,save})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save))},{key,save});
 const proof=await open(page);expect((await card(page)).id).toBe(id);
 await answer(page,'voir');let s=await read(page);expect(s.money).toBe(23);expect(s.owned).toEqual(['jump']);expect(s.jan15State.events.at(-1).outcome).toBe('assisted');expect(s.history[id].independent).not.toBe(true);
 await page.clock.setSystemTime(new Date('2027-01-02T12:00:00Z'));await page.locator('#schoolValidate').click();await answer(page,'voir');s=await read(page);expect(s.money).toBe(23);expect(s.jan15State.events.at(-1).outcome).toBe('autonomous');expect(s.history[id].independent).toBe(true);
 expect(proof.errors).toEqual([]);expect(proof.external).toEqual([]);
});
