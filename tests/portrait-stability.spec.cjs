const {available}=require('./hud-test-helpers.cjs');
const {test,expect}=require('@playwright/test');
async function geometry(page){return page.locator('#duo11 > canvas').evaluate(c=>{const r=c.getBoundingClientRect(),s=Math.min(r.width/c.width,r.height/c.height);return {canvas:[r.x,r.y,r.width,r.height],real:[r.x+(r.width-c.width*s)/2,r.y+(r.height-c.height*s)/2,c.width*s,c.height*s],scale:s}})}
for(const viewport of [{width:390,height:844},{width:320,height:568},{width:844,height:390}])test(`surface tactile constante ${viewport.width}×${viewport.height} avec Examiner`,async({browser})=>{
 const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});
 try{
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.clock.install({time:new Date(2026,11,28,12)});await page.clock.pauseAt(new Date(2026,11,28,12,0,1));await page.goto('/');await page.locator('#homePlay').tap();await page.clock.runFor(300);
 const exam=page.locator('#runeInteract'),action=page.locator('#controls .pad.action [data-k=r]');await expect(exam).toBeHidden();await exam.evaluate(e=>e.focus());expect(await exam.evaluate(e=>document.activeElement===e)).toBe(false);
 const before=await geometry(page),cdp=await ctx.newCDPSession(page),hold = async(key,visible)=>{const r=await page.locator('#virtualJoystick').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width*(key==='a'?.15:key==='d'?.85:.5),y:r.y+r.height*(key==='s'?.85:.5)}]});try{
   // Keep the genuine pointer captured while advancing physics deterministically
   // so slow CPU cannot turn a 5s wall timeout into a false regression.
   for(let i=0;i<80&&((await available(page).count())===1)!==visible;i++)await page.clock.runFor(50);
   expect((await available(page).count())===1).toBe(visible);await expect(exam).toBeHidden();
  }finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}};
 await hold('d',true);expect(await geometry(page)).toEqual(before);
 expect((await action.boundingBox()).height).toBeGreaterThanOrEqual(44);expect((await action.boundingBox()).width).toBeGreaterThanOrEqual(44);
 await hold('a',false);expect(await geometry(page)).toEqual(before);
 await page.evaluate(()=>{document.querySelector('#saveStatus').textContent='Sauvegarde temporairement indisponible : conserve ton aventure par export de fichier. '.repeat(5);document.querySelector('#message').textContent='Une longue indication reste entièrement consultable, sans redimensionner la zone de jeu. '.repeat(4)});
 expect(await geometry(page)).toEqual(before);
 if(viewport.height>viewport.width){for(const id of ['saveStatus','message']){const m=await page.locator('#'+id).evaluate(e=>{e.scrollTop=e.scrollHeight;return {scroll:e.scrollTop,height:e.clientHeight,total:e.scrollHeight,text:e.textContent,overflow:getComputedStyle(e).overflowY}});expect(m.text,id).toBe(id==='saveStatus'?'Sauvegarde temporairement indisponible : conserve ton aventure par export de fichier. '.repeat(5):'Une longue indication reste entièrement consultable, sans redimensionner la zone de jeu. '.repeat(4));expect(m.scroll,id).toBeGreaterThan(0);expect(m.overflow,id).toBe('auto');expect(m.scroll+m.height,id).toBeGreaterThanOrEqual(m.total-1)}}
 if(viewport.width===390){await expect(page.locator('#portraitDetailToggle')).toBeVisible();await page.locator('#portraitDetailToggle').tap();await expect(page.locator('#portraitDetailCanvas')).toBeVisible();expect(await geometry(page)).toEqual(before)}
 expect(errors).toEqual([]);console.log(viewport,before);
 }finally{await ctx.close()}
});
