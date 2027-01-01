const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const html=renderPreview({namespace:'conjugaison-defis-academie-03'}).replace('requestAnimationFrame(frame);\n})();','window.__viewport51Probe={state:()=>({x:P[0].x,y:P[0].y,cam,camY,w:c.width,h:c.height,left:sceneLeft,right:sceneRight,offset:sceneOffset,lane:sampleTouchLane(),tx:g.getTransform().a,te:g.getTransform().e,alpha:g.globalAlpha,composite:g.globalCompositeOperation}),scene:(x,y)=>{const p=P[0];p.x=x;p.y=y;p.vx=0;p.vy=0;cam=x-387;camY=0;draw()}};requestAnimationFrame(frame);\n})();');
async function open(page,gate){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().endsWith('/viewport51.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.abort());
 await page.addInitScript(flag=>{window.__ACADEMY_MENU44__=true;window.__ACADEMY_VIEWPORT51__=flag;},gate);
 await page.goto('/viewport51.html');await page.locator('#homePlay').click();await page.waitForTimeout(300);
 return errors;
}
async function measure(page){
 return page.evaluate(()=>{const c=document.querySelector('#duo11>canvas'),r=c.getBoundingClientRect(),s=Math.min(r.width/c.width,r.height/c.height),state=window.__viewport51Probe.state(),box=el=>{const b=el.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height}};
 return {...state,viewport:[innerWidth,innerHeight],painted:[c.width*s,c.height*s],fill:c.width*c.height*s*s/(innerWidth*innerHeight),scale:s,box:box(c),heroX:r.left+(r.width-c.width*s)/2+(state.x+13-state.cam+state.offset)*s,pads:[...document.querySelectorAll('#controls .pad')].map(box),buttons:[...document.querySelectorAll('#controls .pad.action button')].map(box)};});
}
for(const [width,height,touch] of [[1365,632,false],[1920,1080,false],[932,343,true],[844,390,true],[667,290,true],[1024,768,true],[390,844,true]]){
 test('viewport '+width+'×'+height,async({browser},info)=>{
  const opts={viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1};
  const old=await browser.newContext(opts),before=await old.newPage();await open(before,false);const a=await measure(before);await before.screenshot({path:info.outputPath('avant.png')});await old.close();
  const context=await browser.newContext(opts),page=await context.newPage(),errors=await open(page,true);
  const b=await measure(page);await page.screenshot({path:info.outputPath('apres.png')});
  console.log(JSON.stringify({size:[width,height],before:a,after:b}));
  expect(b.h).toBe(460);expect(b.tx).toBe(1);expect(b.te).toBe(0);expect(b.alpha).toBe(1);expect(b.composite).toBe('source-over');
  if(width>height){expect(b.fill).toBeGreaterThan(.97);expect(Math.abs(b.painted[0]-b.box.width)).toBeLessThan(2);expect(Math.abs(b.painted[1]-b.box.height)).toBeLessThan(2);expect(b.w).toBe(Math.round(b.box.width/b.box.height*460));}
  else expect(b.w).toBe(800);
  if(touch&&width>height){
   for(const p of b.buttons){expect(p.width).toBeGreaterThanOrEqual(44);expect(p.height).toBeGreaterThanOrEqual(44);expect(p.left).toBeGreaterThanOrEqual(0);expect(p.right).toBeLessThanOrEqual(width+1);}
   expect(b.heroX).toBeGreaterThan(b.pads[0].right);expect(b.heroX).toBeLessThan(b.pads[1].left);
   await page.evaluate(()=>{window.__viewport51Probe.scene(580,388)});await page.waitForTimeout(100);
   const p=await measure(page);expect(p.heroX).toBeGreaterThan(p.pads[0].right);expect(p.heroX).toBeLessThan(p.pads[1].left);expect(p.w).toBe(b.w);
  }
  expect(errors).toEqual([]);await context.close();
 });
}
test('real keyboard, modal and rotation do not change logical physics or stretch',async({browser})=>{
 const context=await browser.newContext({viewport:{width:932,height:343},hasTouch:true,isMobile:true}),page=await context.newPage(),errors=await open(page,true);
 const initial=await measure(page);
 await page.keyboard.down('ArrowRight');await page.waitForTimeout(250);await page.keyboard.up('ArrowRight');const moved=await measure(page);expect(moved.x).toBeGreaterThan(initial.x);expect(moved.w).toBe(initial.w);
 await page.locator('#noki').click();await expect(page.locator('#schoolPanel')).toBeVisible();const modal=await measure(page);expect(modal.w).toBe(moved.w);await page.locator('#schoolClose').click();
 await page.setViewportSize({width:390,height:844});await expect.poll(async()=> (await measure(page)).w).toBe(800);
 await page.setViewportSize({width:844,height:390});await expect.poll(async()=> (await measure(page)).w).toBe(Math.round(844/390*460));
 expect(errors).toEqual([]);await context.close();
});
