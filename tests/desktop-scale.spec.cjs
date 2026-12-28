const {test,expect}=require('@playwright/test');
const getBox=p=>p.locator('#duo11>canvas').evaluate(c=>{const b=c.getBoundingClientRect();return [b.x,b.y,b.width,b.height]});
for(const [width,height] of [[1366,768],[1440,900],[1024,768]]){
 test(`PC ${width}×${height}: déplacement, apparition Examiner et statut sans zoom`,async({page})=>{
  await page.setViewportSize({width,height});await page.clock.install({time:new Date(2026,11,27,12)});await page.clock.pauseAt(new Date(2026,11,27,12,0,1));await page.goto('/?autoplay=1');await page.clock.runFor(500);
  const initial=await getBox(page);
  await page.evaluate(()=>{window.scaleSamples=[];const sample=()=>{const c=document.querySelector('#duo11>canvas'),r=c.getBoundingClientRect();window.scaleSamples.push({box:[r.x,r.y,r.width,r.height],context:!document.querySelector('#runeInteract').hidden});requestAnimationFrame(sample)};requestAnimationFrame(sample)});
  await page.keyboard.down('d');await page.clock.runFor(1250);await page.keyboard.press('w');await page.clock.runFor(1750);await page.keyboard.up('d');await page.clock.runFor(350);await page.keyboard.down('a');await page.clock.runFor(1400);await page.keyboard.up('a');await page.clock.runFor(200);
  const samples=await page.evaluate(()=>window.scaleSamples);console.log('Viewport stable',width,height,initial,'images',samples.length);
  expect(samples.length).toBeGreaterThan(100);expect(samples.some(s=>s.context)).toBe(true);expect(samples.some(s=>!s.context)).toBe(true);
  for(const s of samples)expect(s.box).toEqual(initial);
  const long='Noki · Une ancienne porte scellée protège encore les savoirs oubliés. Explore le chemin, observe les mécanismes et ouvre le journal pour retrouver les indications importantes. '.repeat(2);
  await page.evaluate(t=>{document.querySelector('#message').textContent=t;document.querySelector('#saveStatus').textContent='⚠ Les données ont changé ou sont illisibles. Exporte ta partie avant de recharger.';document.querySelector('#score').textContent='💎 100/100'},long);
  expect(await getBox(page)).toEqual(initial);
  const m=await page.locator('#message').evaluate(el=>({text:el.textContent,scroll:el.scrollHeight,client:el.clientHeight,overflow:getComputedStyle(el).overflowY}));
  expect(m.text).toBe(long);expect(m.overflow).toBe('auto');
  // The compact overlay can scroll when a legacy notice is unusually long.
  if(m.scroll>m.client){await page.locator('#message').evaluate(el=>el.scrollTop=el.scrollHeight);expect(await page.locator('#message').evaluate(el=>el.scrollTop)).toBeGreaterThan(0)}
  const status=await page.locator('#saveStatus').evaluate(el=>[el.scrollHeight,el.clientHeight]);expect(status[0]).toBeLessThanOrEqual(status[1]);
  // Arbitrarily longer notices retain readable text via scrolling, not scale changes.
  await page.locator('#message').evaluate(el=>el.textContent='Très long message. '.repeat(100));expect(await getBox(page)).toEqual(initial);await page.locator('#message').evaluate(el=>el.scrollTop=el.scrollHeight);expect(await page.locator('#message').evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
 });
}
test('plein écran bureau : seul le changement volontaire de résolution redimensionne le jeu',async({page})=>{
 await page.setViewportSize({width:1366,height:768});await page.goto('/?autoplay=1');
 const initial=await getBox(page);await page.locator('#gameMenu').click();await page.locator('#homeFullscreen').click();
 await expect.poll(()=>page.evaluate(()=>document.fullscreenElement?.id)).toBe('duo11');
 const fs=await getBox(page);await page.locator('#homeFullscreen').click();await expect.poll(()=>page.evaluate(()=>document.fullscreenElement?.id||null)).toBeNull();
 await page.locator('#homePlay').click();expect(await getBox(page)).toEqual(initial);
 expect(fs[2]).toBeGreaterThanOrEqual(initial[2]);
});
test('fenêtre PC étroite : statut long et Examiner dans la barre réservée',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/?autoplay=1');
 expect(await page.evaluate(()=>matchMedia('(pointer:fine)').matches)).toBe(true);
 const initial=await getBox(page);
 await page.evaluate(()=>{document.querySelector('#saveStatus').textContent='⚠ Les données ont changé ou sont illisibles. Exporte ta partie avant de recharger.';document.querySelector('#score').textContent='💎 100/100'});
 // Walk into examining range, without forcing a control visible.
 await page.keyboard.down('d');await expect(page.locator('#runeInteract')).toBeVisible();await page.keyboard.up('d');
 expect(await getBox(page)).toEqual(initial);
 const bounds=await page.locator('#gameToolbar').evaluate(el=>{const box=el.getBoundingClientRect();return [...el.children].filter(c=>c.getClientRects().length).map(c=>{const r=c.getBoundingClientRect();return {id:c.id,inside:r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1}})});
 expect(bounds.filter(b=>!b.inside)).toEqual([]);
 await page.locator('#runeInteract').click();await expect(page.locator('#runeClose')).toBeVisible();
});
