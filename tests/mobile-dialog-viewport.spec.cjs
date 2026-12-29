const {test,expect}=require('@playwright/test');
// CDP mobile context + actual touch focus; explicitly synthetic keyboard viewport.
for(const viewport of [{width:390,height:844},{width:667,height:375}]){
 test(`Académie et menus dans le viewport visible ${viewport.width}×${viewport.height}`,async({browser},info)=>{
  const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
  try{const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(16000);p.on('pageerror',err=>errors.push(err.message));
   await p.addInitScript(()=>{
    const simulated=new EventTarget();Object.assign(simulated,{width:innerWidth,height:innerHeight,offsetTop:0,offsetLeft:0,scale:1,pageTop:0,pageLeft:0});
    Object.defineProperty(window,'visualViewport',{value:simulated,configurable:true});
    window.keyboardViewport=(width,height,offsetTop=0)=>{Object.assign(simulated,{width,height,offsetTop});simulated.dispatchEvent(new Event('resize'));};
   });
   await p.goto('/');await p.evaluate(({width,height})=>window.keyboardViewport(width,height),viewport);await p.locator('#homePlay').tap();const canvas=p.locator('#duo11>canvas');const before=await canvas.boundingBox();
   await p.locator('#inventory').tap();await expect(p.locator('#collectionPanel')).toBeVisible();await p.locator('[data-grimoire-tab="map"]').tap();await expect(p.locator('#collectionPanel')).toBeVisible();
   expect(await p.locator('#collectionPanel>section').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
   await p.locator('#collectionClose').tap();await p.locator('#noki').tap();await expect(p.locator('#schoolPanel')).toBeVisible();
   await p.locator('#schoolPlume').tap();await p.locator('#schoolAnswer').tap();await expect(p.locator('#schoolAnswer')).toBeFocused();
   const reduced=viewport.width<500?370:205;
   await p.evaluate(({width,reduced})=>window.keyboardViewport(width,reduced,12),{width:viewport.width,reduced});
   await expect(p.locator('#duo11')).toHaveAttribute('data-dialog-compact','true');
   const within=async selector=>{const b=await p.locator(selector).boundingBox();return b&&b.y>=12&&b.y+b.height<=reduced+12&&b.x>=0&&b.x+b.width<=viewport.width+.5};
   await expect.poll(()=>within('#schoolForm')).toBe(true);await expect.poll(()=>within('#schoolQuestion')).toBe(true);
   expect(await canvas.boundingBox()).toEqual(before);await p.screenshot({path:info.outputPath('keyboard-simulated.png')});
   await p.locator('#schoolAnswer').fill('réponse fictive');await p.locator('#schoolValidate').tap();await expect(p.locator('#schoolFeedback')).not.toHaveText('');
   await p.evaluate(({width,height})=>window.keyboardViewport(width,height),viewport);await p.locator('#schoolClose').tap();await expect(p.locator('#schoolPanel')).toBeHidden();expect(await canvas.boundingBox()).toEqual(before);expect(errors).toEqual([]);
  }finally{await ctx.close()}
 });
}
