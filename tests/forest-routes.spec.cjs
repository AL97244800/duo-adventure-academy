const {test,expect}=require('@playwright/test');
// Fixtures only for rare world positions; the actual doors, movement, return,
// persistence and gate are exercised by normal controls (never dev mode).
const state=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')));
async function start(page,clock=false){await page.goto('/?autoplay=1');if(clock)await page.clock.runFor(2100);await expect(page.locator('#saveStatus')).toContainText('Sauvegardé')}
async function at(page,point,{owned=[],reward=[],hp=100,extra={},clock=false}={}){
 const fixture=await state(page);fixture.owned=[...new Set([...fixture.owned,...owned])];fixture.rewards=[...new Set([...fixture.rewards,...reward])];Object.assign(fixture.world.hero,{x:point[0]-13,y:point[1]-32,checkpoint:[point[0]-13,point[1]-32],ground:false,onIndex:-1,vx:0,vy:0,portalCD:0,safe:120,hp,...extra});
 // Install only for this navigation; preserve subsequent saves and avoid seeding on every reload.
 await page.evaluate(fixture=>sessionStorage.setItem('test-forest-fixture',JSON.stringify(fixture)),fixture);
 await page.addInitScript(()=>{const raw=sessionStorage.getItem('test-forest-fixture');if(raw){sessionStorage.removeItem('test-forest-fixture');localStorage.setItem('academy-game04',raw)}});await page.reload();if(clock){await page.clock.runFor(20);await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))}await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
}
async function door(page,id){await page.locator('canvas').first().focus();await page.keyboard.press('s');await expect.poll(async()=> (await state(page)).world.roomId,{timeout:6000}).toBe(id)}

test('grottes libres depuis les ruines, sortie de secours et carte persistantes',async({page})=>{
 await start(page);await at(page,[810,330]);await door(page,'G');const first=await state(page);expect(first.owned).toEqual([]);expect(first.rewards).toContain('forest:room:G:visited');expect(first.rewards).toContain('branch:0:1:visit');await page.reload();await expect.poll(async()=> (await state(page)).world.roomId).toBe('G');await at(page,[7588,875]);await door(page,'R');const returned=await state(page);expect(returned.world.hero.checkpoint).toEqual([797,298]);await page.locator('#worldMap').click();await expect(page.locator('[data-room="G"]')).toHaveAttribute('data-visited','true');await expect(page.locator('[data-room="R"]')).toHaveAttribute('data-current','true');
});
test('canopée verrouillée sans Plume, avec Plume aller-retour et raccourci',async({page})=>{
 await start(page);await at(page,[2485,100]);await page.locator('canvas').first().focus();await page.keyboard.press('s');await page.waitForTimeout(3300);expect((await state(page)).world.roomId).toBe('C');expect((await state(page)).rewards).not.toContain('branch:0:0:visit');await at(page,[2485,100],{owned:['jump']});await door(page,'H');await at(page,[5988,420]);await door(page,'C');await at(page,[6675,245],{owned:['jump'],reward:['branch:0:0:relic']});await door(page,'R');expect((await state(page)).world.hero.checkpoint).toEqual([1487,388]);
});
test('sanctuaire accessible avec Plume et rechargement du checkpoint',async({page})=>{
 await start(page);await at(page,[3000,420],{owned:['jump']});await door(page,'S');const st=await state(page);expect(st.owned).toEqual(['jump']);expect(st.rewards).toContain('branch:0:2:visit');await page.reload();await expect.poll(async()=> (await state(page)).world.roomId).toBe('S');await at(page,[9188,420]);await door(page,'C');expect((await state(page)).world.hero.checkpoint).toEqual([2987,388]);
});
test('porte physique du donjon : verrou sans clé, retour libre et ancien accès conservé',async({page})=>{
 test.setTimeout(60000);await start(page);await at(page,[3690,185],{owned:['jump']});await page.locator('canvas').first().focus();await page.keyboard.down('d');await page.waitForTimeout(600);await page.keyboard.up('d');await page.waitForTimeout(3000);expect((await state(page)).world.hero.x).toBeLessThanOrEqual(3714.1);expect((await state(page)).rewards).not.toContain('forest:gate:opened');
 await at(page,[3860,310],{owned:['jump']});await page.locator('canvas').first().focus();await page.keyboard.down('a');await page.keyboard.press('w');await page.waitForTimeout(820);await page.keyboard.up('a');await page.waitForTimeout(3100);expect((await state(page)).world.hero.x).toBeLessThan(3740);expect((await state(page)).world.roomId).toBe('C');
 await at(page,[3690,185],{owned:['jump'],reward:['cleared:0']});await page.locator('canvas').first().focus();await page.keyboard.down('d');await page.waitForTimeout(750);await page.keyboard.up('d');await page.waitForTimeout(3200);expect((await state(page)).world.hero.x).toBeGreaterThan(3740);expect((await state(page)).rewards).toContain('cleared:0');
});

