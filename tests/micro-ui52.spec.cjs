const {test,expect}=require('@playwright/test');const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-03',key='academy-preview:'+ns+':play:academy-game04',url='http://127.0.0.1:8080/micro52.html';
const program={verbs:['tenir','voir'],tenses:['infinitif passé','participe passé'],deadline:null,objective:'balanced'};
const seed={schema:2,difficulty:'expert',world:null,level:0,money:57,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program}};
const sentinels={'academy-game04':'STABLE FICTIF','academy-preview:conjugaison-defis-academie-02:play:academy-game04':'ANCIEN FICTIF','academy-preview:conjugaison-defis-academie-03:dev:academy-game04':'DEV FICTIF'};
const read=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const card=p=>p.locator('#schoolQuestion').getAttribute('data-card-id');
const answer=(p,id)=>p.evaluate(id=>AcademySchool.cards.find(c=>c.id===id).a,id);
async function open(page){
 const errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));const html=renderPreview({namespace:ns});
 await page.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):(network.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,seed,sentinels})=>{window.__ACADEMY_MENU44__=true;window.__ACADEMY_CORRECTION47__=true;window.__ACADEMY_WORKSPACE49__=true;window.__ACADEMY_VIEWPORT51__=true;window.__ACADEMY_MICROCYCLE52__=true;for(const [k,v] of Object.entries(sentinels))if(!localStorage.getItem(k))localStorage.setItem(k,v);if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));},{key,seed,sentinels});
 await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});
 await page.goto(url);await page.locator('#homePlay').click();await page.locator('#noki').click();await expect(page.locator('#micro52Guide:visible, #study39DirectPractice:visible').first()).toBeVisible();if(await page.locator('#study39DirectPractice').isVisible())await page.locator('#study39DirectPractice').click();
 await expect(page.locator('#micro52Guide')).toBeVisible();await expect(page.locator('#micro52Defer')).toBeVisible();
 return {errors,network};
}
async function prove(page,p){expect(p.errors).toEqual([]);expect(p.network).toEqual([]);expect(await page.evaluate(s=>Object.keys(s).every(k=>localStorage.getItem(k)===s[k]),sentinels)).toBe(true)}
async function wrong(page){await page.locator('#schoolAnswer').fill('zzzz');await page.locator('#schoolValidate').click();await expect(page.locator('#schoolFeedback')).toContainText('Pas encore');}
for(const [width,height,touch] of [[1365,632,false],[390,844,true],[844,390,true]])test('D52 aide et changement de méthode '+width+'×'+height,async({browser},info)=>{
 const cx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1}),page=await cx.newPage(),p=await open(page);
 const first=await card(page),before=await read(page);expect(first).toMatch(/^(tenir|voir)\|/);
 await wrong(page);await wrong(page);await expect(page.locator('#micro52Guide')).toContainText('Changer de méthode');await expect(page.locator('#micro52Guide')).toBeFocused();await expect(page.locator('#schoolValidate')).toHaveText('Réessayer sans nouvel indice');
 const errors=await read(page);expect(errors.jan15State.events).toHaveLength(before.jan15State.events.length+2);expect(errors.money).toBe(before.money);
 await page.locator('#micro52Guide').click();await expect(page.locator('#micro52GuidePanel')).toBeVisible();await expect(page.locator('#micro52GuidePanel')).toContainText('Mini-défi guidé');
 await expect(page.locator('#micro52GuidePanel h3')).toBeFocused();await expect(page.locator('#micro52GuidePanel h3')).toBeInViewport({ratio:.9});await expect(page.locator('#micro52ReturnAnswer')).toBeInViewport({ratio:.9});
 await page.screenshot({path:info.outputPath('guide.png')});
 const hit=await page.locator('#micro52ReturnAnswer').evaluate(el=>{const b=el.getBoundingClientRect();return b.height>=44&&el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));});expect(hit).toBe(true);
 await page.locator('#micro52ReturnAnswer').click();await expect(page.locator('#schoolAnswer')).toBeFocused();await expect(page.locator('#schoolAnswer')).toBeInViewport({ratio:.9});await page.screenshot({path:info.outputPath('return.png')});
 const afterGuide=await read(page);expect(afterGuide.jan15State.events).toEqual(errors.jan15State.events);expect(afterGuide.money).toBe(errors.money);
 await page.locator('#micro52Guide').click();await expect(page.locator('#micro52GuidePanel')).toContainText('Assembler');await expect(page.locator('#micro52GuidePanel h3')).toBeInViewport({ratio:.9});await page.locator('#micro52ReturnAnswer').click();
 await page.locator('#schoolAnswer').fill(await answer(page,first));await page.locator('#schoolValidate').click();await expect(page.locator('#schoolFeedback')).toContainText('Réussite accompagnée');
 const corrected=await read(page);expect(corrected.jan15State.events.at(-1).outcome).toBe('assisted');expect(corrected.history[first].independent).not.toBe(true);
 await page.locator('#schoolValidate').click();const second=await card(page);expect(second).not.toBe(first);
 const prior=await read(page);await page.locator('#micro52Defer').click();await expect(page.locator('#schoolFeedback')).toContainText('sans sanction');
 const later=await read(page);expect(later.jan15State.events).toEqual(prior.jan15State.events);expect(later.money).toBe(prior.money);expect(later.history).toEqual(prior.history);expect(await card(page)).not.toBe(second);
 await page.locator('#schoolClose').click();await expect(page.locator('#schoolPanel')).toBeHidden();expect((await read(page)).owned).toContain('jump');
 await prove(page,p);await cx.close();
});