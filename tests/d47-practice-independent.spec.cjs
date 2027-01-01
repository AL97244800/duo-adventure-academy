const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-03',key='academy-preview:'+ns+':play:academy-game04',id='tenir|infinitif passé|0';
const fixture={schema:2,world:null,level:0,money:15,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program:{verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'}}};
async function setup(page){
 const errors=[],network=[],html=renderPreview({namespace:ns});page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',r=>r.request().url().endsWith('/d47-audit-practice.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):(network.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,fixture})=>{window.__ACADEMY_MENU44__=true;window.__ACADEMY_CORRECTION47__=true;if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(fixture));if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04','SENTINEL_FICTIF')},{key,fixture});
 await page.clock.install({time:new Date('2027-01-02T12:00:00Z')});
 await page.goto('/d47-audit-practice.html');await page.locator('#homePlay').click();await page.locator('#noki').click();await page.locator('#study35Activities [data-study35=practice]').click();
 await expect(page.locator('#schoolQuestion')).toHaveAttribute('data-card-id',id);return {errors,network}
}
const read=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const submit=async(page,v)=>{await page.locator('#schoolAnswer').fill(v);await page.locator('#schoolValidate').click()};
async function clean(page,proof){expect(proof.errors).toEqual([]);expect(proof.network).toEqual([]);expect(await page.evaluate(()=>localStorage.getItem('academy-game04'))).toBe('SENTINEL_FICTIF')}
for(const [width,height,touch] of [[1366,768,false],[390,844,true],[844,390,true]])test('D47/48 independent valid training: initial preserved, two hints, explicit correction and mask '+width+'×'+height,async({browser})=>{
 const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
 try{const p=await context.newPage(),proof=await setup(p),first='  ÊTRE TENU  ',second='avoir tenus';
 await submit(p,first);await expect(p.locator('#schoolFeedback')).not.toContainText('avoir tenu');await expect(p.locator('#comparison47Panel')).toHaveCount(0);
 let saved=await read(p);expect(saved.history[id].reward34).toMatchObject({misses:1,help:'none'});
 await p.locator('#reward34Hint').click();const help=p.locator('#remediation48Panel');await expect(help).toBeVisible();
 for(const label of ['Où ?','Pourquoi ?','Quelle règle ?','Comment retrouver seul ?','Exemple différent'])await expect(help).toContainText(label);
 await expect(help).not.toContainText('avoir tenu');const a=await help.innerText();
 const prior=await read(p);expect(prior.history[id].reward34.help).toBe('hint');
 await p.locator('#remediation48Again').click();await expect(help).toContainText('Une autre méthode');expect(await help.innerText()).not.toBe(a);await expect(help).not.toContainText('avoir tenu');
 await p.locator('#remediation48Understood').click();saved=await read(p);expect(saved.jan15State.events).toEqual(prior.jan15State.events);expect(saved.money).toBe(15);
 await submit(p,second);await p.locator('#reward34Correction').click();const cmp=p.locator('#comparison47Panel');await expect(cmp).toBeVisible();
 expect(await cmp.locator('.d47-sr-only p').first().textContent()).toBe('Ta réponse exacte : '+second);expect(await cmp.locator('.d47-sr-only p').last().textContent()).toBe('Forme attendue : avoir tenu');
 await p.locator('#correction47Other').click();expect(await cmp.locator('.d47-sr-only p').first().textContent()).toBe('Ta réponse exacte : '+first);
 expect(await cmp.locator('.d47-cell').evaluateAll(nodes=>nodes.every(x=>parseFloat(getComputedStyle(x).fontSize)>=18))).toBe(true);
 expect(await cmp.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
 saved=await read(p);expect(saved.study35State.cards[id]).toBeDefined();expect(saved.history[id].reward34.help).toBe('explanation');expect(JSON.stringify(saved)).not.toContain(first);expect(JSON.stringify(saved)).not.toContain(second);
 await p.locator('#correction47Mask').click();await expect(cmp).toHaveCount(0);await expect(p.locator('#schoolAnswer')).toHaveValue('');await expect(p.locator('#schoolFeedback')).not.toContainText('avoir tenu');
 await submit(p,'avoir tenu');saved=await read(p);expect(saved.money).toBe(16);expect(saved.jan15State.events.at(-1).outcome).toBe('assisted');expect(saved.history[id].independent).not.toBe(true);
 await p.reload();await expect(p.locator('#comparison47Panel')).toHaveCount(0);expect(await p.locator('#schoolAnswer').inputValue()).toBe('');expect(JSON.stringify(await read(p))).not.toContain(first);await clean(p,proof)
 }finally{await context.close()}
});
test('D47/48 independent rejected quota: refusal before exposure and no raw response persisted',async({page})=>{
 const proof=await setup(page),sentinel='<img src=x onerror=alert(1)>FAUXD47';await submit(page,sentinel);
 await page.evaluate(k=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(name,value){if(name===k)throw new DOMException('fictif','QuotaExceededError');return original.apply(this,arguments)}},key);
 await page.locator('#reward34Correction').click();await expect(page.locator('#schoolFeedback')).toContainText('Correction non affichée');await expect(page.locator('#comparison47Panel')).toHaveCount(0);await expect(page.locator('#schoolFeedback')).not.toContainText('avoir tenu');
 const saved=await read(page);expect(saved.money).toBe(15);expect(saved.history[id].reward34.help).toBe('none');expect(JSON.stringify(saved)).not.toContain(sentinel);await clean(page,proof)
});
test('D47/48 independent raw HTML literal and accepted normalized variant do not leak',async({browser})=>{
 const c=await browser.newContext();try{const p=await c.newPage(),proof=await setup(p),sentinel='<img src=x onerror=alert(1)>FAUXD47';await submit(p,sentinel);await p.locator('#reward34Correction').click();
 const panel=p.locator('#comparison47Panel');expect(await panel.locator('.d47-sr-only p').first().textContent()).toBe('Ta réponse exacte : '+sentinel);await expect(panel.locator('img')).toHaveCount(0);expect(JSON.stringify(await read(p))).not.toContain(sentinel);
 await p.locator('#schoolClose').click();await expect(panel).toHaveCount(0);expect(await p.locator('#schoolAnswer').inputValue()).toBe('');await clean(p,proof)
 }finally{await c.close()}
 const c2=await browser.newContext();try{const p=await c2.newPage(),proof=await setup(p);await submit(p,'  AVOIR TENU  ');await expect(p.locator('#comparison47Panel')).toHaveCount(0);const s=await read(p);expect(s.money).toBe(18);expect(s.history[id].independent).toBe(true);await clean(p,proof)}finally{await c2.close()}
});
async function chooseProgram(page,verbs){
 await page.locator('#study35Activities [data-study35=program]').click();
 const fold=page.locator('#janProgramVerbs').locator('..');
 await fold.locator('summary').click();
 for(const v of verbs)await page.locator('#janProgramVerbs input[value="'+v+'"]').check();
 for(const v of ['tenir','cueillir'])if(!verbs.includes(v))await page.locator('#janProgramVerbs input[value="'+v+'"]').uncheck();
 await page.locator('#janProgramSave').click();
}
test('D48 independent: different hint example is itself a persisted exposure, not a later immediate first-attempt proof',async({page})=>{
 const proof=await setup(page);await submit(page,'être tenu');await page.locator('#reward34Hint').click();
 await expect(page.locator('#remediation48Panel')).toContainText('avoir cueilli');await expect(page.locator('#remediation48Panel')).not.toContainText('avoir tenu');
 const exampleId='cueillir|infinitif passé|0',exposed=await read(page);expect(exposed.study35State.cards[exampleId]).toBeDefined();expect(exposed.jan15State.seen).toContain(exampleId);expect(exposed.history[exampleId]).toBeUndefined();
 await chooseProgram(page,['cueillir']);await page.locator('#study35Activities [data-study35=practice]').click();await expect(page.locator('#schoolQuestion')).toHaveAttribute('data-card-id',exampleId);await submit(page,'avoir cueilli');
 const after=await read(page);expect(after.money).toBe(16);expect(after.jan15State.events.at(-1)).toMatchObject({cardId:exampleId,outcome:'assisted'});expect(after.history[exampleId].independent).not.toBe(true);await clean(page,proof)
});
test('D48 independent: failed atomic hint persistence does not expose a target or other answer',async({page})=>{
 const proof=await setup(page);await submit(page,'être tenu');
 await page.evaluate(k=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(name,value){if(name===k)throw new DOMException('fictif','QuotaExceededError');return original.apply(this,arguments)}},key);
 await page.locator('#reward34Hint').click();await expect(page.locator('#schoolFeedback')).toContainText('Explication non affichée');await expect(page.locator('#remediation48Panel')).toHaveCount(0);await expect(page.locator('#schoolFeedback')).not.toContainText('avoir cueilli');
 const s=await read(page);expect(s.history[id].reward34.help).toBe('none');expect(s.study35State?.cards['cueillir|infinitif passé|0']).toBeUndefined();expect(s.money).toBe(15);await clean(page,proof)
});
test('D47 independent: contextual control keeps raw responses volatile and reveal choice only at end',async({page})=>{
 const proof=await setup(page);await chooseProgram(page,['tenir','cueillir']);
 await page.locator('#study35Activities [data-study35=exam]').click();await page.locator('#context42Start').click();
 const raw1='ZZFICTIF_D47_EXAM_1',raw2='ZZFICTIF_D47_EXAM_2';
 await page.locator('#context42Answer').fill(raw1);await page.locator('#context42Validate').click();
 await expect(page.locator('#context42Answer')).toBeVisible();await expect(page.locator('#comparison47ExamChoices')).toHaveCount(0);await expect(page.locator('#context42Panel')).not.toContainText(raw1);expect(JSON.stringify(await read(page))).not.toContain(raw1);
 await page.locator('#context42Answer').fill(raw2);await page.locator('#context42Validate').click();
 await expect(page.locator('#comparison47ExamChoices button')).toHaveCount(2);await expect(page.locator('#context42Panel')).not.toContainText(raw1);await expect(page.locator('#context42Panel')).not.toContainText(raw2);
 const before=await read(page);expect(before.money).toBe(15);expect(before.context42State.totals.novel.incorrect).toBe(2);expect(JSON.stringify(before)).not.toContain(raw2);expect(before.history).toEqual({});
 await page.locator('#correction47Exam-0').click();const panel=page.locator('#comparison47ExamPanel');expect(await panel.locator('.d47-sr-only p').first().textContent()).toBe('Ta réponse exacte : '+raw1);
 const revealed=await read(page);expect(revealed.money).toBe(15);expect(revealed.context42State).toEqual(before.context42State);expect(revealed.history).toEqual(before.history);expect(Object.keys(revealed.study35State.cards)).toHaveLength(1);
 await page.reload();await expect(page.locator('#comparison47ExamChoices')).toHaveCount(0);expect(JSON.stringify(await read(page))).not.toContain(raw1);expect(JSON.stringify(await read(page))).not.toContain(raw2);await clean(page,proof)
});