test('migration récompenses : IDs géométrie 6 conservés sur la forêt 7',async({page})=>{
 await page.addInitScript(()=>{if(localStorage.getItem('academy-game04'))return;localStorage.setItem('academy-game04',JSON.stringify({schema:2,level:0,money:43,history:{fictif:{ok:true,tries:2}},ore:{},art:{},forged:[],owned:['jump'],credited:['0:5','0:7'],rewards:['visited:0','puzzle:forest']}))});
 await start(page);const s=await state(page);expect(s.money).toBe(43);expect(s.owned).toContain('jump');expect(s.history.fictif.tries).toBe(2);expect(s.world.gems).toHaveLength(56);expect(s.world.gems.find(g=>g.j===5)).toMatchObject({x:2260,got:true});expect(s.world.gems.find(g=>g.j===7)).toMatchObject({x:2940,got:true});expect(s.world.gems.find(g=>g.j===8)).toMatchObject({x:3060,got:false});expect(s.credited).toEqual(['0:5','0:7']);
});

test('sanctuaire : Plume seule, caisse, plaque Noki et attaque ouvrent réellement le donjon',async({page})=>{
 test.setTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.clock.install({time:new Date('2026-12-24T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-24T12:00:01Z'));await start(page,true);await at(page,[3000,420],{owned:['jump'],clock:true});await page.locator('canvas').first().focus();await page.keyboard.down('s');await page.clock.runFor(100);await page.keyboard.up('s');expect((await state(page)).world.roomId).toBe('S');
 const hold=async(k,ms)=>{await page.keyboard.down(k);await page.clock.runFor(ms);await page.keyboard.up(k)};
 // Drive the real game loop; pagehide just requests the built-in autosave for observation.
 const observe=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 await page.locator('canvas').first().focus();await hold('d',1050);let st=await observe();expect(st.rewards).toContain('branch:0:2:weight');
 await hold('a',210);await page.keyboard.down('w');await hold('a',210);await page.keyboard.up('w');await page.clock.runFor(650);st=await observe();expect(st.world.hero.y+32).toBe(330);expect(Math.abs(st.world.hero.x+13-9315)).toBeLessThan(35);
 await hold('s',120);st=await observe();expect(st.rewards).toContain('branch:0:2:plate');
 await page.keyboard.down('d');await page.keyboard.down('w');await page.clock.runFor(20);await page.keyboard.up('w');await page.clock.runFor(630);await page.keyboard.up('d');await page.clock.runFor(300);st=await observe();expect(st.world.hero.y+32).toBe(245);expect(Math.abs(st.world.hero.x+13-9485)).toBeLessThan(65);
 await hold('f',100);st=await observe();expect(st.rewards).toContain('forest:gate:opened');expect(st.owned).toEqual(['jump']);expect(st.rewards).not.toContain('branch:0:2:mechanism');await page.reload();await page.clock.runFor(2100);await expect.poll(async()=> (await state(page)).rewards.includes('forest:gate:opened')).toBe(true);
 // Reuse the earned key (not a fabricated reward) to check the physical gate and forest exit.
 await at(page,[3690,185],{clock:true});await page.locator('canvas').first().focus();await hold('d',1050);await page.clock.runFor(3300);const donjon=await state(page);expect(donjon.world.hero.x).toBeGreaterThan(3740);expect(donjon.world.roomId).toBe('D');expect(donjon.rewards).toContain('forest:gate:opened');
 // The exit is now blocked until a real guardian victory.
 await at(page,[5105,420],{clock:true});await page.clock.runFor(200);expect((await observe()).world.mode).toBe('play');
 await at(page,[4938,420],{clock:true,extra:{safe:0}});await page.locator('canvas').first().focus();
 let fresh=await observe();await hold('f',20);await page.clock.runFor(250);
 expect((await observe()).world.hero.forestBossHP).toBe(fresh.world.hero.forestBossHP);
 await page.clock.runFor(900);const hurtByWave=await observe();expect(hurtByWave.world.hero.hp).toBeLessThan(100);
 // Normal attack inputs only; timing follows saved frame counter. The snapshot
 // fixture places the hero but does not award victory or alter the guardian.
 for(let cycle=0;cycle<10;cycle++){
   let current=await observe();if(current.rewards.includes('forest:donjon:guardian'))break;
   let t=current.world.hero.forestBossClock||0;
   // Jump over the next ground wave; land in the recovery period.
   let ms=((42-t%156+156)%156)*1000/60;await page.clock.runFor(Math.ceil(ms));if((await observe()).world.hero.forestBossClock<156){await hold('w',20);await page.clock.runFor(830)}else await page.clock.runFor(850);
   for(let j=0;j<3;j++){await hold('f',20);await page.clock.runFor(385)}
   if(cycle===0){const partial=await observe();expect(partial.world.hero.forestBossHP).toBeLessThan(8);expect(partial.world.hero.forestBossHP).toBeGreaterThan(0);await page.reload();await page.clock.runFor(100);await page.locator('canvas').first().focus();const resumed=await observe();expect(resumed.world.hero.forestBossHP).toBe(partial.world.hero.forestBossHP);expect(resumed.world.hero.forestBossClock).toBeLessThan(54)}
 }
 const won=await observe();expect(won.rewards).toContain('forest:donjon:guardian');expect(won.owned).toEqual(['jump']);expect(won.world.hero.hp).toBeGreaterThanOrEqual(hurtByWave.world.hero.hp);expect(won.money).toBe(hurtByWave.money+25);
 await page.reload();await page.clock.runFor(100);const reloaded=await observe();expect(reloaded.rewards.filter(k=>k==='forest:donjon:guardian')).toHaveLength(1);expect(reloaded.money).toBe(won.money);
 await at(page,[5105,420],{clock:true});await page.clock.runFor(3500);await expect.poll(async()=> (await state(page)).rewards.includes('cleared:0'),{timeout:10000}).toBe(true);expect((await state(page)).level).toBe(1);expect(errors).toEqual([]);
});

test('snapshot dans un vide entre salles : reprendre à l’entrée sans perdre la progression',async({page})=>{
 await start(page);await at(page,[5500,420],{owned:['jump'],reward:['puzzle:forest']});await expect.poll(async()=> (await state(page)).world.roomId).toBe('A');const s=await state(page);expect(s.owned).toContain('jump');expect(s.rewards).toContain('puzzle:forest');expect(s.world.hero.x).toBeLessThan(100);
});

test('gardien : mort et reprise près du donjon sans perte durable',async({page},info)=>{
 test.setTimeout(45000);await page.clock.install({time:new Date('2026-12-24T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-24T12:00:01Z'));await start(page,true);
 await at(page,[4938,420],{owned:['jump'],reward:['forest:gate:opened'],hp:1,extra:{safe:0,forestBossHP:2},clock:true});
 const observe=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 await page.clock.runFor(100);const before=await observe();expect(before.world.hero.checkpoint).toEqual([4667,388]);await page.clock.runFor(1200);const down=await observe();expect(down.world.hero.dead).toBeGreaterThan(0);expect(down.rewards).not.toContain('forest:donjon:guardian');
 await page.clock.runFor(3400);const revived=await observe();expect(revived.world.hero.dead).toBe(0);expect(revived.world.hero.hp).toBeGreaterThan(0);expect(revived.world.hero.forestBossHP).toBe(0);expect(revived.world.hero.forestBossClock).toBe(0);expect(revived.world.hero.x).toBeCloseTo(4667,1);expect(revived.world.hero.checkpoint).toEqual([4667,388]);expect(revived.rewards).toEqual(before.rewards);expect(revived.owned).toEqual(['jump']);expect(revived.money).toBe(before.money);await page.screenshot({path:info.outputPath('refuge-reprise.png')});
 await page.reload();await page.clock.runFor(100);const loaded=await observe();expect(loaded.world.hero.x).toBeCloseTo(4667,1);expect(loaded.world.hero.checkpoint).toEqual([4667,388]);expect(loaded.world.hero.forestBossHP).toBe(0);
 await page.locator('canvas').first().focus();await page.keyboard.down('d');await page.clock.runFor(400);await page.keyboard.up('d');await page.clock.runFor(130);const rematch=await observe();expect(rematch.world.hero.x+13).toBeGreaterThan(4750);expect(rematch.world.hero.forestBossHP).toBe(8);expect(rematch.world.hero.checkpoint).toEqual([4667,388]);expect(rematch.money).toBe(before.money);expect(rematch.rewards).toEqual(before.rewards);
});

test('gardien : forêt historiquement terminée conserve accès sans nouvelle récompense',async({page})=>{
 await page.clock.install({time:new Date('2026-12-24T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-24T12:00:01Z'));await start(page,true);
 await at(page,[5105,420],{owned:['jump'],reward:['cleared:0'],clock:true});
 const before=await state(page);await page.clock.runFor(3500);
 const after=await state(page);expect(after.level).toBe(1);expect(after.rewards).toContain('cleared:0');expect(after.rewards).not.toContain('forest:donjon:guardian');expect(after.money).toBe(before.money);
});

test('gardien phase 2 : ronces hautes au sol sans danger, saut au mauvais moment puni',async({page})=>{
 test.setTimeout(45000);await page.clock.install({time:new Date('2026-12-24T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-24T12:00:01Z'));await start(page,true);
 // Reprise d'une sauvegarde à mi-vie sans phase persistée : commence toujours par l'onde connue.
 await at(page,[4938,420],{owned:['jump'],reward:['forest:gate:opened'],extra:{safe:0,forestBossHP:4},clock:true});await page.locator('canvas').first().focus();
 const observe=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world.hero});
 const advance=async(target)=>{const h=await observe();await page.clock.runFor(Math.ceil(((target-h.forestBossClock+312)%312)*1000/60));return observe()};
 const before=await advance(156+45);expect(before.forestBossClock).toBeGreaterThanOrEqual(156+44);expect(before.forestBossClock).toBeLessThan(156+54);
 const safeGround=await advance(156+75);expect(safeGround.hp).toBeCloseTo(before.hp,3);
 const second=await advance(156+42);expect(second.forestBossClock).toBeLessThan(156+54);
 await page.keyboard.press('w');await page.clock.runFor(450);const punished=await observe();expect(punished.forestBossClock).toBeGreaterThanOrEqual(156+68);expect(punished.hp).toBeLessThan(second.hp);expect(punished.forestBossHP).toBe(4);
});

test('refuge du donjon : repos volontaire avant le combat et reprise intégrale du gardien',async({page})=>{
 test.setTimeout(45000);await page.clock.install({time:new Date('2026-12-24T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-24T12:00:01Z'));await start(page,true);
 // Position and low-life fixture; actual rest and retreat use normal inputs.
 await at(page,[4680,420],{owned:['jump'],reward:['forest:gate:opened'],hp:30,extra:{regen:0,safe:0},clock:true});await page.locator('canvas').first().focus();
 const observe=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 const hold=async(k,ms)=>{await page.keyboard.down(k);await page.clock.runFor(ms);await page.keyboard.up(k)};
 const initial=await observe();await hold('s',3000);expect((await observe()).world.hero.hp).toBeCloseTo(initial.world.hero.hp,1);
 await hold('s',4500);const rested=await observe();expect(rested.world.hero.hp).toBeGreaterThan(initial.world.hero.hp+35);expect(rested.world.hero.hp).toBeLessThanOrEqual(100);expect(rested.world.hero.forestBossHP||0).toBe(0);
 expect(rested.money).toBe(initial.money);expect(rested.owned).toEqual(initial.owned);
 await hold('d',400);await page.clock.runFor(250);const inFight=await observe();expect(inFight.world.hero.forestBossHP).toBe(8);
 await hold('a',400);await page.clock.runFor(250);const outside=await observe();expect(outside.world.hero.forestBossHP).toBe(0);expect(outside.rewards).not.toContain('forest:donjon:guardian');
 await page.reload();await page.clock.runFor(150);const reloaded=await observe();expect(reloaded.world.hero.hp).toBeGreaterThanOrEqual(outside.world.hero.hp);expect(reloaded.world.hero.hp).toBeLessThan(outside.world.hero.hp+1);expect(reloaded.money).toBe(initial.money);expect(reloaded.owned).toEqual(initial.owned);
});


test('ancien snapshot mort dans la chambre : reprise au refuge et aucun gain',async({page})=>{
 test.setTimeout(45000);await page.clock.install({time:new Date('2026-12-30T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-30T12:00:01Z'));await start(page,true);
 // Simulate an existing, older v2 saved death, with the old in-arena checkpoint.
 await at(page,[4938,420],{owned:['jump'],reward:['forest:gate:opened','puzzle:forest'],hp:0,extra:{dead:90,safe:0,forestBossHP:2},clock:true});
 const observe=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 const before=await observe();expect(before.world.hero.dead).toBeGreaterThan(0);expect(before.world.hero.checkpoint).toEqual([4925,388]);
 await page.clock.runFor(1700);const revived=await observe();
 expect(revived.world.hero.dead).toBe(0);expect(revived.world.hero.x).toBeCloseTo(4667,1);expect(revived.world.hero.y).toBe(388);expect(revived.world.hero.checkpoint).toEqual([4667,388]);expect(revived.world.hero.forestBossHP).toBe(0);expect(revived.money).toBe(before.money);expect(revived.owned).toEqual(before.owned);expect(revived.rewards).toEqual(before.rewards);expect(revived.credited).toEqual(before.credited);expect(revived.history).toEqual(before.history);
});
