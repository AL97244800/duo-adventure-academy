const {available}=require('./hud-test-helpers.cjs');
const {test,expect}=require('@playwright/test');
test('joystick, B/Y simultanés, double saut, annulation et orientation sans touche bloquée',async({browser})=>{
 test.setTimeout(90000);
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 try{
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04',JSON.stringify({schema:2,level:0,money:41,history:{},ore:{},art:{},forged:[],owned:['jump'],credited:[],rewards:[]}))});
 await page.clock.install({time:new Date(2026,11,29,12)});await page.clock.pauseAt(new Date(2026,11,29,12,0,1));await page.goto('/?autoplay=1');await page.clock.runFor(250);
 const stick=page.locator('#virtualJoystick');await expect(stick).toBeVisible();await expect(page.locator('#touchDpad')).toBeHidden();
 const cdp=await ctx.newCDPSession(page),point=async(sel,id,dx=.5,dy=.5)=>{const r=await page.locator(sel).boundingBox();return {id,x:r.x+r.width*dx,y:r.y+r.height*dy}};
 const event=(type,touchPoints=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});const snap=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world.hero});
 const start=await snap(),right=await point('#virtualJoystick',1,.85),jump=await point('.touch-action-b',2),attack=await point('.touch-action-y',3);
 await event('touchStart',[right]);await page.clock.runFor(100);await event('touchStart',[right,jump,attack]);await page.clock.runFor(120);
 await expect(stick).toHaveClass(/held/);await expect(page.locator('.touch-action-b')).toHaveClass(/held/);await expect(page.locator('.touch-action-y')).toHaveClass(/held/);
 const first=await snap();expect(first.x).toBeGreaterThan(start.x+15);expect(first.y).toBeLessThan(start.y-25);expect(first.jumps).toBe(1);expect(first.slash).toBeGreaterThan(0);
 await event('touchEnd');await page.clock.runFor(80);await event('touchStart',[right,jump]);await page.clock.runFor(100);const second=await snap();expect(second.jumps).toBe(2);expect(second.x).toBeGreaterThan(first.x);expect(second.y).toBeLessThan(first.y-20);
 await event('touchCancel');await page.clock.runFor(300);const stopped=await snap();await page.clock.runFor(300);const later=await snap();expect(Math.abs(later.x-stopped.x)).toBeLessThan(3);await expect(stick).not.toHaveClass(/held/);
 await page.clock.runFor(1200);
 const left=await point('#virtualJoystick',4,.15);await event('touchStart',[left]);await page.clock.runFor(100);await page.setViewportSize({width:390,height:844});await page.clock.runFor(500);await expect(stick).not.toHaveClass(/held/);const rotated=await snap();await page.clock.runFor(250);expect(Math.abs((await snap()).x-rotated.x)).toBeLessThan(3);await event('touchEnd');
 expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
test('A interagit, X effectue la ruée, croix alternative et sources simultanées',async({browser})=>{
 test.setTimeout(90000);
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});try{
 const page=await ctx.newPage();await page.clock.install({time:new Date(2026,11,29,12)});await page.clock.pauseAt(new Date(2026,11,29,12,0,1));await page.goto('/?autoplay=1');await page.clock.runFor(300);const cdp=await ctx.newCDPSession(page);
 const center=async(sel,id=1,dx=.5,dy=.5)=>{const r=await page.locator(sel).boundingBox();return {id,x:r.x+r.width*dx,y:r.y+r.height*dy}};const ev=(type,touchPoints=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 const snap=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world.hero});
 // Real input changes position; press A only when actual landmark is reachable.
 await ev('touchStart',[await center('#virtualJoystick',1,.85)]);for(let i=0;i<30&&(await available(page).count())===0;i++)await page.clock.runFor(50);await ev('touchEnd');await expect(available(page)).toHaveCount(1);
 await page.locator('.touch-action-a').tap();await expect(page.locator('#runeChoices')).toBeVisible();await page.locator('#runeClose').tap();await page.clock.runFor(200);
 await ev('touchStart',[await center('#virtualJoystick',1,.85)]);for(let i=0;i<60&&(await snap()).x+13<232;i++)await page.clock.runFor(25);await ev('touchEnd');await page.clock.runFor(50);await expect(available(page)).toHaveCount(0);await page.locator('.touch-action-a').tap();await page.clock.runFor(80);await expect(page.locator('#message')).toContainText('Lys');
 const before=await snap();await page.locator('.touch-action-x').tap();await page.clock.runFor(100);expect((await snap()).x).toBeGreaterThan(before.x+30);await page.clock.runFor(1000);
 // Fixture switches layout through the public preference event. Actual
 // settings controls/persistence are covered in the settings test suite.
 await page.evaluate(()=>{const root=document.querySelector('#duo11');root.dataset.touchLayout='dpad';root.dispatchEvent(new CustomEvent('academy-touch-preferences'))});
 await expect(page.locator('#touchDpad')).toBeVisible();await expect(page.locator('#virtualJoystick')).toBeHidden();
 // Simultaneous key and touch for the same direction: releasing touch must
 // not cancel a key still depressed, nor leave it blocked after keyup.
 await ev('touchStart',[await center('#touchDpad [data-k=a]')]);await page.clock.runFor(70);await page.keyboard.down('a');await ev('touchEnd');const p=await snap();await page.clock.runFor(170);expect((await snap()).x).toBeLessThan(p.x-15);await page.keyboard.up('a');await page.clock.runFor(300);const q=await snap();await page.clock.runFor(250);expect(Math.abs((await snap()).x-q.x)).toBeLessThan(3);
 }finally{await ctx.close()}
});
