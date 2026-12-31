const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-01',prefix='academy-preview:'+ns+':play:',key=prefix+'academy-game04',sentinels=['academy-game04','academy-school02','academy-preview:conjugaison-defis-01:play:academy-game04','academy-preview:conjugaison-15-jan-01:play:academy-game04','academy-preview:metro31-s3-slice3:play:academy-game04',prefix.replace('play:','dev:')+'academy-game04'];
let html;test.beforeAll(()=>{html=renderPreview({namespace:ns})});
async function open(page,{program=null,viewport={width:1366,height:768}}={}){
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize(viewport);
 await page.route('**/*',r=>r.request().url().endsWith('/study35-independent.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.request().url().startsWith('http://127.0.0.1:8080/')?r.continue():(external.push(r.request().url()),r.abort()));
 const save=program?{schema:2,world:null,level:0,money:52,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:['0:5'],rewards:['puzzle:forest'],history:{},jan15State:{events:[],seen:[],program}}:null;
 await page.addInitScript(({key,sentinels,save})=>{for(const k of sentinels)if(!localStorage.getItem(k))localStorage.setItem(k,'FAUX D35');if(save&&!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save))},{key,sentinels,save});
 await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});await page.goto('/study35-independent.html');await page.locator('#homePlay').click();await page.locator('#noki').click();
 return {errors,external};
}
const read=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const act=(page,mode)=>page.locator('#study35Activities [data-study35='+mode+']').click();
const answer=async(page,v)=>{await page.locator('#schoolAnswer').fill(v);await page.locator('#schoolValidate').click()};
const check=async(page,proof)=>{expect(await page.evaluate(ks=>ks.every(k=>localStorage.getItem(k)==='FAUX D35'),sentinels)).toBe(true);expect(proof.errors).toEqual([]);expect(proof.external).toEqual([])};
test('D35 je tins : découvrir la table ne paie rien, restitution masquée valorisée et restaurée',async({page})=>{
 const proof=await open(page),before=await read(page);expect(before.jan15State.events).toHaveLength(0);
 await expect(page.locator('#study35Activities button')).toHaveCount(5);
 await act(page,'discover');await page.locator('#study35Verb').selectOption('tenir');await page.locator('#study35Tense').selectOption('passé simple');await page.locator('#study35OpenTable').click();
 const table=page.locator('#study35Table');await expect(table.locator('tbody tr')).toHaveCount(6);
 for(const form of ['je tins','tu tins','il tint','nous tînmes','vous tîntes','ils tinrent'])await expect(table).toContainText(form);
 await expect(table.locator('span[data-kind=radical]').first()).toHaveText('t');
 let viewed=await read(page);expect(viewed.money).toBe(before.money);expect(viewed.history).toEqual(before.history);expect(viewed.jan15State.events).toHaveLength(0);expect(Object.keys(viewed.study35State.cards)).toHaveLength(6);
 await table.locator('[data-card-id="tenir|passé simple|0"]').click();await expect(page.locator('#study35Flash')).toContainText('je tins');await page.locator('#study35Mask').click();
 await expect(page.locator('#study35Flash')).toHaveCount(0);await expect(page.locator('#study35Table')).toHaveCount(0);await expect(page.locator('#schoolQuestion')).not.toContainText('je tins');
 await answer(page,'je tins');await expect(page.locator('#schoolFeedback')).toContainText('+2 points');await expect(page.locator('#schoolFeedback')).toContainText('+1 pièce');
 const memorized=await read(page);expect(memorized.money-before.money).toBe(1);expect(memorized.jan15State.events.at(-1)).toMatchObject({cardId:'tenir|passé simple|0',outcome:'assisted',mode:'memorize'});expect(memorized.history['tenir|passé simple|0'].independent).not.toBe(true);expect(memorized.study35State.cards['tenir|passé simple|0'].memoryCorrect).toBe(1);
 await page.reload();await page.locator('#homePlay').click();await page.locator('#noki').click();const saved=await read(page);expect(saved.study35State).toEqual(memorized.study35State);expect(saved.money).toBe(memorized.money);
 await page.locator('#schoolClose').click();await page.locator('#gameMenu').click();await page.locator('#jan15ParentButton').click();await expect(page.locator('#jan15BilanContent')).toContainText('Découvertes');await expect(page.locator('#jan15BilanContent')).toContainText('Réussies avec aide');await check(page,proof)
});
test('D35 forme unique : après exposition, aucune autonomie immédiate ; rappel ultérieur sans farming',async({page})=>{
 const program={verbs:['tenir'],tenses:['participe passé'],deadline:'2027-01-15',objective:'balanced'};const proof=await open(page,{program});const initial=await read(page);
 await act(page,'memorize');await page.locator('#study35Observe').click();await page.locator('#study35Mask').click();await answer(page,'tenu');let st=await read(page);expect(st.money).toBe(initial.money+1);expect(st.history['tenir|participe passé|0'].independent).not.toBe(true);
 // Return to the same selected form without fresh exposure.
 await act(page,'review');await expect(page.locator('#study35ReviewStart')).toBeDisabled();const last=st.study35State.cards['tenir|participe passé|0'].lastMemoryAt;await page.clock.setSystemTime(new Date(last+5*60e3+1000));expect(await page.evaluate(t=>Date.now()-t,last)).toBeGreaterThanOrEqual(300000);await page.locator('#study35RefreshReview').click();await expect(page.locator('#study35ReviewStart')).toBeEnabled();await page.locator('#study35ReviewStart').click();await answer(page,'tenu');st=await read(page);expect(st.money).toBe(initial.money+3);expect(st.history['tenir|participe passé|0'].independent).toBe(true);expect(st.jan15State.events.at(-1).outcome).toBe('autonomous');
 await act(page,'practice');await answer(page,'tenu');const again=await read(page);expect(again.money).toBe(st.money);expect(again.owned).toEqual(initial.owned);expect(again.credited).toEqual(initial.credited);await check(page,proof)
});
test('D35 contrôle des formes apprises sans aide, pas de prime et nouvelle date',async({page})=>{
 const program={verbs:['tenir'],tenses:['passé simple'],deadline:'2027-01-15',objective:'balanced'};const proof=await open(page,{program,viewport:{width:390,height:844}});
 await act(page,'discover');await page.locator('#study35OpenTable').click();await expect(page.locator('#study35Table tbody tr')).toHaveCount(6);
 const before=await read(page);const observed=Math.max(...Object.values(before.study35State.cards).map(r=>r.observedAt));await page.clock.setSystemTime(new Date(observed+5*60e3+1000));expect(await page.evaluate(t=>Date.now()-t,observed)).toBeGreaterThanOrEqual(300000);await act(page,'exam');await expect(page.locator('#study35RecallExam')).toBeEnabled();await page.locator('#study35RecallExam').click();
 await expect(page.locator('#study35Activities')).toBeHidden();await expect(page.locator('#study35Table')).toHaveCount(0);await expect(page.locator('#reward34Correction')).toBeHidden();
 let count=0;while(await page.locator('#schoolValidate').isEnabled()&&count<10){
  const cue=await page.locator('.cuePerson strong').innerText();const a=await page.evaluate(p=>AcademySchool.cards.find(c=>c.id.startsWith('tenir|passé simple|')&&c.prompt.split(' · ')[2].replace(/\s*\(.*\)$/,'')===p).a,cue);
  await answer(page,a);count++;
 }
 expect(count).toBe(6);await expect(page.locator('#schoolQuestion')).toContainText('6/6');const after=await read(page);expect(after.owned).toEqual(before.owned);expect(after.money).toBe(before.money);expect(after.history).toEqual(before.history);expect(after.jan15State.events.filter(e=>e.mode==='recall-exam')).toHaveLength(6);
 await check(page,proof)
});

test('D35 infinitif présent : consigne à partir d’une forme conjuguée, pas de réponse affichée',async({page})=>{
 const program={verbs:['tenir'],tenses:['infinitif présent'],deadline:null,objective:'balanced'};const proof=await open(page,{program});await act(page,'practice');await expect(page.locator('#schoolQuestion')).toContainText('il tient');await expect(page.locator('#schoolQuestion')).not.toContainText('tenir');await answer(page,'tenir');await expect(page.locator('#schoolFeedback')).toContainText('Bravo');await check(page,proof);
});
