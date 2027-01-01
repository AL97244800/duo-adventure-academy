const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-03',key='academy-preview:'+ns+':play:academy-game04',id='tenir|infinitif passé|0';
const fixture={schema:2,world:null,level:0,money:15,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program:{verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'}}};
async function setup(page){
 const errors=[],network=[],html=renderPreview({namespace:ns});page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',r=>r.request().url().endsWith('/d49-layout-audit.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):(network.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,fixture})=>{window.__ACADEMY_MENU44__=true;window.__ACADEMY_CORRECTION47__=true;window.__ACADEMY_WORKSPACE49__=true;if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(fixture));if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04','SENTINEL_FICTIF')},{key,fixture});
 await page.goto('/d49-layout-audit.html');await page.locator('#homePlay').click();await page.locator('#noki').click();
 await expect(page.locator('#study35Activities')).toBeVisible();return {errors,network}
}
const measure=page=>page.evaluate(()=>{
 const sec=document.querySelector('#schoolPanel section'),win=[innerWidth,innerHeight],r=sec.getBoundingClientRect();
 function rect(id){const e=document.getElementById(id);if(!e||!e.getClientRects().length)return null;const p=e.getBoundingClientRect(),x=p.x+p.width/2,y=p.y+p.height/2,within=p.x>=-1&&p.y>=-1&&p.right<=innerWidth+1&&p.bottom<=innerHeight+1&&p.x>=r.x-1&&p.y>=r.y-1&&p.right<=r.right+1&&p.bottom<=r.bottom+1;return {x:Math.round(p.x),y:Math.round(p.y),w:Math.round(p.width),h:Math.round(p.height),within,hit:e.contains(document.elementFromPoint(x,y))}}
 return {viewport:win,section:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),scrollH:sec.scrollHeight,scrollY:Math.round(sec.scrollTop),scrollW:sec.scrollWidth,clientW:sec.clientWidth},focus:document.activeElement?.id||document.activeElement?.tagName,view:document.querySelector('#schoolPanel').dataset.workspace49View,controls:Object.fromEntries(['schoolQuestion','schoolAnswer','schoolValidate','reward34Hint','reward34Correction','accentToggle','study35Activities','plumeStory','masteryProgress','schoolClose','schoolFeedback','workspace49Left','workspace49Right','workspace49Work','workspace49Overview','remediation48Panel','comparison47Panel'].map(k=>[k,rect(k)]))};
});
for(const [width,height,touch] of [[1365,632,false],[1366,768,false],[1920,1080,false],[768,1024,true],[1024,768,true],[390,844,true],[844,390,true],[568,320,true],[568,270,true],[320,568,true]])test('D49 candidate actual Academy '+width+'×'+height,async({browser})=>{
 const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
 try{const p=await ctx.newPage(),proof=await setup(p);
 let m=await measure(p);console.log('D49_ACCUEIL '+JSON.stringify(m));
 await p.locator('#study35Activities [data-study35=practice]').click();await expect(p.locator('#schoolQuestion')).toHaveAttribute('data-card-id',id);
 const practice=await measure(p);console.log('D49_PRACTICE '+JSON.stringify(practice));await p.screenshot({path:test.info().outputPath('practice.png')});
 await p.locator('#schoolAnswer').fill('être tenu');await p.locator('#schoolAnswer').press('Enter');
 const after=await measure(p);console.log('D49_ERROR '+JSON.stringify(after));await p.screenshot({path:test.info().outputPath('error.png')});
 expect(proof.errors).toEqual([]);expect(proof.network).toEqual([]);
 const s=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);expect(s.history[id].reward34).toMatchObject({misses:1,help:'none'});expect(s.money).toBe(15);expect(s.jan15State.events).toHaveLength(1);
 const core=['schoolQuestion','schoolAnswer','schoolValidate','reward34Hint','reward34Correction'];
 expect.soft(practice.view).toBe('question');expect.soft(practice.focus).toBe('schoolAnswer');
 for(const state of [practice,after]){for(const id of core){expect.soft(state.controls[id]?.within, id+' viewport '+state.viewport.join('×')).toBe(true);expect.soft(state.controls[id]?.hit,id+' hit '+state.viewport.join('×')).toBe(true)}expect.soft(state.section.scrollW).toBeLessThanOrEqual(state.section.clientW+1)}
 if(width>=900&&height>=520){expect.soft(practice.section.w).toBeGreaterThan(800);expect.soft(practice.controls.workspace49Right.x).toBeGreaterThan(practice.controls.workspace49Left.x+practice.controls.workspace49Left.w-2)}
 }finally{await ctx.close()}
});

test('D49 candidate workspace orientation and concentration preserve typed input, focusable controls and saved history',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 try{const p=await ctx.newPage(),proof=await setup(p);await p.locator('#study35Activities [data-study35=practice]').click();await expect(p.locator('#workspace49Work')).toBeVisible();
 await p.locator('#schoolAnswer').fill('être tenu');await p.locator('#workspace49Concentration').click();await expect(p.locator('#schoolAnswer')).toHaveValue('être tenu');await expect(p.locator('#schoolQuestion')).toHaveAttribute('data-card-id',id);
 await p.setViewportSize({width:844,height:390});await expect(p.locator('#schoolAnswer')).toHaveValue('être tenu');await expect(p.locator('#schoolQuestion')).toHaveAttribute('data-card-id',id);
 await p.setViewportSize({width:390,height:500});await expect(p.locator('#schoolAnswer')).toHaveValue('être tenu');
 for(const [name,value] of [['autocomplete','off'],['autocorrect','off'],['autocapitalize','none'],['spellcheck','false']])await expect(p.locator('#schoolAnswer')).toHaveAttribute(name,value);
 await p.locator('#schoolAnswer').press('Enter');let s=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);expect(s.jan15State.events).toHaveLength(1);expect(s.money).toBe(15);expect(s.history[id].reward34).toMatchObject({misses:1,help:'none'});
 await p.setViewportSize({width:390,height:844});await p.locator('#workspace49Concentration').click();await p.locator('#workspace49Back').click();await expect(p.locator('#workspace49Overview')).toBeVisible();await expect(p.locator('#study35Activities')).toBeVisible();s=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);expect(s.jan15State.events).toHaveLength(1);expect(s.history[id].reward34.misses).toBe(1);expect(s.owned).toEqual(['jump']);
 expect(proof.errors).toEqual([]);expect(proof.network).toEqual([])
 }finally{await ctx.close()}
});
