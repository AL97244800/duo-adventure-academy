const {test,expect}=require('@playwright/test');const fs=require('node:fs');const path=require('node:path');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-03',key='academy-preview:'+ns+':play:academy-game04',url='http://127.0.0.1:8080/workspace49.html';
const program={verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'};
const seed={schema:2,difficulty:'expert',world:null,level:0,money:57,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program}};
const sentinels={'academy-game04':'STABLE FICTIF','academy-preview:conjugaison-defis-academie-02:play:academy-game04':'ANCIEN FICTIF','academy-preview:conjugaison-defis-academie-03:dev:academy-game04':'DEV FICTIF'};
const read=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const evidence=s=>({history:s.history,jan15State:s.jan15State,study35State:s.study35State,context42State:s.context42State,diagnostic42State:s.diagnostic42State,money:s.money,owned:s.owned,rewards:s.rewards});
async function open(page,{gate=true,virtual=false,finite=false}={}){
 const errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));const html=renderPreview({namespace:ns});
 await page.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):(network.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,seed,sentinels,gate,virtual})=>{window.__ACADEMY_MENU44__=true;window.__ACADEMY_CORRECTION47__=true;window.__ACADEMY_WORKSPACE49__=gate;for(const [k,v] of Object.entries(sentinels))if(!localStorage.getItem(k))localStorage.setItem(k,v);if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));
 if(virtual){const v=new EventTarget();Object.assign(v,{offsetLeft:0,offsetTop:0});Object.defineProperties(v,{width:{get:()=>innerWidth},height:{get:()=>v.overrideHeight??innerHeight,set:x=>{v.overrideHeight=x}}});Object.defineProperty(window,'visualViewport',{value:v,configurable:true})}
 },{key,seed:finite?{...seed,jan15State:{events:[],seen:[]}}:seed,sentinels,gate,virtual});
 await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});
 await page.goto(url);await page.locator('#homePlay').click();await page.locator('#noki').click();await expect(page.locator('#study35Activities nav button')).toHaveCount(6);
 await page.locator('#study39DirectPractice').click();if(finite){await expect(page.locator('#schoolQuestion')).toHaveAttribute('data-card-id',/^(cueillir|tenir|voir|recevoir)\|/);await expect(page.locator('#schoolQuestion .cuePerson')).toBeVisible();await expect(page.locator('#schoolQuestion .cuePronoun')).toBeVisible();}else await expect(page.locator('#schoolQuestion')).toHaveAttribute('data-card-id','tenir|infinitif passé|0');return {errors,network};
}
async function prove(page,p){expect(p.errors).toEqual([]);expect(p.network).toEqual([]);expect(await page.evaluate(s=>Object.keys(s).every(k=>localStorage.getItem(k)===s[k]),sentinels)).toBe(true)}
async function measure(page,ids){return page.evaluate(ids=>{const panel=document.querySelector('#schoolPanel'),section=panel.querySelector(':scope > section');const box=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,visible:b.width>0&&b.height>0&&b.top>=-1&&b.bottom<=innerHeight+1&&b.left>=-1&&b.right<=innerWidth+1,hit:e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}};return {viewport:[innerWidth,innerHeight],section:box(section),scrollTop:section.scrollTop,scrollHeight:section.scrollHeight,controls:Object.fromEntries(ids.map(id=>[id,box(document.getElementById(id))])),canvas:box(document.querySelector('canvas')),overflow:document.documentElement.scrollWidth>innerWidth+1}},ids)}
const primary=['schoolQuestion','schoolAnswer','schoolValidate','reward34Hint','reward34Correction'];
for(const [width,height,touch] of [[1365,632,false],[1366,768,false],[1920,1080,false],[1024,768,true],[390,844,true],[320,568,true],[844,390,true],[568,320,true],[568,270,true]])test('D49 poste actif '+width+'×'+height,async({browser})=>{
 const cx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1}),page=await cx.newPage(),p=await open(page);
 await expect(page.locator('#schoolPanel')).toHaveAttribute('data-workspace49-view','question');await expect(page.locator('#schoolAnswer')).toBeFocused();await expect(page.locator('#workspace49Goal')).toHaveText('Plume acquise');
 expect(await page.locator('#workspace49Overview').isVisible()).toBe(false);expect(await page.locator('#workspace49Secondary').isVisible()).toBe(false);
 const before=await measure(page,primary);console.log('METRICS '+JSON.stringify(before));expect(before.scrollTop).toBe(0);expect(before.overflow).toBe(false);
 for(const id of primary){expect(before.controls[id].visible,id).toBe(true);expect(before.controls[id].hit,id).toBe(true)}
 for(const id of primary.slice(1))expect(before.controls[id].h,id).toBeGreaterThanOrEqual(44);
 if(width>=900||width>=550&&height<520){const left=await page.locator('#workspace49Left').boundingBox(),right=await page.locator('#workspace49Right').boundingBox();expect(right.x).toBeGreaterThan(left.x+left.width);expect(Math.abs(left.y-right.y)).toBeLessThan(3)}
 const initial=await read(page);await page.locator('#schoolAnswer').fill('être tenu');await page.keyboard.press('Enter');await expect(page.locator('#schoolFeedback')).toContainText('Pas encore');
 expect((await read(page)).jan15State.events).toHaveLength(initial.jan15State.events.length+1);
 if(width>=900){await page.locator('#reward34Hint').click();await expect(page.locator('#remediation48Panel')).toBeVisible();const assisted=await measure(page,primary);for(const id of primary.slice(0,3))expect(assisted.controls[id].visible,id).toBe(true);
 await page.locator('#reward34Correction').click();await expect(page.locator('#comparison47Panel')).toBeVisible();const corrected=await measure(page,primary);for(const id of primary.slice(0,3))expect(corrected.controls[id].visible,id).toBe(true);}
 const state=evidence(await read(page));await page.locator('#schoolAnswer').fill('avoir');
 await page.locator('#workspace49Details').click();await expect(page.locator('#workspace49Secondary')).toBeVisible();await page.locator('#workspace49Back').click();await expect(page.locator('#schoolAnswer')).toHaveValue('avoir');expect(evidence(await read(page))).toEqual(state);
 await page.locator('#workspace49Concentration').click();await expect(page.locator('#workspace49Concentration')).toHaveAttribute('aria-pressed','true');await expect(page.locator('#workspace49Goal')).toBeHidden();await expect(page.locator('#schoolAnswer')).toHaveValue('avoir');await page.locator('#workspace49Concentration').click();expect(evidence(await read(page))).toEqual(state);
 await page.locator('#workspace49Back').click();await expect(page.locator('#study35Activities nav button:visible')).toHaveCount(6);expect(evidence(await read(page))).toEqual(state);await prove(page,p);await cx.close();
});
test('D49 simulation clavier mobile: viewport réduit sans modifier saisie, carte ni canevas',async({browser})=>{
 const cx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1}),page=await cx.newPage(),p=await open(page,{virtual:true});
 await page.locator('#schoolAnswer').fill('avoir');const prior=(await measure(page,primary)).canvas,state=evidence(await read(page));
 await page.evaluate(()=>{window.visualViewport.height=390;window.visualViewport.dispatchEvent(new Event('resize'))});await page.clock.runFor(100);
 await expect(page.locator('#duo11')).toHaveAttribute('data-dialog-compact','true');await expect(page.locator('#schoolAnswer')).toHaveValue('avoir');await expect(page.locator('#schoolQuestion')).toHaveAttribute('data-card-id','tenir|infinitif passé|0');
 const post=await measure(page,primary);expect(post.canvas).toEqual(prior);expect(evidence(await read(page))).toEqual(state);
 const dims=await page.locator('#schoolAnswer').boundingBox(),panel=await page.locator('#schoolPanel').boundingBox();expect(dims.y+dims.height).toBeLessThanOrEqual(panel.y+panel.height+1);
 await page.evaluate(()=>{window.visualViewport.height=844;window.visualViewport.dispatchEvent(new Event('resize'))});await page.clock.runFor(100);await expect(page.locator('#schoolAnswer')).toHaveValue('avoir');await page.locator('#accentToggle').click();await expect(page.locator('#accentKeys')).toBeVisible();await page.locator('#accentKeys button').first().click();await expect(page.locator('#schoolAnswer')).not.toHaveValue('avoir');await prove(page,p);await cx.close();
});
test('D49 gate faux conserve DOM historique et exercices',async({page})=>{const p=await open(page,{gate:false});expect(await page.locator('#workspace49Work').count()).toBe(0);await page.locator('#schoolAnswer').fill('avoir tenu');await page.locator('#schoolValidate').click();await expect(page.locator('#schoolFeedback')).toContainText('Bravo');await prove(page,p)});

