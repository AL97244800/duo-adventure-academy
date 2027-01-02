const {test,expect}=require('@playwright/test');
test.setTimeout(90000); // Shared CPU: keep interaction and geometry assertions intact.
const ctxSize=[{width:390,height:844},{width:667,height:375},{width:568,height:320}];
const rect=page=>page.locator('#duo11>canvas').evaluate(e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]});
for(const viewport of ctxSize)test('HUD compact forêt, accès tactile et repli clavier '+viewport.width+'×'+viewport.height,async({browser})=>{
 const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});
 try{
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.clock.install({time:new Date(2026,11,29,12)});await p.clock.pauseAt(new Date(2026,11,29,12,0,1));await p.goto('/');await p.locator('#homePlay').tap();await p.clock.runFor(250);
 const root=p.locator('#duo11');await expect(p.locator('#h0')).not.toContainText('J1');await expect(root).toHaveAttribute('data-compact-controls','true');
 expect(await p.locator('#gameToolbar button:visible').evaluateAll(bs=>bs.map(b=>b.id).sort())).toEqual(['gameMenu','inventory','noki']);
 const scene=await rect(p);
 await p.locator('#inventory').tap();await p.locator('[data-grimoire-tab=map]').tap();await expect(p.locator('#forestChart')).toBeVisible();
 await p.locator('[data-grimoire-tab=journal]').tap();await expect(p.locator('#questText')).toBeVisible();await p.locator('#collectionClose').tap();
 await p.locator('#gameMenu').tap();await expect(p.locator('#nalParentButton')).toBeVisible();await p.locator('#homeProfiles').tap();await expect(p.locator('#profilePanel')).toBeVisible();await p.locator('#profileClose').tap();await p.locator('#homePlay').tap();await p.clock.runFor(100);
 const stick=await p.locator('#virtualJoystick').boundingBox(),cdp=await ctx.newCDPSession(p),r=p.locator('#runeInteract'),a=p.locator('#controls .pad.action [data-k=r]');
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:stick.x+stick.width*.85,y:stick.y+stick.height*.5}]});
 try{for(let i=0;i<80&&await r.getAttribute('hidden')!==null;i++)await p.clock.runFor(35)}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
 await p.clock.runFor(50);await expect(r).toBeHidden();await expect(a).toHaveAttribute('data-context-ready','true');await expect(a).toContainText('Examiner');const box=await a.boundingBox();expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);expect(await a.evaluate(e=>{let r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})).toBe(true);
 expect(await rect(p)).toEqual(scene);
 await a.tap();await expect(p.locator('#runeChoices')).toBeVisible();await p.locator('#runeClose').tap();await p.clock.runFor(100);
 // Keyboard use exposes the original context button again; no loss of keyboard/souris fallback.
 await p.keyboard.press('f');await p.clock.runFor(50);await expect(root).toHaveAttribute('data-compact-controls','false');await expect(r).toBeVisible();await expect(p.locator('#journal')).toBeVisible();
 await p.keyboard.press('r');await expect(p.locator('#runeChoices')).toBeVisible();await p.locator('#runeClose').tap();await p.clock.runFor(50);expect(await rect(p)).toEqual(scene);
 await p.keyboard.press('f');await p.clock.runFor(50);const fallback=await r.boundingBox();expect(fallback).toBeTruthy();
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:fallback.x+fallback.width/2,y:fallback.y+fallback.height/2}]});
 try{await p.clock.runFor(150);await expect(r).toBeVisible()}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
 await expect(p.locator('#runeChoices')).toBeVisible();await p.locator('#runeClose').tap();await p.clock.runFor(50);await expect(root).toHaveAttribute('data-compact-controls','true');expect(await rect(p)).toEqual(scene);
 await p.locator('#gameMenu').tap();await p.locator('#homeTouchControls').selectOption('hide');await p.locator('#homePlay').tap();await p.clock.runFor(100);
 await expect(root).toHaveAttribute('data-compact-controls','false');await expect(r).toBeVisible();await expect(a).toBeHidden();expect(await rect(p)).toEqual(scene);
 await r.tap();await expect(p.locator('#runeChoices')).toBeVisible();await p.locator('#runeClose').tap();

 expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
