const {test,expect}=require('@playwright/test');
test('Clairière : indication unique, proximité réelle, expiration et indice volontaire',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
   const old=CanvasRenderingContext2D.prototype.fillText,paint=CanvasRenderingContext2D.prototype.fill;let frame=[];
   window.contextFrame=[];
   CanvasRenderingContext2D.prototype.fill=function(...args){
    if(this.canvas.width===800&&this.canvas.height===460&&this.fillStyle==='#254a71'){window.contextFrame=frame;frame=[]}
    return paint.apply(this,args)
   };
   CanvasRenderingContext2D.prototype.fillText=function(t,...args){
     if(this.canvas.width===800&&this.canvas.height===460&&typeof t==='string'){
       frame.push(t)
     }return old.call(this,t,...args);
   };
 });
 await page.clock.install();await page.goto('/');await page.locator('#homePlay').click();await page.clock.runFor(4000);
 const indication=()=>page.evaluate(()=>({hint:document.querySelector('#keyboardHint').dataset.contextVisible==='true',message:document.querySelector('#message').dataset.contextVisible==='true',frame:window.contextFrame.join(' ')}));
 const check=async near=>{
  const r=await indication();expect(Number(r.hint)+Number(r.message)+Number(r.frame.includes('R · Examiner'))).toBeLessThanOrEqual(1);
  expect(r.frame.includes('R · Examiner')).toBe(near);
  if(r.hint||r.message)expect(r.frame).not.toContain('Clairière'); // no room title under the active HUD banner
  expect(r.frame).not.toContain('Bienvenue ! Explore librement');
  expect(r.frame).not.toContain('Dernière clairière avant la falaise');
 };
 await check(false);
 await page.keyboard.down('d');await page.clock.runFor(250);await page.keyboard.up('d');await page.clock.runFor(200);
 await expect(page.locator('#runeInteract')).toBeVisible();await check(true);
 // Examination works despite removing the permanent text.
 await page.keyboard.press('r');await page.clock.runFor(100);await expect(page.locator('#runeChoices')).toBeVisible();await page.locator('#runeClose').click();
 await page.keyboard.down('a');await page.clock.runFor(500);await page.keyboard.up('a');await page.clock.runFor(7000);
 await expect(page.locator('#runeInteract')).toBeHidden();await check(false);
 await expect(page.locator('#message')).toHaveAttribute('data-context-visible','false');
 await page.locator('#journal').click();await expect(page.locator('#questHint')).toBeVisible();await page.locator('#questHint').click();await expect(page.locator('#questHintText')).toBeVisible();expect(errors).toEqual([]);
});
