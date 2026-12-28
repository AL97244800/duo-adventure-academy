const {test,expect}=require('@playwright/test');
async function geometry(page){return page.locator('#duo11 > canvas').evaluate(c=>{const r=c.getBoundingClientRect(),s=Math.min(r.width/c.width,r.height/c.height);return {canvas:[r.x,r.y,r.width,r.height],real:[r.x+(r.width-c.width*s)/2,r.y+(r.height-c.height*s)/2,c.width*s,c.height*s],scale:s}})}
for(const viewport of [{width:390,height:844},{width:320,height:568},{width:844,height:390}])test(`surface tactile constante ${viewport.width}×${viewport.height} avec Examiner`,async({browser})=>{
 const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});
 try{
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await page.locator('#homePlay').tap();await page.waitForTimeout(300);
 const exam=page.locator('#runeInteract');await expect(exam).toBeHidden();await exam.evaluate(e=>e.focus());expect(await exam.evaluate(e=>document.activeElement===e)).toBe(false);
 const before=await geometry(page),cdp=await ctx.newCDPSession(page),hold=async(key,check)=>{const r=await page.locator('[data-k='+key+']').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});try{await check()}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}};
 await hold('d',async()=>await expect(exam).toBeVisible());expect(await geometry(page)).toEqual(before);
 expect((await exam.boundingBox()).height).toBeGreaterThanOrEqual(44);expect((await exam.boundingBox()).width).toBeGreaterThanOrEqual(44);
 await hold('a',async()=>await expect(exam).toBeHidden());expect(await geometry(page)).toEqual(before);
 await page.evaluate(()=>{document.querySelector('#saveStatus').textContent='Sauvegarde temporairement indisponible : conserve ton aventure par export de fichier. '.repeat(5);document.querySelector('#message').textContent='Une longue indication reste entièrement consultable, sans redimensionner la zone de jeu. '.repeat(4)});
 expect(await geometry(page)).toEqual(before);
 if(viewport.height>viewport.width){for(const id of ['saveStatus','message']){const m=await page.locator('#'+id).evaluate(e=>{e.scrollTop=e.scrollHeight;return {scroll:e.scrollTop,height:e.clientHeight,total:e.scrollHeight,overflow:getComputedStyle(e).overflowY}});expect(m.scroll,id).toBeGreaterThan(0);expect(m.overflow,id).toBe('auto');expect(m.scroll+m.height,id).toBeGreaterThanOrEqual(m.total-1)}}
 if(viewport.width===390){await expect(page.locator('#portraitDetailToggle')).toBeVisible();await page.locator('#portraitDetailToggle').tap();await expect(page.locator('#portraitDetailCanvas')).toBeVisible();expect(await geometry(page)).toEqual(before)}
 expect(errors).toEqual([]);console.log(viewport,before);
 }finally{await ctx.close()}
});
