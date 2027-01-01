const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-02',key='academy-preview:'+ns+':play:academy-game04',sentinels=['academy-game04','academy-preview:conjugaison-defis-academie-01:play:academy-game04','academy-preview:conjugaison-defis-01:play:academy-game04','academy-preview:conjugaison-15-jan-01:play:academy-game04'];
let html;test.beforeAll(()=>{html=renderPreview({namespace:ns})});
const act=(page,mode)=>page.locator('#study35Activities [data-study35='+mode+']').click();
const read=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
async function open(page,{cards=[],owned=[],money=15,program={verbs:['aller'],tenses:['passé composé'],deadline:'2027-01-15',objective:'balanced'}}={}){
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));
 const history=Object.fromEntries(cards.map(id=>[id,{ok:true,tries:1,errors:0,independent:true,jan15Practice:true,jan15Autonomous:true}]));
 const save={schema:2,world:null,level:0,money,ore:{},art:{},forged:[],owned,weapon:null,climb:false,credited:[],rewards:[],history,jan15State:{events:cards.map(cardId=>({cardId,day:'2026-12-31',outcome:'autonomous',mode:'practice',rule:null})),seen:cards,program}};
 await page.route('**/*',r=>r.request().url().endsWith('/d39.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.request().url().startsWith('http://127.0.0.1:8080/')?r.continue():(external.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,sentinels,save})=>{for(const k of sentinels)if(!localStorage.getItem(k))localStorage.setItem(k,'FAUX D39');if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save))},{key,sentinels,save});
 await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});await page.goto('/d39.html');await page.locator('#homePlay').click();await page.locator('#noki').click();
 return {errors,external};
}
const check=async(page,proof)=>{expect(proof.errors).toEqual([]);expect(proof.external).toEqual([]);expect(await page.evaluate(ks=>ks.every(k=>localStorage.getItem(k)==='FAUX D39'),sentinels)).toBe(true)};
const insufficient=['cueillir|indicatif présent|0','cueillir|indicatif présent|1','cueillir|indicatif présent|2','cueillir|indicatif présent|3','cueillir|indicatif présent|4','cueillir|indicatif présent|5','tenir|indicatif présent|0','tenir|indicatif présent|1'];
const qualified=['cueillir|indicatif présent|0','cueillir|indicatif présent|1','tenir|passé simple|0','tenir|passé simple|1','voir|futur simple|0','voir|futur simple|1','recevoir|passé composé|0','recevoir|passé composé|1'];
test('D39 8 formes sans diversité ne saturent pas ; programme libre et leçon personnalisée explicite',async({page})=>{
 const proof=await open(page,{cards:insufficient});
 await expect(page.locator('#masteryPoints')).toContainText('8/8');
 await expect(page.locator('#masteryPercent')).not.toHaveText('100 %');
 await expect(page.locator('#masteryStatus')).toContainText('2 verbe(s)');
 await expect(page.locator('#masteryStatus')).toContainText('2 catégorie(s)');
 await expect(page.locator('#masteryStatus')).toContainText('20 pièces');
 await expect(page.locator('#study35Activities nav button')).toHaveCount(6);
 await expect(page.locator('#study35Content')).toContainText('Ma mission du jour');
 await expect(page.locator('#study35Content')).toContainText('aller');
 const beforePlan=await read(page);for(const min of [5,10,15,25]){const button=page.locator('[data-minutes="'+min+'"]');await button.focus();await page.keyboard.press('Enter');await expect(button).toHaveAttribute('aria-pressed','true');await expect(button).toBeFocused();const minutes=await page.locator('#study35Content li').allTextContents();expect(minutes.reduce((sum,text)=>sum+Number(text.match(/^\d+/)?.[0]||0),0)).toBe(min)}expect(await read(page)).toEqual(beforePlan);
 await act(page,'program');await expect(page.locator('#janProgramDetails')).toBeVisible();await expect(page.locator('#janProgramDetails')).toHaveAttribute('open','');
 await act(page,'practice');await expect(page.locator('#schoolQuestion')).toContainText('aller');await expect(page.locator('#schoolQuestion')).toContainText('passé composé');
 await expect(page.locator('#plumeLesson')).toBeHidden();
 const card=await page.evaluate(()=>AcademySchool.cards.find(x=>x.id===document.querySelector('#schoolQuestion').dataset.cardId));const before=await read(page);
 await page.locator('#plumeLessonButton').click();await expect(page.locator('#plumeLesson')).toContainText('aller — passé composé');await expect(page.locator('#plumeLesson')).toContainText('être au présent');await expect(page.locator('#plumeLesson')).toContainText('s’accorde avec le sujet');
 await page.locator('#schoolAnswer').fill(card.a);await page.locator('#schoolValidate').click();
 expect((await read(page)).jan15State.events.at(-1)).toMatchObject({outcome:'assisted'});expect((await read(page)).owned).toEqual(before.owned);
 await check(page,proof)
});
test('D39 objectif prêt, prix indépendant et pouvoir déjà acquis sans preuves inventées',async({page})=>{
 const proof=await open(page,{cards:qualified});await expect(page.locator('#masteryPercent')).toHaveText('100 %');await expect(page.locator('#masteryTrack')).toHaveAttribute('aria-label',/achat séparé/);await expect(page.locator('#masteryTitle')).toContainText('Entraînement requis');await expect(page.locator('#masteryStatus')).toContainText('il manque 5 pièces');
 await expect(page.locator('#plumeGoMerchant')).toBeVisible();await check(page,proof)
});
test('D39 mobile : acquis distinct des preuves ; navigation libre et CTA Parent',async({page})=>{
 await page.setViewportSize({width:390,height:844});const proof=await open(page,{owned:['jump']});
 await expect(page.locator('#masteryPercent')).toHaveText('0 %');await expect(page.locator('#masteryStatus')).toContainText('Pouvoir acquis');await expect(page.locator('#plumeGoMerchant')).toBeHidden();
 await act(page,'discover');await expect(page.locator('#study35Verb')).toBeVisible();await act(page,'memorize');await expect(page.locator('#study35Observe')).toBeVisible();await act(page,'review');await expect(page.locator('#study35Content')).toBeVisible();await act(page,'exam');await expect(page.locator('#study35UnseenExam')).toBeVisible();await act(page,'program');await expect(page.locator('#janProgramDetails')).toBeVisible();await page.locator('#schoolBackGrimoire').click();await expect(page.locator('#schoolPlume')).toBeVisible();await page.locator('#schoolPlume').click();await expect(page.locator('#study35Content')).toContainText('Ma mission du jour');await act(page,'practice');await expect(page.locator('#schoolAnswer')).toBeVisible();
 for(const b of await page.locator('#study35Activities button').all()){const box=await b.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(390)}
 await page.locator('#schoolClose').click();await page.locator('#gameMenu').click();await page.locator('#nalParentButton').click();await expect(page.locator('#janParentDirect')).toContainText('Préparer un contrôle');await page.locator('#janParentDirect').click();await expect(page.locator('#janProgramDetails')).toBeVisible();await expect(page.locator('#jan15BilanContent')).toBeVisible();await check(page,proof)
});
test('D39 : toutes les formes sélectionnées sont accessibles par défaut, sans réserver pour le blanc',async({page})=>{
 const markup=renderPreview({namespace:'conjugaison-defis-academie-02'});
 await page.route('**/d39-all.html',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:markup}));
 await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});
 await page.goto('/d39-all.html');await page.locator('#homePlay').click();await page.locator('#noki').click();
 await expect(page.locator('#jan15All')).toBeChecked();
 const p=await page.evaluate(()=>AcademyJan15.buildAcademy(AcademySchool).programSize(AcademyJan15.buildAcademy(AcademySchool).defaultProgram));expect(p).toBe(196);
});
