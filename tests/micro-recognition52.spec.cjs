const {test,expect}=require('@playwright/test');const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-03',key='academy-preview:'+ns+':play:academy-game04',url='http://127.0.0.1:8080/micro52.html';
const program={verbs:['tenir'],tenses:['infinitif présent'],deadline:null,objective:'balanced'};
const seed={schema:2,difficulty:'expert',world:null,level:0,money:57,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{'voir|participe passé|0':{ok:true,tries:1,independent:true,jan15Autonomous:true}},jan15State:{events:[],seen:[],program}};
const sentinels={'academy-game04':'STABLE FICTIF','academy-preview:conjugaison-defis-academie-02:play:academy-game04':'ANCIEN FICTIF','academy-preview:conjugaison-defis-academie-03:dev:academy-game04':'DEV FICTIF'};
const read=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const card=p=>p.locator('#schoolQuestion').getAttribute('data-card-id');
const answer=(p,id)=>p.evaluate(id=>AcademySchool.cards.find(c=>c.id===id).a,id);
async function setup(page,fail=false){
 const errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));const html=renderPreview({namespace:ns});
 await page.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):(network.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,seed,sentinels})=>{window.__ACADEMY_MENU44__=true;window.__ACADEMY_CORRECTION47__=true;window.__ACADEMY_WORKSPACE49__=true;window.__ACADEMY_VIEWPORT51__=true;window.__ACADEMY_MICROCYCLE52__=true;for(const [k,v] of Object.entries(sentinels))if(!localStorage.getItem(k))localStorage.setItem(k,v);if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));},{key,seed,sentinels});
 await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});
 await page.goto(url);await page.locator('#homePlay').click();const before=await read(page);
 if(fail)await page.evaluate(k=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===k)throw new DOMException('fixture','QuotaExceededError');return original.call(this,key,value);};},key);
 await page.locator('#noki').click();
 if(await page.locator('#study39DirectPractice').isVisible())await page.locator('#study39DirectPractice').click();
 return {before,errors,network};
}
test('D52 reconnaissance singleton explicite, aucune preuve autonome ni suppression acquise',async({page})=>{
 const p=await setup(page);await expect(page.locator('#schoolQuestion')).toHaveAttribute('data-card-id','tenir|infinitif présent|0');await expect(page.locator('#micro52Recognition')).toBeVisible();
 const exposed=await read(page);expect(exposed.jan15State.events).toEqual(p.before.jan15State.events);expect(exposed.money).toBe(p.before.money);expect(exposed.study35State.cards['tenir|infinitif présent|0'].observedAt).toBeGreaterThan(0);
 await page.locator('#schoolAnswer').fill('tenir');await page.locator('#schoolValidate').click();await expect(page.locator('#schoolFeedback')).toContainText('Réussite accompagnée');
 const after=await read(page);expect(after.jan15State.events.at(-1)).toMatchObject({cardId:'tenir|infinitif présent|0',outcome:'assisted'});expect(after.history['tenir|infinitif présent|0'].jan15Autonomous).not.toBe(true);expect(after.history['tenir|infinitif présent|0'].independent).not.toBe(true);expect(after.history['voir|participe passé|0']).toEqual(p.before.history['voir|participe passé|0']);expect(after.owned).toEqual(p.before.owned);
 expect(p.errors).toEqual([]);expect(p.network).toEqual([]);
});
test('D52 reconnaissance quota : aucune forme ni crédit révélés avant persistance',async({page})=>{
 const p=await setup(page,true);await expect(page.locator('#schoolQuestion')).toContainText('Défi guidé non affiché');await expect(page.locator('#schoolQuestion')).not.toHaveAttribute('data-card-id',/.+/);await expect(page.locator('#schoolAnswer')).toBeDisabled();await expect(page.locator('#schoolValidate')).toBeDisabled();await expect(page.locator('#micro52Recognition')).toHaveCount(0);const after=await read(page);expect(after.jan15State).toEqual(p.before.jan15State);expect(after.history).toEqual(p.before.history);expect(after.money).toBe(p.before.money);expect(after.owned).toEqual(p.before.owned);expect(p.errors).toEqual([]);expect(p.network).toEqual([]);
});