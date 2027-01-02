const {test,expect}=require('@playwright/test');
// Synthetic checkpoints of existing enemies only: no modified enemy positions,
// HP, movement or projectiles. Real clock, rendering and input from this point.
for(const motion of ['standard','reduce']){
 test('bestiaire forêt : silhouettes distinctes, signaux du bond et de la flèche ('+motion+')',async({page},info)=>{
  test.setTimeout(90000);
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width:1366,height:768});
  await page.emulateMedia({reducedMotion:motion==='reduce'?'reduce':'no-preference'});
  await page.clock.install({time:new Date('2026-12-29T14:00:00Z')});
  await page.clock.pauseAt(new Date('2026-12-29T14:00:01Z'));
  await page.goto('/?autoplay=1');await page.clock.runFor(2100);
  const seed=await page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')));
  const state=()=>page.evaluate(()=>{
   window.dispatchEvent(new Event('pagehide'));
   return JSON.parse(localStorage.getItem('academy-game04'));
  });
  const count=hex=>page.evaluate(hex=>{
   const c=document.querySelector('canvas'),data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
   const rgb=hex.match(/../g).map(x=>parseInt(x,16));
   let n=0;for(let i=0;i<data.length;i+=4)if(data[i]===rgb[0]&&data[i+1]===rgb[1]&&data[i+2]===rgb[2]&&data[i+3]===255)n++;
   return n;
  },hex);
  await page.addInitScript(()=>{const raw=sessionStorage.getItem('forest-foe-fixture');if(raw){sessionStorage.removeItem('forest-foe-fixture');localStorage.setItem('academy-game04',raw)}});
  const fixture=async(x,y,tick)=>{
   const f=structuredClone(seed);
   Object.assign(f.world.hero,{x,y,checkpoint:[x,y],vx:0,vy:0,ground:false,onIndex:-1,safe:120,hp:100});
   f.world.cam=Math.max(0,x-387);f.world.roomId=windowRoom(x+13);
   f.world.tick=tick;
   await page.evaluate(f=>sessionStorage.setItem('forest-foe-fixture',JSON.stringify(f)),f);
   await page.reload();await page.clock.runFor(60);
  };
  function windowRoom(x){return x<680?'A':x<2200?'R':x<3840?'C':'D'}
  // PC normal start: turtle on the first ledge.
  expect(await count('9ba66b')).toBeGreaterThan(10);
  await page.screenshot({path:info.outputPath('clairiere.png')});
  // Real meadow enemies, slime and flying bat, checked in the camera band.
  await fixture(1020,388,119);
  expect(await count('7da64f')).toBeGreaterThan(10);
  expect(await count('896889')).toBeGreaterThan(10);
  await page.screenshot({path:info.outputPath('ruines.png')});
  // Ranged foe at x≈1838/y301, hero on lower platform. Aim starts
  // 24 frames before the next existing modulo-105 firing opportunity.
  const archer=seed.world.enemies.find(e=>e.type==='archer'&&e.x>1700&&e.x<2000);
  const warningTick=90+(Math.ceil((seed.world.tick+archer.phase)/105)-1)*105-archer.phase;
  await fixture(1900,388,warningTick);
  const warn=await state();
  expect(await count('ffce67')).toBeGreaterThan(4);
  expect(await count('77503d')).toBeGreaterThan(4);
  const previousShots=warn.world.shots.length;
  await page.screenshot({path:info.outputPath('archer-bande.png')});
  await page.clock.runFor(320);
  const after=await state();
  expect(after.world.shots.length).toBeGreaterThan(previousShots);
  expect(after.world.enemies.map(e=>[e.type,e.max])).toEqual(seed.world.enemies.map(e=>[e.type,e.max]));
  expect(after.owned).toEqual(seed.owned);expect(after.money).toEqual(warn.money);
  // Landing ledge of C: nearby eight-legged spider and archers in the foreground.
  await fixture(3090,388,119);
  expect(await count('914e69')).toBeGreaterThan(10);
  await page.screenshot({path:info.outputPath('falaise.png')});
  // Hopper on the cliff approach: real crouch followed by historic launch.
  const hopper=seed.world.enemies.find(e=>e.type==='hopper'&&e.y===101);
  const springTick=90+(Math.ceil((seed.world.tick+hopper.phase)/100)-1)*100-hopper.phase;
  await fixture(2280,93,springTick);
  const spring=await state();
  expect(await count('ffcf68')).toBeGreaterThan(4);
  await page.screenshot({path:info.outputPath('scarabee-avant-bond.png')});
  await page.clock.runFor(320);
  const leap=await state(),jumping=leap.world.enemies.find(e=>e.type==='hopper'&&e.phase===hopper.phase);
  expect(jumping.vy).toBeLessThan(0);expect(jumping.y).toBeLessThan(hopper.y);
  expect(leap.world.hero.hp).toBe(spring.world.hero.hp);
  expect(errors).toEqual([]);
 });
}
