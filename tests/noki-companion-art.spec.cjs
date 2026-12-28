const {test,expect}=require('@playwright/test');
async function observe(page){
 await page.addInitScript(()=>{
  const original=CanvasRenderingContext2D.prototype.fillText;
  const gradient=CanvasRenderingContext2D.prototype.createRadialGradient;
  let hero=null,companionGlow=null;
  window.companionFrames=[];
  CanvasRenderingContext2D.prototype.createRadialGradient=function(x,y,r,x2,y2,r2){
   if(this.canvas.width===800&&this.canvas.height===460&&r<=3&&r2>=18&&r2<=32)companionGlow={x,y,radius:r2};
   return gradient.call(this,x,y,r,x2,y2,r2);
  };
  CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...args){
   if(this.canvas.width===800&&this.canvas.height===460){
    const m=this.getTransform(),point={x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f};
    if(t==='J1')hero=point;
    if(t==='Noki'&&hero&&companionGlow){
     window.companionFrames.push({hero,companion:point,glow:companionGlow});
     if(window.companionFrames.length>150)window.companionFrames.shift();
    }
   }
   return original.call(this,t,x,y,...args);
  };
 });
}
for(const reducedMotion of ['no-preference','reduce']){
 test('Noki : silhouette dégagée durant le saut initial, accès direct ('+reducedMotion+')',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.emulateMedia({reducedMotion});await observe(page);
  await page.clock.install();await page.goto('/');await page.locator('#homePlay').click();await page.clock.runFor(1900);
  await page.evaluate(()=>window.companionFrames.length=0);
  await page.keyboard.press('w');await page.clock.runFor(1000);
  const frames=await page.evaluate(()=>window.companionFrames);
  expect(frames.length).toBeGreaterThan(35);
  expect(Math.max(...frames.map(f=>f.hero.y))-Math.min(...frames.map(f=>f.hero.y))).toBeGreaterThan(100);
  for(const f of frames){
   // The actual drawn J1 label is above the body; don't cover its text or
   // the face beneath it with Noki's nameplate or local lighting.
   const dx=Math.abs(f.companion.x-f.hero.x),dy=f.hero.y-f.companion.y;
   expect(dx>=38||dy>=12||dy<=-65).toBe(true);
   expect(f.glow.radius).toBe(reducedMotion==='reduce'?19:24);
   expect(Math.hypot(f.glow.x-f.companion.x,f.glow.y-f.companion.y+27)).toBeLessThan(1);
  }
  const last=frames.at(-1),box=await page.locator('canvas').first().boundingBox(),scale=Math.min(box.width/800,box.height/460);
  await page.mouse.click(box.x+(box.width-800*scale)/2+last.glow.x*scale,box.y+(box.height-460*scale)/2+last.glow.y*scale);
  await expect(page.locator('#schoolPanel')).toBeVisible();
  expect(errors).toEqual([]);
 });
}
