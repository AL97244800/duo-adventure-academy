const {test,expect}=require('@playwright/test');
// The deterministic assertions are independent of cloud CPU contention.
test.setTimeout(90000);
// Fixed-step simulation; checks action is consumed within 1–2 physics ticks.
// This is NOT a wall-clock/device-latency benchmark.
test('HUD stable au repos, commandes clavier prises en compte sur les premiers ticks',async({page})=>{
 await page.clock.install({time:new Date('2026-12-29T15:00:00')});
 await page.clock.pauseAt(new Date('2026-12-29T15:00:01'));
 await page.goto('/?autoplay=1');await page.clock.runFor(300);
 await page.locator('#duo11 > canvas').first().focus();
 const state=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world.hero});
 await page.evaluate(()=>{window.mutations={hud:0,score:0,examiner:0};for(const [id,key] of [['h0','hud'],['score','score'],['runeInteract','examiner']])new MutationObserver(records=>window.mutations[key]+=records.length).observe(document.getElementById(id),{childList:true,subtree:true,attributes:true,characterData:true})});
 await page.clock.runFor(900);
 expect(await page.evaluate(()=>window.mutations)).toEqual({hud:0,score:0,examiner:0});
 const idle=await state();
 await page.keyboard.down('d');await page.clock.runFor(34);const start=await state();expect(start.x).toBeGreaterThan(idle.x+1);expect(start.face).toBe(1);
 await page.clock.runFor(180);
 await page.keyboard.up('d');await page.keyboard.down('a');await page.clock.runFor(34);
 const left=await state();expect(left.face).toBe(-1);expect(left.vx).toBeLessThan(0);
 await page.keyboard.up('a');await page.clock.runFor(350);
 const grounded=await state();expect(grounded.ground).toBe(true);
 await page.keyboard.down('w');await page.keyboard.down('f');await page.clock.runFor(34);
 const jumped=await state();expect(jumped.y).toBeLessThan(grounded.y-2);expect(jumped.slash).toBeGreaterThan(0);
 await page.keyboard.up('w');await page.keyboard.up('f');await page.clock.runFor(1000);
 // A real dash changes the energy gauge, and the cache must not swallow updates.
 await page.keyboard.down('g');await page.clock.runFor(34);await page.keyboard.up('g');
 expect(await page.evaluate(()=>window.mutations.hud)).toBeGreaterThan(0);
});

test('joystick, B/Y simultanés et inversion pris en compte sans attendre le lissage caméra',async({browser})=>{
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 try{
 const page=await context.newPage();await page.clock.install({time:new Date('2026-12-29T15:00:00')});await page.clock.pauseAt(new Date('2026-12-29T15:00:01'));
 await page.goto('/?autoplay=1');await page.clock.runFor(300);
 const cdp=await context.newCDPSession(page),state=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world.hero});
 await page.locator('#duo11 > canvas').first().focus();
 const coords=async(s,fx,id)=>{const b=await page.locator(s).boundingBox();return {x:b.x+b.width*fx,y:b.y+b.height*.5,id}};
 const right=await coords('#virtualJoystick',.85,1), left=await coords('#virtualJoystick',.15,1);
 const b=await coords('.touch-action-b',.5,2), y=await coords('.touch-action-y',.5,3);
 const idle=await state();
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[right]});await page.clock.runFor(34);
 const start=await state();expect(start.x).toBeGreaterThan(idle.x+1);
 await page.clock.runFor(180);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[left]});await page.clock.runFor(34);
 const reverse=await state();expect(reverse.face).toBe(-1);expect(reverse.vx).toBeLessThan(0);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.clock.runFor(300);
 const grounded=await state();expect(grounded.ground).toBe(true);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[b,y]});await page.clock.runFor(34);
 const jumped=await state();expect(jumped.y).toBeLessThan(grounded.y-2);expect(jumped.slash).toBeGreaterThan(0);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
 }finally{await context.close()}
});

test('tap directionnel terminé entre deux ticks : une impulsion non ambiguë, jamais après annulation',async({browser})=>{
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 try{
 const page=await context.newPage();await page.clock.install({time:new Date('2026-12-29T15:00:00')});await page.clock.pauseAt(new Date('2026-12-29T15:00:01'));
 await page.goto('/?autoplay=1');await page.clock.runFor(300);
 const cdp=await context.newCDPSession(page),state=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world.hero});
 const canvas=page.locator('#duo11 > canvas').first();await canvas.focus();
 const point=await page.locator('#virtualJoystick').boundingBox().then(b=>({x:b.x+b.width*.85,y:b.y+b.height*.5,id:1}));
 const start=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
 const end=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const before=await state();
 // Browser-native simulated events, with no simulation tick between start/end.
 await start();await end();await page.clock.runFor(34);
 const fired=await state();expect(fired.x).toBeGreaterThan(before.x+1);expect(fired.vx).toBeGreaterThan(0);
 await page.clock.runFor(500);let still=await state();await page.clock.runFor(170);expect(Math.abs((await state()).x-still.x)).toBeLessThan(.01);
 // Genuine CDP cancel before next tick cannot enqueue a movement.
 still=await state();await start();await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await page.clock.runFor(34);expect(Math.abs((await state()).x-still.x)).toBeLessThan(.01);
 // Explicit simulated orientation reset preserves the existing cancellation contract.
 still=await state();await start();await page.evaluate(()=>window.dispatchEvent(new Event('orientationchange')));await end();await page.clock.runFor(34);expect(Math.abs((await state()).x-still.x)).toBeLessThan(.01);
 // A real focus departure clears a pending direction too.
 await canvas.focus();still=await state();await start();await page.locator('#gameMenu').focus();await end();await page.clock.runFor(34);expect(Math.abs((await state()).x-still.x)).toBeLessThan(.01);
 // Keyboard short tap follows the same contract; opposing taps are ambiguous.
 await canvas.focus();still=await state();await page.keyboard.down('d');await page.keyboard.up('d');await page.clock.runFor(34);expect((await state()).x).toBeGreaterThan(still.x+1);
 await page.clock.runFor(500);still=await state();await page.keyboard.down('a');await page.keyboard.down('d');await page.keyboard.up('a');await page.keyboard.up('d');await page.clock.runFor(34);expect(Math.abs((await state()).x-still.x)).toBeLessThan(.01);
 // A maintained source wins over the brief opposing tap.
 await page.keyboard.down('a');await page.keyboard.down('d');await page.keyboard.up('d');await page.clock.runFor(34);expect((await state()).vx).toBeLessThan(0);await page.keyboard.up('a');
 }finally{await context.close()}
});
