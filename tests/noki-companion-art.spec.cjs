const {test,expect}=require('@playwright/test');
async function observe(page){
 await page.addInitScript(()=>{
  const paint=CanvasRenderingContext2D.prototype.fill;
  const gradient=CanvasRenderingContext2D.prototype.createRadialGradient;
  let hero=null;
  window.companionFrames=[];
  // Actual hero tunic paint and companion halo remain observable after
  // removing the nameplates. Use equivalent anchor points for conservative
  // overlap bounds; original sample was 37px above hero centre.
  CanvasRenderingContext2D.prototype.fill=function(...args){
   if(this.canvas.width===800&&this.canvas.height===460&&this.fillStyle==='#254a71'){
    const m=this.getTransform();hero={x:m.e,y:m.f-37};
   }
   return paint.apply(this,args);
  };
  CanvasRenderingContext2D.prototype.createRadialGradient=function(x,y,r,x2,y2,r2){
   if(this.canvas.width===800&&this.canvas.height===460&&r===3&&(r2===19||r2===24)&&hero){
    window.companionFrames.push({hero,companion:{x,y:y+27},glow:{x,y,radius:r2}});
    if(window.companionFrames.length>150)window.companionFrames.shift();
   }
   return gradient.call(this,x,y,r,x2,y2,r2);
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
   // Preserve the conservative clearance around the apprentice's face
   // using the drawn tunic and actual halo, without a nameplate.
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
