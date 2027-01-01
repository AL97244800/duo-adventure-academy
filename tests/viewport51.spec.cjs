const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const html=renderPreview({namespace:'conjugaison-defis-academie-03'}).replace('requestAnimationFrame(frame);\n})();',"window.__viewport51Probe={state:()=>({x:P[0].x,y:P[0].y,cam,camY,w:c.width,h:c.height,left:sceneLeft,right:sceneRight,offset:sceneOffset,lane:sampleTouchLane(),tx:g.getTransform().a,te:g.getTransform().e,alpha:g.globalAlpha,composite:g.globalCompositeOperation}),scene:(x,y)=>{const p=P[0];p.x=x;p.y=y;p.vx=0;p.vy=0;cam=x-387;camY=0;draw()},poison:()=>{g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='rgb(1,254,3)';g.fillRect(0,0,c.width,c.height);g.beginPath();g.rect(0,0,30,30);g.clip();g.translate(19,31);g.globalAlpha=.2;g.globalCompositeOperation='xor';draw();const data=g.getImageData(0,0,c.width,c.height).data;let residue=0,transparent=0;for(let i=0;i<data.length;i+=4){if(data[i]===1&&data[i+1]===254&&data[i+2]===3)residue++;if(data[i+3]!==255)transparent++}return {residue,transparent,transform:g.getTransform().a,offset:g.getTransform().e,alpha:g.globalAlpha,composite:g.globalCompositeOperation}}};requestAnimationFrame(frame);\n})();");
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
for(const [width,height,touch] of [[1365,632,false],[1920,1080,false],[932,343,true],[844,390,true],[667,290,true],[1024,768,true],[390,844,true],[320,568,true]]){
 test('viewport '+width+'×'+height,async({browser},info)=>{
  const opts={viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1};
  const old=await browser.newContext(opts),before=await old.newPage();await open(before,false);const a=await measure(before);await before.screenshot({path:info.outputPath('avant.png')});await old.close();
  const context=await browser.newContext(opts),page=await context.newPage(),errors=await open(page,true);
  const b=await measure(page);await page.screenshot({path:info.outputPath('apres.png')});
  console.log(JSON.stringify({size:[width,height],before:a,after:b}));
  expect(b.h).toBe(460);expect(b.tx).toBe(1);expect(b.te).toBe(0);expect(b.alpha).toBe(1);expect(b.composite).toBe('source-over');
  if(width>height){expect(b.fill).toBeGreaterThan(.97);expect(Math.abs(b.painted[0]-b.box.width)).toBeLessThan(2);expect(Math.abs(b.painted[1]-b.box.height)).toBeLessThan(2);expect(b.w).toBe(Math.round(b.box.width/b.box.height*460));}
  else{expect(b.w).toBe(Math.max(480,Math.min(800,Math.round(b.box.width/b.box.height*460))));expect(b.fill).toBeGreaterThan(a.fill);expect(b.painted[0]).toBeGreaterThanOrEqual(b.box.width-1);expect(b.right+b.cam-b.x-13).toBeGreaterThanOrEqual(110);expect(b.x+13-b.cam-b.left).toBeGreaterThanOrEqual(110);expect(b.heroX).toBeGreaterThan(b.box.left+30);expect(b.heroX).toBeLessThan(b.box.right-30);}
  const canary=await page.evaluate(()=>window.__viewport51Probe.poison());expect(canary).toEqual({residue:0,transparent:0,transform:1,offset:0,alpha:1,composite:"source-over"});
  if(touch&&width>height){
   for(const p of b.buttons){expect(p.width).toBeGreaterThanOrEqual(44);expect(p.height).toBeGreaterThanOrEqual(44);expect(p.left).toBeGreaterThanOrEqual(0);expect(p.right).toBeLessThanOrEqual(width+1);}
   expect(b.heroX).toBeGreaterThan(b.pads[0].right);expect(b.heroX).toBeLessThan(b.pads[1].left);
   await page.evaluate(()=>{window.__viewport51Probe.scene(580,388)});await page.waitForTimeout(100);
   const p=await measure(page);expect(p.heroX).toBeGreaterThan(p.pads[0].right);expect(p.heroX).toBeLessThan(p.pads[1].left);expect(p.w).toBe(b.w);await page.evaluate(()=>window.__viewport51Probe.scene(7600,720));const deep=await page.evaluate(()=>window.__viewport51Probe.poison());expect(deep.residue).toBe(0);expect(deep.transparent).toBe(0);
  }
  expect(errors).toEqual([]);await context.close();
 });
}
test('real keyboard, modal and rotation do not change logical physics or stretch',async({browser})=>{
 const context=await browser.newContext({viewport:{width:932,height:343},hasTouch:true,isMobile:true}),page=await context.newPage(),errors=await open(page,true);
 const initial=await measure(page);
 await page.keyboard.down('ArrowRight');await page.waitForTimeout(250);await page.keyboard.up('ArrowRight');const moved=await measure(page);expect(moved.x).toBeGreaterThan(initial.x);expect(moved.w).toBe(initial.w);
 await page.locator('#noki').click();await expect(page.locator('#schoolPanel')).toBeVisible();const modal=await measure(page);expect(modal.w).toBe(moved.w);await page.locator('#schoolClose').click();
 await page.setViewportSize({width:390,height:844});await expect.poll(async()=> (await measure(page)).w).toBe(480);
 await page.setViewportSize({width:844,height:390});await expect.poll(async()=> (await measure(page)).w).toBe(Math.round(844/390*460));
 expect(errors).toEqual([]);await context.close();
});

