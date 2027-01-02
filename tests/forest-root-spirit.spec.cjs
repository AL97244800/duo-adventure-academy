const {test,expect}=require('@playwright/test');
// Synthetic checkpoint only; all phase changes use the real engine clock.
for(const motion of ['standard','reduce']){
 test('Gardien : silhouettes du cœur fermé/ouvert et des ronces ('+motion+')',async({page},info)=>{
  test.setTimeout(60000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:1366,height:768});
  await page.emulateMedia({reducedMotion:motion==='reduce'?'reduce':'no-preference'});
  await page.clock.install({time:new Date('2026-12-29T08:00:00Z')});
  await page.clock.pauseAt(new Date('2026-12-29T08:00:01Z'));
  await page.goto('/?autoplay=1');await page.clock.runFor(2100);
  await page.evaluate(()=>{
   const state=JSON.parse(localStorage.getItem('academy-game04'));
   state.owned=['jump'];state.rewards.push('forest:gate:opened');
   Object.assign(state.world.hero,{x:4865,y:388,checkpoint:[4865,388],vx:0,vy:0,ground:false,onIndex:-1,safe:120,hp:100,forestBossHP:4});
   sessionStorage.setItem('root-spirit-fixture',JSON.stringify(state));
  });
  await page.addInitScript(()=>{const raw=sessionStorage.getItem('root-spirit-fixture');if(raw){sessionStorage.removeItem('root-spirit-fixture');localStorage.setItem('academy-game04',raw)}});
  await page.reload();await page.clock.runFor(100);
  await page.evaluate(()=>{
   window.rootSpiritLabels=[];
   const previous=CanvasRenderingContext2D.prototype.fillText;
   CanvasRenderingContext2D.prototype.fillText=function(text,...args){
    if(['Combat →','! Onde : saute','! Ronces hautes : au sol','Cœur ouvert : frappe'].includes(text))
     window.rootSpiritLabels.push(text);
    return previous.call(this,text,...args);
   };
  });
  const observe=()=>page.evaluate(()=>{
   window.dispatchEvent(new Event('pagehide'));
   const state=JSON.parse(localStorage.getItem('academy-game04'));
   return {hero:state.world.hero,money:state.money,owned:state.owned,rewards:state.rewards};
  });
  const advance=async(target)=>{
   const h=await observe();
   await page.clock.runFor(Math.ceil(((target-h.hero.forestBossClock+312)%312)*1000/60));
   const b=await observe();
   expect(b.hero.forestBossClock).toBeGreaterThanOrEqual(target-1);
   expect(b.hero.forestBossClock).toBeLessThan(target+3);
   return b;
  };
  const measure=()=>page.evaluate(()=>{
   const c=document.querySelector('canvas'),g=c.getContext('2d');
   // The centre x=4970 projects relative to the forest camera. Exact pixels
   // of the painted closed green shutter and gold open diamond are counted.
   const im=g.getImageData(0,346,c.width,74).data;
   let shut=0,heart=0,bark=0;
   for(let i=0;i<im.length;i+=4){
    const r=im[i],a=im[i+1],b=im[i+2];
    if(r===66&&a===92&&b===72)shut++;
    if(r===255&&a===244&&b===189)heart++;
    if(r===86&&a===57&&b===45)bark++;
   }
   return {shut,heart,bark};
  });
  const initial=await advance(25),closed=await measure();
  expect(closed.shut).toBeGreaterThan(30);expect(closed.bark).toBeGreaterThan(30);expect(closed.heart).toBe(0);
  expect(await page.evaluate(()=>window.rootSpiritLabels)).toContain('! Onde : saute');
  expect(await page.evaluate(()=>window.rootSpiritLabels)).not.toContain('Combat →');
  await expect(page.locator('#message')).toHaveAttribute('data-context-visible','false');
  await page.screenshot({path:info.outputPath('onde-avertissement.png')});
  await advance(85);const opened=await measure();
  expect(opened.heart).toBeGreaterThan(30);expect(opened.shut).toBe(0);
  expect(await page.evaluate(()=>window.rootSpiritLabels)).toContain('Cœur ouvert : frappe');
  expect(await page.evaluate(()=>window.rootSpiritLabels)).not.toContain('Combat →');
  await page.screenshot({path:info.outputPath('coeur-ouvert.png')});
  const high=await advance(181);const highMeasure=await measure();
  expect(highMeasure.shut).toBeGreaterThan(30);expect(highMeasure.heart).toBe(0);
  expect(await page.evaluate(()=>window.rootSpiritLabels)).toContain('! Ronces hautes : au sol');
  expect(await page.evaluate(()=>window.rootSpiritLabels)).not.toContain('Combat →');
  await page.screenshot({path:info.outputPath('ronces-avertissement.png')});
  const impact=await advance(215);
  expect(impact.hero.hp).toBeCloseTo(high.hero.hp,3);
  expect(impact.hero.forestBossHP).toBe(initial.hero.forestBossHP);
  expect(impact.money).toBe(initial.money);expect(impact.owned).toEqual(initial.owned);
  expect(impact.rewards).not.toContain('forest:donjon:guardian');
  expect(errors).toEqual([]);
 });
}
