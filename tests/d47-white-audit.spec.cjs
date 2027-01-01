const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-03',key='academy-preview:'+ns+':play:academy-game04',id='tenir|infinitif passé|0';
const fixture={schema:2,world:null,level:0,money:15,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program:{verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'}}};
async function setup(page){
 let html=renderPreview({namespace:ns});
 // Current edition's feature flag is injected at the builder, if available.
 html=html.replace('<head>','<head><script>window.__ACADEMY_MENU44__=true;window.__ACADEMY_CORRECTION47__=true;<\/script>');
 await page.route('**/*',r=>r.request().url().endsWith('/d47-audit-white.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.abort());
 await page.addInitScript(({key,fixture})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(fixture));if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04','SENTINEL_FICTIF')},{key,fixture});
 await page.clock.install({time:new Date('2027-01-02T12:00:00Z')});
 await page.goto('/d47-audit-white.html');await page.locator('#homePlay').click();await page.locator('#noki').click();
}
const read=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
test('D47 independent: an ordinary white exam correction cannot directly yield autonomous first-attempt reward',async({page})=>{
 await setup(page);await page.locator('#study35Activities [data-study35=exam]').click();await page.locator('#study35UnseenExam').click();
 await expect(page.locator('#schoolQuestion')).toHaveAttribute('data-card-id',id);await expect(page.locator('#reward34Correction')).toBeHidden();
 await page.locator('#schoolAnswer').fill('être tenu');await page.locator('#schoolValidate').click();
 await expect(page.locator('#schoolQuestion')).toContainText('Évaluation blanche terminée');
 await expect(page.locator('#schoolFeedback')).not.toContainText('avoir tenu');await page.locator('#correction47Exam-0').click();await expect(page.locator('#comparison47ExamPanel')).toContainText('avoir tenu');
 const afterExam=await read(page);expect(afterExam.money).toBe(15);expect(afterExam.jan15State.events.at(-1)).toMatchObject({mode:'exam',outcome:'error'});expect(JSON.stringify(afterExam)).not.toContain('être tenu');
 await page.locator('#study35Activities [data-study35=practice]').click();await page.locator('#schoolAnswer').fill('avoir tenu');await page.locator('#schoolValidate').click();
 const saved=await read(page);console.log('D47_POST_EXAM '+JSON.stringify({money:saved.money,event:saved.jan15State.events.at(-1),history:saved.history[id],exposure:saved.study35State?.cards[id]}));
 expect(saved.jan15State.events.at(-1).outcome).toBe('assisted');expect(saved.money).toBe(16);expect(saved.history[id].independent).not.toBe(true);
 expect(await page.evaluate(()=>localStorage.getItem('academy-game04'))).toBe('SENTINEL_FICTIF')
});