test('opaque actual Lab host: 932×393 and desktop, permanent badge/reset isolation',async({browser},info)=>{
 const {renderGame,renderHost}=require('../tools/build-lab51.cjs');
 const game=renderGame(),host=renderHost();
 for(const [width,height,touch] of [[932,393,true],[1365,632,false],[320,568,true],[390,844,true]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{const url=r.request().url();if(url.endsWith('/lab51/'))return r.fulfill({contentType:'text/html; charset=utf-8',body:host});if(url.endsWith('/lab51/jeu-test.html'))return r.fulfill({contentType:'text/html; charset=utf-8',body:game});return r.abort()});
  await page.goto('/lab51/');const frame=page.frameLocator('#laboratoire');await frame.locator('#homePlay').click();await page.waitForTimeout(300);
  const c=await frame.locator('#duo11>canvas').evaluate(c=>{const r=c.getBoundingClientRect(),s=Math.min(r.width/c.width,r.height/c.height);return {w:c.width,h:c.height,pw:c.width*s,ph:c.height*s,opaque:self.origin==='null',dev:document.getElementById('duo11').dataset.developer,gate:document.getElementById('duo11').dataset.viewport51}});
  const header=await page.locator('header').boundingBox();
  console.log(JSON.stringify({actualLab:[width,height],c,header,occupancy:c.pw*c.ph/(width*height)}));
  expect(c.opaque).toBe(true);expect(c.dev).toBe('true');expect(c.gate).toBe('true');if(width>height)expect(c.pw*c.ph/(width*height)).toBeGreaterThan(.85);else{expect(c.w).toBeLessThanOrEqual(800);expect(c.pw*c.ph/(width*height)).toBeGreaterThanOrEqual(width===320?.257:.40);}
  await expect(page.locator('#laboratoire')).toHaveAttribute('sandbox','allow-scripts allow-forms');expect(await page.locator('#laboratoire').getAttribute('allowfullscreen')).toBeNull();
  await expect(page.locator('header strong')).toContainText('TESTEUR');expect(header.height).toBeLessThanOrEqual(width>height?45:width===320?63:94);
  for(const id of ['#fullscreen51','#reset'])expect((await page.locator(id).boundingBox()).height).toBeGreaterThanOrEqual(44);
  await page.screenshot({path:info.outputPath('lab-'+width+'x'+height+'.png')});
  expect(errors).toEqual([]);await context.close();
 }
});
