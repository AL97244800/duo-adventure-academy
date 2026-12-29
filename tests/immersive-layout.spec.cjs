const {test,expect}=require('@playwright/test');
async function geometry(page){return page.locator('#duo11>canvas').evaluate(c=>{const r=c.getBoundingClientRect(),k=Math.min(r.width/c.width,r.height/c.height);return {rect:[r.x,r.y,r.width,r.height],scene:[c.width*k,c.height*k],ratio:100*c.width*c.height*k*k/(innerWidth*innerHeight),buffer:[c.width,c.height]}})}
for(const [width,height] of [[1365,632],[1366,768],[1920,1080],[2560,1440]])test('Surface réelle PC '+width+'×'+height,async({page})=>{
 await page.setViewportSize({width,height});await page.goto('/?autoplay=1');
 const before=await geometry(page);expect(before.rect).toEqual([0,0,width,height]);expect(before.buffer).toEqual([800,460]);
 expect(before.ratio).toBeCloseTo(100*Math.min((width/height)/(800/460),(800/460)/(width/height)),1);
 expect(before.ratio).toBeGreaterThan(width===1365?80:85);
 await expect(page.locator('#controls')).toBeHidden();await expect(page.locator('body>h2')).toBeHidden();
 await page.locator('#gameMenu').click();await page.locator('#homeTouchControls').selectOption('show');await page.locator('#homePlay').click();await expect(page.locator('#controls')).toBeVisible();expect(await geometry(page)).toEqual(before);
 await page.locator('#gameMenu').click();await page.locator('#homeTouchControls').selectOption('auto');await page.locator('#homePlay').click();await expect(page.locator('#controls')).toBeHidden();
 await page.keyboard.down('d');await expect(page.locator('#runeInteract')).toBeVisible();await page.keyboard.up('d');
 expect(await geometry(page)).toEqual(before);console.log(width,height,before);
});
test('bascule tactile, clavier, réglage manuel, redimensionnement sans perte',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});try{
 const page=await ctx.newPage();await page.goto('/?autoplay=1');await expect(page.locator('#controls')).toBeVisible();const before=await geometry(page);
 await page.keyboard.press('f');await expect(page.locator('#controls')).toBeHidden();expect(await geometry(page)).toEqual(before);
 await page.locator('#gameMenu').tap();await expect(page.locator('#controls')).toBeVisible();await page.locator('#homeTouchControls').selectOption('hide');await page.locator('#homePlay').tap();await expect(page.locator('#controls')).toBeHidden();expect(await geometry(page)).toEqual(before);
 await page.locator('#gameMenu').tap();await page.locator('#homeTouchControls').selectOption('auto');await page.locator('#homePlay').tap();await expect(page.locator('#controls')).toBeVisible();
 await page.setViewportSize({width:390,height:844});const portrait=await geometry(page);expect(portrait.scene[0]).toBe(390);await expect(page.locator('#controls')).toBeVisible();
 await page.keyboard.press('f');await expect(page.locator('#controls')).toBeHidden();expect(await geometry(page)).toEqual(portrait);
 }finally{await ctx.close()}
});
test('ne pas retirer une commande pendant un geste capturé',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});try{
 const page=await ctx.newPage();await page.goto('/?autoplay=1');const button=page.locator('#virtualJoystick'),r=await button.boundingBox();
 const cdp=await ctx.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width*.85,y:r.y+r.height/2}]});
 await expect(button).toHaveClass(/held/);await page.keyboard.press('f');await expect(button).toBeVisible();await expect(button).toHaveClass(/held/);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await expect(button).toBeHidden();await expect(button).not.toHaveClass(/held/);
 }finally{await ctx.close()}
});
test('manette standard simulée : masque après action seulement, retrait restaure tactile',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});try{
 const page=await ctx.newPage();await page.addInitScript(()=>{window.simPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.simPad?[window.simPad]:[]})});
 await page.goto('/?autoplay=1');await expect(page.locator('#controls')).toBeVisible();const before=await geometry(page);
 await page.evaluate(()=>window.simPad={id:'Generic standard simulated',mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))});
 await page.waitForTimeout(150);await expect(page.locator('#controls')).toBeVisible();
 await page.evaluate(()=>window.simPad.axes[0]=.8);await expect(page.locator('#controls')).toBeHidden();expect(await geometry(page)).toEqual(before);
 await page.evaluate(()=>{window.simPad.mapping='';window.simPad.axes[0]=0;window.simPad.buttons[2].pressed=true});
 await expect(page.locator('#controls')).toBeVisible();expect(await geometry(page)).toEqual(before);
 await page.evaluate(()=>window.simPad=null);await expect(page.locator('#controls')).toBeVisible();expect(await geometry(page)).toEqual(before);
 }finally{await ctx.close()}
});

test('emplacement supérieur hors raccourcis et plancher, alternatif lorsque héros en hauteur',async({page})=>{
 await page.setViewportSize({width:1366,height:768});
 // Profil fictif possédant déjà la Plume : aucun dev ni changement de simulation.
 await page.addInitScript(()=>{if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04',JSON.stringify({schema:2,level:0,money:41,history:{},ore:{},art:{},forged:[],owned:['jump'],credited:[],rewards:[]}))});
 await page.clock.install({time:new Date(2026,11,28,12)});await page.clock.pauseAt(new Date(2026,11,28,12,0,1));await page.goto('/?autoplay=1');await page.clock.runFor(600);
 const before=await geometry(page),root=page.locator('#duo11');await expect(root).toHaveAttribute('data-context-edge','top');
 const boxes=await page.evaluate(()=>{const cue=document.querySelector('#keyboardHint[data-context-visible="true"],#message[data-context-visible="true"]'),r=cue.getBoundingClientRect(),h=document.querySelector('#h0').getBoundingClientRect(),bar=document.querySelector('#gameToolbar').getBoundingClientRect();return {cue:[r.x,r.y,r.right,r.bottom],hudRight:h.right,barLeft:bar.left}});
 expect(boxes.cue[0]).toBeGreaterThanOrEqual(boxes.hudRight);expect(boxes.cue[2]).toBeLessThanOrEqual(boxes.barLeft);expect(boxes.cue[3]).toBeLessThan(150);
 await page.keyboard.down('d');await page.clock.runFor(350);await page.keyboard.up('d');
 await page.keyboard.press('w');await page.clock.runFor(280);await page.keyboard.press('w');await page.clock.runFor(240);
 await expect(root).toHaveAttribute('data-context-edge','bottom');
 const cue=page.locator('#keyboardHint[data-context-visible="true"],#message[data-context-visible="true"]');await expect(cue).toHaveCount(1);expect((await cue.boundingBox()).y).toBeGreaterThan(600);expect(await geometry(page)).toEqual(before);
 await page.clock.runFor(1500);await expect(root).toHaveAttribute('data-context-edge','top');expect(await geometry(page)).toEqual(before);
});
