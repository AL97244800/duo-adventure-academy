const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-03',key='academy-preview:'+ns+':play:academy-game04',id='tenir|infinitif passé|0';
const fixture={schema:2,world:null,level:0,money:15,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program:{verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'}}};
async function setup(page){
 const errors=[],network=[],html=renderPreview({namespace:ns});page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',r=>r.request().url().endsWith('/d49-layout-audit.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):(network.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,fixture})=>{window.__ACADEMY_MENU44__=true;window.__ACADEMY_CORRECTION47__=true;if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(fixture));if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04','SENTINEL_FICTIF')},{key,fixture});
 await page.goto('/d49-layout-audit.html');await page.locator('#homePlay').click();await page.locator('#noki').click();
 await expect(page.locator('#study35Activities')).toBeVisible();return {errors,network}
}
const measure=page=>page.evaluate(()=>{
 const sec=document.querySelector('#schoolPanel section'),win=[innerWidth,innerHeight],r=sec.getBoundingClientRect();
 function rect(id){const e=document.getElementById(id);if(!e||!e.getClientRects().length)return null;const p=e.getBoundingClientRect(),x=p.x+p.width/2,y=p.y+p.height/2,within=p.x>=-1&&p.y>=-1&&p.right<=innerWidth+1&&p.bottom<=innerHeight+1&&p.x>=r.x-1&&p.y>=r.y-1&&p.right<=r.right+1&&p.bottom<=r.bottom+1;return {x:Math.round(p.x),y:Math.round(p.y),w:Math.round(p.width),h:Math.round(p.height),within,hit:e.contains(document.elementFromPoint(x,y))}}
 return {viewport:win,section:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),scrollH:sec.scrollHeight,scrollY:Math.round(sec.scrollTop),scrollW:sec.scrollWidth,clientW:sec.clientWidth},focus:document.activeElement?.id||document.activeElement?.tagName,controls:Object.fromEntries(['schoolQuestion','schoolAnswer','schoolValidate','reward34Hint','reward34Correction','accentToggle','study35Activities','plumeStory','masteryProgress','schoolClose','schoolFeedback','remediation48Panel','comparison47Panel'].map(k=>[k,rect(k)]))};
});
for(const [width,height,touch] of [[1365,632,false],[1366,768,false],[1920,1080,false],[768,1024,true],[1024,768,true],[390,844,true],[844,390,true],[568,320,true]])test('D49 baseline actual Academy '+width+'×'+height,async({browser})=>{
 const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
 try{const p=await ctx.newPage(),proof=await setup(p);
 let m=await measure(p);console.log('D49_ACCUEIL '+JSON.stringify(m));
 await p.locator('#study35Activities [data-study35=practice]').click();await expect(p.locator('#schoolQuestion')).toHaveAttribute('data-card-id',id);
 m=await measure(p);console.log('D49_PRACTICE '+JSON.stringify(m));await p.screenshot({path:test.info().outputPath('practice.png')});
 await p.locator('#schoolAnswer').fill('être tenu');await p.locator('#schoolValidate').click();
 m=await measure(p);console.log('D49_ERROR '+JSON.stringify(m));await p.screenshot({path:test.info().outputPath('error.png')});
 expect(proof.errors).toEqual([]);expect(proof.network).toEqual([]);
 const s=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);expect(s.history[id].reward34).toMatchObject({misses:1,help:'none'});expect(s.money).toBe(15)
 }finally{await ctx.close()}
});
