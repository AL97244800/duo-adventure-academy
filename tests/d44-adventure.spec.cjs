const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-03',key='academy-preview:'+ns+':play:academy-game04';
const old=['academy-game04','academy-preview:conjugaison-defis-academie-02:play:academy-game04'];
let html;test.beforeAll(()=>{html=renderPreview({namespace:ns})});
const fixture={schema:2,world:null,level:0,money:57,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{'tenir|passé simple|0':{ok:true,tries:1,errors:0,independent:true,jan15Practice:true,jan15Autonomous:true}},jan15State:{events:[{cardId:'tenir|passé simple|0',day:'2026-12-31',outcome:'autonomous',mode:'practice',rule:null}],seen:['tenir|passé simple|0']}};
async function open(page,{touch=false,flag=true,pad=false}={}){
 const errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().includes('/d44-hud.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.request().url().startsWith('http://127.0.0.1:8080/')?r.continue():(network.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,old,fixture,flag,pad})=>{window.__ACADEMY_MENU44__=flag;for(const k of old)if(!localStorage.getItem(k))localStorage.setItem(k,'FAUX D44');if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(fixture));if(pad){window.pad=Array.from({length:17},()=>({pressed:false}));Object.defineProperty(navigator,'getGamepads',{value:()=>[{id:'Manette fictive',mapping:'standard',buttons:window.pad,axes:[0,0]}]})}},{key,old,fixture,flag,pad});
 await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});await page.clock.pauseAt(new Date('2027-01-01T12:00:01Z'));await page.goto('/d44-hud.html?autoplay=1');await page.clock.runFor(250);
 return {errors,network};
}
async function snap(page){return page.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(k))},key)}
const physical=s=>({tick:s.world.tick,hero:s.world.hero,enemies:s.world.enemies,shots:s.world.shots,boss:s.world.boss,money:s.money,owned:s.owned,history:s.history,jan15State:s.jan15State,study35State:s.study35State,context42State:s.context42State,diagnostic42State:s.diagnostic42State});
async function clean(page,proof){expect(proof.errors).toEqual([]);expect(proof.network).toEqual([]);expect(await page.evaluate(ks=>ks.every(k=>localStorage.getItem(k)==='FAUX D44'),old)).toBe(true)}
const scene=page=>page.locator('#duo11>canvas').evaluate(c=>{const r=c.getBoundingClientRect();return [r.x,r.y,r.width,r.height]});
for(const [width,height,touch] of [[1365,632,false],[1366,768,false],[1920,1080,false],[390,844,true],[320,568,true],[844,390,true],[568,320,true],[1024,768,true]])test('D44 HUD stable : '+width+'×'+height,async({browser})=>{
 const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
 try{
 const p=await ctx.newPage(),proof=await open(p,{touch});
 const ids=await p.locator('#gameToolbar button:visible').evaluateAll(bs=>bs.map(b=>b.id));
 expect(ids).toEqual(['worldMap','noki','inventory','gameMenu']);
 for(const id of ids){const data=await p.locator('#'+id).evaluate(e=>{const r=e.getBoundingClientRect();return {w:r.width,h:r.height,within:r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}});expect(data.w,id).toBeGreaterThanOrEqual(44);expect(data.h,id).toBeGreaterThanOrEqual(44);expect(data.within,id).toBe(true);expect(data.hit,id).toBe(true)}
 const initial=await scene(p);
 await p.locator('#worldMap').click();await expect(p.locator('#forestChart')).toBeVisible();await expect(p.locator('#gameToolbar')).toHaveJSProperty('inert',true);let before=physical(await snap(p));await p.keyboard.down('d');await p.clock.runFor(1500);await p.keyboard.up('d');expect(physical(await snap(p))).toEqual(before);await p.locator('#collectionClose').click();
 await p.locator('#inventory').click();await expect(p.locator('#collectionTitle')).toContainText('Inventaire');await p.locator('#collectionClose').click();
 await p.locator('#noki').click();await expect(p.locator('#schoolPanel')).toBeVisible();await expect(p.locator('#gameToolbar')).toHaveJSProperty('inert',true);before=physical(await snap(p));await p.keyboard.down('d');await p.clock.runFor(1200);await p.keyboard.up('d');expect(physical(await snap(p))).toEqual(before);await p.locator('#schoolClose').click();
 await p.locator('#gameMenu').click();await expect(p.locator('#academyHome')).toBeVisible();await expect(p.locator('#gameToolbar')).toHaveJSProperty('inert',true);before=physical(await snap(p));await p.clock.runFor(1000);expect(physical(await snap(p))).toEqual(before);await p.locator('#homePlay').click();await expect(p.locator('#gameToolbar')).toHaveJSProperty('inert',false);expect(await scene(p)).toEqual(initial);
 const saved=await snap(p);expect(saved.owned).toEqual(fixture.owned);expect(saved.money).toBe(fixture.money);expect(saved.history['tenir|passé simple|0'].independent).toBe(true);expect(saved.jan15State.events).toEqual(fixture.jan15State.events);await clean(p,proof);
 }finally{await ctx.close()}
});
test('D44 clavier / manette standard simulée : journal, focus et retour',async({page})=>{
 const proof=await open(page,{pad:true});await page.bringToFront();
 await page.keyboard.press('j');await expect(page.locator('#journalPanel')).toBeVisible();await expect(page.locator('#journalClose')).toBeFocused();await expect(page.locator('#gameToolbar')).toHaveJSProperty('inert',true);await page.keyboard.press('Tab');expect(await page.locator('#journalPanel').evaluate(e=>e.contains(document.activeElement))).toBe(true);await page.keyboard.press('Escape');await expect(page.locator('#journalPanel')).toBeHidden();
 const press=async i=>{await page.evaluate(i=>window.pad[i].pressed=true,i);await page.clock.runFor(120);await page.evaluate(i=>window.pad[i].pressed=false,i);await page.clock.runFor(120)};
 await press(4);await expect(page.locator('#collectionPanel')).toBeVisible();await expect(page.locator('[data-grimoire-tab=inventory]')).toBeFocused();await press(5);await expect(page.locator('[data-grimoire-tab=powers]')).toBeFocused();await press(0);await expect(page.locator('#collectionPanel')).toBeHidden();
 await press(9);await expect(page.locator('#academyHome')).toBeVisible();await press(0);await expect(page.locator('#academyHome')).toBeHidden();await clean(page,proof);
});
test('D44 non marqué : ancien HUD inchangé',async({page})=>{
 const proof=await open(page,{flag:false});
 await expect(page.locator('#journal')).toBeVisible();expect(await page.locator('#gameToolbar button:visible').evaluateAll(bs=>bs.map(b=>b.id).sort())).toEqual(['gameMenu','inventory','journal','noki','worldMap']);await clean(page,proof);
});

