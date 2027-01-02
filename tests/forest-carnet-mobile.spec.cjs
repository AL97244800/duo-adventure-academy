const {tapStandaloneJournal}=require('./hud-test-helpers.cjs');
const {test,expect}=require('@playwright/test');
for(const viewport of [{width:320,height:568},{width:667,height:375},{width:390,height:844}]){
 test(`Carnet des racines : fermeture tactile ${viewport.width}×${viewport.height}`,async({browser})=>{
  const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});
  try{
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('/');await page.locator('#homePlay').tap();await tapStandaloneJournal(page);
   await expect(page.locator('#questText')).toContainText('Carnet des racines');
   const dimensions=await page.evaluate(()=>{const s=document.querySelector('#journalPanel>section');return {client:s.clientHeight,scroll:s.scrollHeight,touch:getComputedStyle(s).touchAction,overflow:getComputedStyle(s).overflowY}});
   expect(dimensions.overflow).toBe('auto');expect(dimensions.touch).toBe('pan-y');
   if(viewport.height<=568)expect(dimensions.scroll).toBeGreaterThan(dimensions.client);
   // Défilement programmatique suivi d'une activation tactile. Ce n'est pas un geste physique.
   const close=page.locator('#journalClose');await close.scrollIntoViewIfNeeded();const box=await close.boundingBox();
   expect(box).toBeTruthy();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.width).toBeGreaterThanOrEqual(44);
   expect(box.x).toBeGreaterThanOrEqual(0);expect(box.y).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(viewport.width+1);expect(box.y+box.height).toBeLessThanOrEqual(viewport.height+1);
   await close.tap();await expect(page.locator('#journalPanel')).toBeHidden();expect(errors).toEqual([]);
  }finally{await context.close()}
 });
}
