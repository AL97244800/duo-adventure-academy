const {test,expect}=require('@playwright/test');
test('opacité : vrai geste multitouch, boost temporaire, repos et désactivation sans changement de hitbox',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 try{const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('/?autoplay=1');
 const stick=p.locator('#virtualJoystick'),action=p.locator('.touch-action-b'),cdp=await ctx.newCDPSession(p),r=await stick.boundingBox(),b=await action.boundingBox();
 const op=(el)=>el.evaluate(n=>Number(getComputedStyle(n).opacity));const same=async()=>{expect(await stick.boundingBox()).toEqual(r);expect(await action.boundingBox()).toEqual(b)};
 const points=[{id:0,x:r.x+r.width*.8,y:r.y+r.height*.5},{id:1,x:b.x+b.width*.5,y:b.y+b.height*.5}];
 const hold=async()=>cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});const release=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await expect.poll(()=>op(stick)).toBeCloseTo(.3,1);await expect.poll(()=>op(action)).toBeCloseTo(.3,1);
 await hold();try{await expect(stick).toHaveClass(/held/);await expect(action).toHaveClass(/held/);await expect.poll(()=>op(stick)).toBeGreaterThanOrEqual(.79);await expect.poll(()=>op(action)).toBeGreaterThanOrEqual(.79);await same()}finally{await release()}
 await expect.poll(()=>op(stick)).toBeCloseTo(.3,1);await expect.poll(()=>op(action)).toBeCloseTo(.3,1);await same();
 await p.locator('#gameMenu').tap();await p.locator('#touchBoost').selectOption('off');await p.locator('#homePlay').tap();
 await hold();try{await expect(stick).toHaveClass(/held/);await expect(action).toHaveClass(/held/);expect(await op(stick)).toBeCloseTo(.3,1);expect(await op(action)).toBeCloseTo(.3,1);await same()}finally{await release()}
 await expect(stick).not.toHaveClass(/held/);await expect(action).not.toHaveClass(/held/);expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
