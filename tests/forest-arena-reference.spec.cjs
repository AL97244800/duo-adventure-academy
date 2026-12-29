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
  Object.assign(s.world.hero,{x:4667,y:388,checkpoint:[4667,388],vx:0,vy:0,ground:false,onIndex:-1,safe:120,hp:100,forestBossHP:0});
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
 const initial=await observe();expect(initial.world.hero.forestBossHP||0).toBe(0);
 await hold('d',400);await page.clock.runFor(250);const inFight=await observe();expect(inFight.world.hero.forestBossHP).toBe(8);expect(inFight.world.hero.x+13).toBeGreaterThan(4750);
 expect(await page.evaluate(()=>window.arenaRasters)).toBeGreaterThan(0);
 expect(await page.evaluate(()=>window.arenaLabels)).toContain('Gardien des racines · Phase 1');
 expect(await page.locator('#message').textContent()).toContain('il ne devient vulnérable');
 await page.screenshot({path:info.outputPath('chambre-entree.png')});
 await hold('a',400);await page.clock.runFor(250);expect((await observe()).world.hero.forestBossHP||0).toBe(0);
 // Retry via normal movement, stop just within strike range.
 await hold('d',1050);await page.clock.runFor(120);let entered=await observe();
 // Keep the hero on the left of the guardian, close enough to strike.
 if(entered.world.hero.x+13>4940){await hold('a',Math.ceil((entered.world.hero.x+13-4930)/4.3*1000/60));await page.clock.runFor(100)}
 entered=await observe();expect(entered.world.hero.x+13).toBeGreaterThan(4860);
 expect(entered.world.hero.x+13).toBeLessThan(4960);
 // Re-orient without crossing the guardian.
 await hold('d',20);await page.clock.runFor(100);
 for(let cycle=0;cycle<10;cycle++){
  const st=await observe();if(st.rewards.includes('forest:donjon:guardian'))break;
  const t=st.world.hero.forestBossClock||0;
  await page.clock.runFor(Math.ceil(((42-t%156+156)%156)*1000/60));if((await observe()).world.hero.forestBossClock<156){await hold('w',20);await page.clock.runFor(830)}else await page.clock.runFor(850);
  for(let j=0;j<3;j++){await hold('f',20);await page.clock.runFor(385)}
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
