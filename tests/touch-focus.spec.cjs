const {test,expect}=require('@playwright/test');
test('un geste accepté ne vole pas le focus ; un vrai départ du jeu libère touches et pointeurs',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});try{
 const page=await ctx.newPage();await page.clock.install({time:new Date(2026,11,29,12)});await page.clock.pauseAt(new Date(2026,11,29,12,0,1));await page.goto('/?autoplay=1');await page.clock.runFor(250);
 const cdp=await ctx.newCDPSession(page),stick=page.locator('#virtualJoystick'),canvas=page.locator('#duo11 > canvas').first(),menu=page.locator('#gameMenu');
 const snap=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world.hero});
 await canvas.focus();await expect(canvas).toBeFocused();
 // Observe the actual native touchstart AFTER the game's non-passive listener.
 await page.evaluate(()=>{window.touchResult=[];window.addEventListener('touchstart',e=>window.touchResult.push({trusted:e.isTrusted,cancelable:e.cancelable,prevented:e.defaultPrevented}),{passive:false})});
 const b=await stick.boundingBox(),point={id:1,x:b.x+b.width*.85,y:b.y+b.height*.5};
 const initial=await snap();
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await page.clock.runFor(100);
 await expect(stick).toHaveClass(/held/);await expect(canvas).toBeFocused();
 expect(await page.evaluate(()=>window.touchResult)).toEqual([{trusted:true,cancelable:true,prevented:true}]);
 expect((await snap()).x).toBeGreaterThan(initial.x+10);
 // A real focus departure is still an interruption, even with an active pointer.
 await menu.focus();await expect(menu).toBeFocused();await expect(stick).not.toHaveClass(/held/);
 await page.clock.runFor(350);const stopped=await snap();await page.clock.runFor(250);
 expect(Math.abs((await snap()).x-stopped.x)).toBeLessThan(3);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 // Keyboard-held movement still clears on canvas blur too.
 await canvas.focus();await page.keyboard.down('d');await page.clock.runFor(120);const moving=await snap();expect(moving.x).toBeGreaterThan(stopped.x+10);
 await menu.focus();await page.clock.runFor(350);const keyStopped=await snap();await page.clock.runFor(250);
 expect(Math.abs((await snap()).x-keyStopped.x)).toBeLessThan(3);await page.keyboard.up('d');
 }finally{await ctx.close()}
});