for(const [width,height,touch] of [[320,434,true],[320,443,true],[320,510,true],[568,270,true],[390,844,true],[844,390,true],[1365,632,false]])test('D49 programme standard, quatre indications '+width+'×'+height,async({browser})=>{
 const cx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1}),page=await cx.newPage(),p=await open(page,{finite:true});
 await expect(page.locator('#schoolAnswer')).toBeFocused();const card=await page.locator('#schoolQuestion').getAttribute('data-card-id'),before=await measure(page,primary);console.log('FINITE '+JSON.stringify(before));expect(before.scrollTop).toBe(0);
 for(const id of primary){expect(before.controls[id].visible,id).toBe(true);expect(before.controls[id].hit,id).toBe(true)}for(const id of primary.slice(1))expect(before.controls[id].h).toBeGreaterThanOrEqual(44);
 const sizes=await page.locator('#schoolQuestion :is(.cueVerb,.cueTense,.cuePerson) strong').evaluateAll(nodes=>nodes.map(n=>parseFloat(getComputedStyle(n).fontSize)));expect(sizes.every(n=>n>=18)).toBe(true);
 const initial=evidence(await read(page));expect(initial.jan15State.program.verbs).toEqual(['cueillir','tenir','voir','recevoir']);await page.locator('#schoolAnswer').fill('FICTIF');await page.keyboard.press('Enter');await expect(page.locator('#schoolFeedback')).toContainText('Pas encore');
 expect((await read(page)).jan15State.events).toHaveLength(initial.jan15State.events.length+1);expect(await page.locator('#schoolQuestion').getAttribute('data-card-id')).toBe(card);
 const after=await measure(page,primary);for(const id of primary){expect(after.controls[id].visible,id).toBe(true);expect(after.controls[id].hit,id).toBe(true)}
 expect(await page.locator('#accentToggle').count()).toBe(1);expect(await page.locator('#schoolAnswer').count()).toBe(1);await prove(page,p);await cx.close();
});