test('D44 tactile : interaction contextuelle reste accessible et ne zoome pas',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 try{
 const page=await ctx.newPage(),proof=await open(page,{touch:true});const rect=await scene(page),stick=await page.locator('#virtualJoystick').boundingBox(),cdp=await ctx.newCDPSession(page),exam=page.locator('#runeInteract'),action=page.locator('#controls .pad.action [data-k=r]');
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:stick.x+stick.width*.85,y:stick.y+stick.height*.5}]});
 try{for(let i=0;i<80&&await exam.getAttribute('hidden')!==null;i++)await page.clock.runFor(35)}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
 await page.clock.runFor(50);await expect(action).toHaveAttribute('data-context-ready','true');await expect(exam).toBeHidden();await expect(page.locator('#worldMap')).toBeVisible();expect(await scene(page)).toEqual(rect);
 await action.tap();await expect(page.locator('#runeChoices')).toBeVisible();await page.locator('#runeClose').tap();await page.clock.runFor(100);
 await page.keyboard.press('f');await page.clock.runFor(50);await expect(exam).toBeVisible();await expect(page.locator('#journal')).toBeHidden();await expect(page.locator('#worldMap')).toBeVisible();expect(await scene(page)).toEqual(rect);
 await page.keyboard.press('r');await expect(page.locator('#runeChoices')).toBeVisible();await page.locator('#runeClose').click();await clean(page,proof);
 }finally{await ctx.close()}
});
