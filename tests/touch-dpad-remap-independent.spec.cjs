const {available}=require('./hud-test-helpers.cjs');
const {test,expect}=require('@playwright/test');
// Independent integration proof: choose the alternate real controls, exchange two
// button assignments via the settings UI, then make the actual mapped gestures.
test('Croix tactile et boutons réassignés : vrai déplacement, vraie interaction et saut',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 try{
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install({time:new Date(2026,11,29,12)});await page.clock.pauseAt(new Date(2026,11,29,12,0,1));await page.goto('/');
 await page.locator('#touchLayout').selectOption('dpad');
 await page.locator('#touchAction-A').selectOption('w');
 await expect(page.locator('#touchAction-B')).toHaveValue('r');
 await page.locator('#homePlay').tap();await page.clock.runFor(600);
 await expect(page.locator('#virtualJoystick')).toBeHidden();await expect(page.locator('#touchDpad')).toBeVisible();
 const hero=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world.hero});
 const start=await hero();
 const right=page.locator('#touchDpad [data-k=d]'),r=await right.boundingBox();const cdp=await ctx.newCDPSession(page);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});
 try{await expect(right).toHaveClass(/held/);for(let i=0;i<80&& (await available(page).count())===0;i++)await page.clock.runFor(50)}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 await expect(available(page)).toHaveCount(1);await page.clock.runFor(100);expect((await hero()).x).toBeGreaterThan(start.x+20);
 await expect(page.locator('#controls .touch-action-a')).toHaveAttribute('data-k','w');await expect(page.locator('#controls .touch-action-b')).toHaveAttribute('data-k','r');
 await page.locator('#controls .touch-action-b').tap();await page.clock.runFor(100);await expect(page.locator('#runeChoices')).toBeVisible();await page.locator('#runeClose').tap();await page.clock.runFor(500);
 const floor=await hero();
 await page.locator('#controls .touch-action-a').tap();await page.clock.runFor(120);expect((await hero()).y).toBeLessThan(floor.y-20);
 expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
