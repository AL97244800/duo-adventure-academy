const {test,expect}=require('@playwright/test');
test('B remappé ouvre la stèle sans clic fantôme sur son bouton Retour',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 try{
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install({time:new Date(2026,11,29,12)});await page.clock.pauseAt(new Date(2026,11,29,12,0,1));await page.goto('/');
 await page.locator('#touchLayout').selectOption('dpad');await page.locator('#touchAction-A').selectOption('w');
 await expect(page.locator('#touchAction-B')).toHaveValue('r');
 await page.locator('#homePlay').tap();await page.clock.runFor(250);
 const cdp=await ctx.newCDPSession(page),right=await page.locator('#touchDpad [data-k=d]').boundingBox(),available=page.locator('#runeInteract:not([hidden])');
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:right.x+right.width/2,y:right.y+right.height/2}]});
 try{for(let i=0;i<80&&await available.count()===0;i++)await page.clock.runFor(35)}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 await page.clock.runFor(80);await expect(available).toHaveCount(1);
 const b=page.locator('.touch-action-b'),rune=page.locator('#runeChoices');
 await expect(b).toHaveAttribute('data-k','r');await expect(b).toHaveAttribute('data-context-ready','true');await expect(rune).toBeHidden();
 // Observe the actual trusted compatibility touchstart after its pointerdown opens the dialog;
 // a separate touch on the dialog must remain unaffected.
 await page.evaluate(()=>{window.modalTouchProof=[];document.addEventListener('touchstart',e=>window.modalTouchProof.push({target:e.target.closest?.('button')?.id||e.target.closest?.('button')?.className||'',modalVisible:!!document.querySelector('#runeChoices').getClientRects().length,trusted:e.isTrusted,cancelable:e.cancelable,prevented:e.defaultPrevented}),{passive:false})});
 const box=await b.boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
 await expect(rune).toBeVisible();
 expect(await page.evaluate(()=>window.modalTouchProof.at(-1))).toMatchObject({target:expect.stringContaining('touch-action-b'),modalVisible:true,trusted:true,cancelable:true,prevented:true});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.clock.runFor(80);
 await expect(rune).toBeVisible();
 // The same coordinates under the opened modal are no longer a gameplay touch;
 // the deliberate modal tap must work normally.
 await page.locator('#runeClose').tap();await expect(rune).toBeHidden();
 expect(await page.evaluate(()=>window.modalTouchProof.at(-1))).toMatchObject({target:'runeClose',trusted:true,prevented:false});
 expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
