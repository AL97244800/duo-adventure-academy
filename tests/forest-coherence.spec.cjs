const {test,expect}=require('@playwright/test');

// Synthetic starting snapshots solely to isolate each hazard and mining interaction.
// Real keyboard inputs and normal gameplay entry; no dev mode or runtime function calls.
test('forêt : les trois pièges visibles blessent, le minerai reste récoltable une seule fois',async({page})=>{
  test.setTimeout(120000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.clock.install({time:new Date('2026-12-29T15:00:00Z')});
  await page.clock.pauseAt(new Date('2026-12-29T15:00:01Z'));
  await page.addInitScript(()=>{const v=sessionStorage.getItem('coherence-fixture');if(v){sessionStorage.removeItem('coherence-fixture');localStorage.setItem('academy-game04',v)}});
  await page.goto('/?autoplay=1');await page.clock.runFor(2500);
  const observe=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
  const seed=await observe();
  const identities=w=>({platforms:w.platforms.map(p=>[p.bx,p.by,p.w,p.h,p.moving,p.fragile]),enemies:w.enemies.map(e=>[e.type,e.bx,e.by,e.phase]),gems:w.gems.map(e=>[e.x,e.y,e.j]),loot:w.loot.map(e=>[e.x,e.y,e.j,e.kind])});
  async function restore(x,y,safe=0){
    const fixture=structuredClone(seed);fixture.money=43;fixture.owned=['jump'];
    // Disable enemies only in this isolated test so damage is attributable to a trap.
    fixture.world.enemies.forEach(e=>{e.alive=false});
    Object.assign(fixture.world.hero,{x,y,checkpoint:[x,y],ground:false,onIndex:-1,vx:0,vy:0,portalCD:0,safe,hp:100});
    await page.evaluate(f=>sessionStorage.setItem('coherence-fixture',JSON.stringify(f)),fixture);
    await page.reload();await page.clock.runFor(90);
    const s=await observe();expect(s.world.revision).toBe(7);
    expect(identities(s.world)).toEqual(identities(seed.world));
    expect(s.owned).toEqual(['jump']);
    return s;
  }
  for(const x of [1120,1640,4540]){
    const s=await restore(x+2,388);
    expect(s.world.hero.x).toBeCloseTo(x+2,0);
    expect(s.world.hero.hp).toBe(68); // 25 damage * 1.25, rounded upward (Expert).
    expect(s.money).toBe(43);
    expect(s.world.hero.dead).toBe(0);
  }
  const cliff=await restore(3540,153);
  expect(cliff.world.hero.x).toBeCloseTo(3540,0);
  expect(cliff.world.hero.y).toBe(153);expect(cliff.world.hero.hp).toBe(100);
  expect(cliff.world.roomId).toBe('C');expect(cliff.money).toBe(43);
  const ore=seed.world.loot.find(a=>a.kind==='ore'&&a.x>680&&a.x<1090);
  expect(ore).toBeTruthy();
  let s=await restore(ore.x-25,ore.y-8,120);
  const before=s.ore.Fer||0;
  await page.locator('canvas').first().focus();await page.keyboard.press('f');await page.clock.runFor(130);
  s=await observe();expect(s.ore.Fer).toBe(before+1);expect(s.credited).toContain('0:ore:'+ore.j);
  await page.keyboard.press('f');await page.clock.runFor(500);await page.reload();await page.clock.runFor(90);
  s=await observe();expect(s.ore.Fer).toBe(before+1);expect(s.credited.filter(k=>k==='0:ore:'+ore.j)).toHaveLength(1);
  expect(errors).toEqual([]);
});
