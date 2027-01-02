const {test,expect}=require('@playwright/test');
// Place one fictitious, living hero at the refuge. Entry, attack, retreat,
// retry and victory all use the real inputs and real simulation.
test('Chambre des racines : entrée libre, HUD phase, retraite/reprise, récompense et mémoire unique',async({page},info)=>{
 test.setTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:1366,height:768});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.install({time:new Date('2026-12-29T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-29T12:00:01Z'));
 await page.goto('/?autoplay=1');await page.clock.runFor(2100);
 await page.evaluate(()=>{
  const s=JSON.parse(localStorage.getItem('academy-game04'));s.owned=['jump'];s.rewards.push('forest:gate:opened');
  Object.assign(s.world.hero,{x:4667,y:388,checkpoint:[4400,388],vx:0,vy:0,ground:false,onIndex:-1,safe:120,hp:100,forestBossHP:0});
  sessionStorage.setItem('test-arena-fixture',JSON.stringify(s));
 });
 await page.addInitScript(()=>{const raw=sessionStorage.getItem('test-arena-fixture');if(raw){sessionStorage.removeItem('test-arena-fixture');localStorage.setItem('academy-game04',raw)}
  window.arenaLabels=[];window.arenaRasters=0;
  const old=CanvasRenderingContext2D.prototype.fillText,draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.fillText=function(t,...a){if(t.startsWith('Gardien des racines ·')||t==='Mémoire des racines retrouvée'||t==='Cœur ouvert : frappe')window.arenaLabels.push(t);return old.call(this,t,...a)};
  CanvasRenderingContext2D.prototype.drawImage=function(src,...a){if(src?.width===430&&src?.height===420)window.arenaRasters++;return draw.call(this,src,...a)};
 });
 await page.reload();await page.clock.runFor(100);await page.locator('canvas').first().focus();
 const observe=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 const hold=async(k,ms)=>{await page.keyboard.down(k);await page.clock.runFor(ms);await page.keyboard.up(k)};
 const initial=await observe();expect(initial.world.hero.forestBossHP||0).toBe(0);expect(initial.world.hero.checkpoint).toEqual([4400,388]);
 await hold('d',400);await page.clock.runFor(250);
 expect(await page.evaluate(()=>window.arenaRasters)).toBeGreaterThan(0);
 expect(await page.evaluate(()=>window.arenaLabels)).toContain('Gardien des racines · Phase 1');
 expect(await page.locator('#message').textContent()).toContain('il ne devient vulnérable');
 await page.screenshot({path:info.outputPath('chambre-entree.png')});
 // Let the normal periodic save run; no pagehide or synthetic save call here.
 await page.clock.runFor(2100);const periodic=await page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')));
 expect(periodic.world.hero.checkpoint).toEqual([4667,388]);expect(periodic.world.hero.x+13).toBeGreaterThan(4750);expect(periodic.world.hero.forestBossHP).toBe(8);
 await page.reload();await page.clock.runFor(100);await page.locator('canvas').first().focus();const reentered=await observe();expect(reentered.world.hero.checkpoint).toEqual([4667,388]);expect(reentered.world.hero.x).toBeCloseTo(periodic.world.hero.x,1);expect(reentered.world.hero.forestBossHP).toBe(8);
 await hold('a',400);await page.clock.runFor(250);expect((await observe()).world.hero.forestBossHP||0).toBe(0);
 // Approach using actual position (not a fixed time or a loose range).
 // The guardian centre is x=4970, normal sword reach is 64+20.
 // A position in the old acceptance range x=4861..4886 could never hit.
 const inRange=h=>h.x+13>=4935&&h.x+13<=4955&&h.face===1&&Math.abs(h.vx)<1;
 const approach=async()=>{
  for(let step=0;step<24;step++){
   const h=(await observe()).world.hero;
   if(h.dead||inRange(h))return h;
   const x=h.x+13;
   // Stay clear of the overhead platform ending at 4920, to land on
   // the actual arena floor and keep the normal sword at boss height.
   const delta=(x>4955||h.face!==1&&x>4945)?4930-x:4942-x;
   if(Math.abs(delta)>5)await hold(delta>0?'d':'a',Math.min(200,Math.max(34,Math.round(Math.abs(delta)/4.3*1000/60))));
   else if(h.face!==1)await hold('d',34);
   await page.clock.runFor(130); // release and settle, then remeasure
  }
  return (await observe()).world.hero;
 };
 let retryCount=0,entered=await approach();
 const recover=async()=>{
  expect(retryCount++,'bounded real respawn').toBeLessThan(2);
  await page.clock.runFor(3500);
  const resumed=await observe();expect(resumed.world.hero.dead).toBe(0);
  expect(resumed.owned).toEqual(initial.owned);
  expect(resumed.rewards).toContain('forest:gate:opened');
  return approach();
 };
 if(entered.dead)entered=await recover();
 expect(inRange(entered),'hero actually facing the guardian within strike reach').toBe(true);
 // React to the actual simulated phase and attack cooldown; never assume a
 // millisecond interval always produces an exact number of rendered updates.
 const advanceFrames=frames=>page.clock.runFor(Math.ceil(Math.max(1,frames)*1000/60));
 for(let step=0;step<100;step++){
  const st=await observe();if(st.rewards.includes('forest:donjon:guardian'))break;
  const h=st.world.hero;
  if(h.dead){const resumed=await recover();expect(inRange(resumed)).toBe(true);continue}
  expect(inRange(h),'strike position did not drift').toBe(true);
  const t=h.forestBossClock||0,local=t%156,groundWave=t<156;
  if(local<40){await advanceFrames(40-local);continue}
  if(local<68){
   if(groundWave&&h.ground){await hold('w',34);await advanceFrames(34)}
   else await advanceFrames(69-local);
   continue;
  }
  // Strike only while the heart is open and the normal attack can connect.
  if(local>=145){await advanceFrames(157-local);continue}
  if(h.ac>0){await advanceFrames(Math.min(h.ac+1,145-local));continue}
  if(Math.abs(h.y+16-374)>=60){await advanceFrames(Math.min(8,145-local));continue}
  await hold('f',34);await advanceFrames(4); // stop immediately after observing victory
 }
 const won=await observe();expect(won.rewards.filter(k=>k==='forest:donjon:guardian')).toHaveLength(1);
 expect(won.owned).toEqual(initial.owned);expect(won.money-initial.money).toBeGreaterThanOrEqual(25);
 expect(await page.evaluate(()=>window.arenaLabels)).toContain('Cœur ouvert : frappe');
 expect(await page.evaluate(()=>window.arenaLabels)).toContain('Mémoire des racines retrouvée');
 expect(await page.locator('#message').textContent()).toContain('Un savoir ancien a retrouvé sa place');
 await page.screenshot({path:info.outputPath('chambre-victoire.png')});
 await page.reload();await page.clock.runFor(300);const reloaded=await observe();
 expect(reloaded.money).toBe(won.money);expect(reloaded.rewards.filter(k=>k==='forest:donjon:guardian')).toHaveLength(1);
 expect(await page.evaluate(()=>window.arenaLabels)).not.toContain('Mémoire des racines retrouvée');
 expect(errors).toEqual([]);
});
