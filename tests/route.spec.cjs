const {test,expect}=require('@playwright/test');

// Read-only evidence from the actual game's normal-profile autosave. The test
// exercises the UI exclusively; no developer mode, save injection or mutations.
const save=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')||'null'));
async function openNewAdventure(page){
  await page.goto('/');
  await expect(page.locator('#academyHome')).toBeVisible();
  await expect(page.locator('#homeDifficulty')).toHaveValue('expert');
  await page.locator('#homePlay').click();
  await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
  const s=await save(page);
  expect(s.level).toBe(0);expect(s.owned).toEqual([]);expect(s.history).toEqual({});
  expect(s.money).toBe(10);
}
async function answerSection(page,tense,minimum){
  const answered=new Set();
  for(let i=0;i<12;i++){
    const card=await page.evaluate(()=>{
      const verb=document.querySelector('#schoolQuestion .cueVerb strong')?.textContent;
      const tense=document.querySelector('#schoolQuestion .cueTense strong')?.textContent;
      const person=document.querySelector('#schoolQuestion .cuePerson strong')?.textContent;
      return AcademySchool.cards.find(c=>{const [v,t,p]=c.prompt.split(' · ');return v===verb&&t===tense&&p?.replace(/\s*\(.*\)$/,'')===person});
    });
    expect(card).toBeTruthy();expect(['être','avoir']).toContain(card.verb);expect(card.id).toContain('|'+tense+'|');expect(answered.has(card.id)).toBe(false);answered.add(card.id);
    await page.locator('#schoolAnswer').fill(card.a);
    await page.locator('#schoolValidate').click();
    await expect(page.locator('#schoolFeedback')).toContainText('Bravo');
    if((await page.locator('#masteryStatus').innerText()).includes('Objectif d’entraînement atteint'))break;
    await page.locator('#schoolValidate').click();
  }
  expect(answered.size).toBeGreaterThanOrEqual(minimum);expect(answered.size).toBeLessThanOrEqual(12);
  await expect(page.locator('#masteryStatus')).toContainText('Objectif d’entraînement atteint');
  const learned=await save(page);
  for(const id of answered)expect(learned.history[id]).toMatchObject({ok:true,independent:true,tries:1});
  expect(learned.money).toBeGreaterThanOrEqual(20);
  return answered;
}
async function learnPlumeThroughUI(page){
  await page.locator('#journal').click();
  await expect(page.locator('#questAction')).toHaveText('Commencer l’entraînement');
  await page.locator('#questAction').click();
  await expect(page.locator('#schoolQuestion')).toBeVisible();
  const answered=await answerSection(page,'indicatif présent',8);
  await page.locator('#schoolClose').click();
  await page.locator('#journal').click();
  await expect(page.locator('#questAction')).toHaveText('Voir le marchand');
  await page.locator('#questAction').click();
  await expect(page.locator('#store')).toBeVisible();
  await expect(page.locator('[data-buy="jump"]')).toBeEnabled();
  return answered;
}

test('parcours normal : apprentissage, achat de Plume, retour du marchand et rechargement',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openNewAdventure(page);
  await page.locator('#gameMenu').click();await page.locator('#shop').click();
  await expect(page.locator('#store')).toBeVisible();await expect(page.locator('[data-buy="jump"]')).toBeDisabled();
  await page.locator('#leave').click();await expect(page.locator('#store')).toBeHidden();
  const answered=await learnPlumeThroughUI(page),balance=(await save(page)).money;
  await page.locator('[data-buy="jump"]').click();
  await expect(page.locator('[data-buy="jump"]')).toBeDisabled();
  await page.locator('#leave').click();await expect(page.locator('#store')).toBeHidden();
  await expect.poll(async()=>{const s=await save(page);return {level:s.level,plume:s.owned.includes('jump'),money:s.money}}).toEqual({level:0,plume:true,money:balance-20});
  await page.reload();await expect(page.locator('#academyHome')).toBeVisible();await page.locator('#homePlay').click();
  await page.locator('#inventory').click();await expect(page.locator('#collectionContent')).toContainText('Plume magique');
  await page.locator('#collectionClose').click();
  const restored=await save(page);for(const id of answered)expect(restored.history[id]).toMatchObject({ok:true,independent:true,tries:1});
  expect(restored.owned).toContain('jump');expect(restored.level).toBe(0);expect(errors).toEqual([]);
});


// A virtual clock makes keyboard timing reproducible. It advances the game's
// own requestAnimationFrame loop. No direct physics or storage state alterations.
async function startRoute(page){
  await page.clock.install({time:new Date('2026-12-24T12:00:00Z')});
  await page.clock.pauseAt(new Date('2026-12-24T12:00:01Z'));
  await page.goto('/?autoplay=1');await page.clock.runFor(2000);
  await page.locator('canvas').first().focus();
}
async function runKey(page,key,ms){await page.keyboard.down(key);await page.clock.runFor(ms);await page.keyboard.up(key)}
async function tapKey(page,key){await page.keyboard.press(key);await page.clock.runFor(20)}
async function jumpRight(page,ms){await page.keyboard.down('d');await tapKey(page,'w');await page.clock.runFor(ms);await page.keyboard.up('d')}
async function jumpDashRight(page,apexMs,afterDashMs){await page.keyboard.down('d');await tapKey(page,'w');await page.clock.runFor(apexMs);await tapKey(page,'g');await page.clock.runFor(afterDashMs);await page.keyboard.up('d')}
async function observeRoute(page,label){
  // The actual inventory pauses gameplay, not the autosave. Read the resulting
  // save only for assertions, then close the menu and restore keyboard focus.
  await page.locator('#inventory').click({force:true});await page.clock.runFor(2050);
  const s=await save(page),h=s.world.hero;
  console.log(label,JSON.stringify({x:h.x,y:h.y,hp:h.hp,dead:h.dead,ground:h.ground,checkpoint:h.checkpoint,money:s.money,owned:s.owned}));
  await page.locator('#collectionClose').click({force:true});await page.locator('canvas').first().focus();
  expect(h.dead).toBe(0);return s;
}
async function approachHighLedge(page,visitGrottes=false){
  await startRoute(page);
  const initial=await observeRoute(page,'profil neuf');expect(initial.owned).toEqual([]);expect(initial.level).toBe(0);
  await runKey(page,'d',2000);expect((await observeRoute(page,'avant le premier ravin')).world.hero.x).toBeGreaterThan(500);
  await jumpRight(page,1000);const landing=await observeRoute(page,'premier ravin franchi');expect(landing.world.hero.x).toBeGreaterThan(700);
  if(visitGrottes){expect(Math.abs(landing.world.hero.x+13-810)).toBeLessThan(38);expect(landing.world.hero.y+32).toBe(330);await tapKey(page,'s');const cave=await observeRoute(page,'grottes libres sans pouvoir');expect(cave.world.roomId).toBe('G');expect(cave.owned).toEqual([]);await page.clock.runFor(1100);await tapKey(page,'s');expect((await observeRoute(page,'retour ruines')).world.roomId).toBe('R');}
  await jumpRight(page,850);expect((await observeRoute(page,'appui à x950')).world.hero.x).toBeGreaterThan(950);
  await jumpRight(page,950);expect((await observeRoute(page,'second ravin franchi')).world.hero.x).toBeGreaterThan(1250);
  await runKey(page,'d',600);await observeRoute(page,'avant x1540');
  await jumpRight(page,900);const ledge=await observeRoute(page,'appui abaissé à x1540');
  expect(ledge.world.hero.x).toBeGreaterThan(1600);expect(ledge.world.hero.x).toBeLessThan(1700);expect(ledge.world.hero.y).toBe(278);expect(ledge.world.hero.ground).toBe(true);
}

test('falaise : verrou sans Plume par saut+dash, achat au pied, reload, double saut et retour sans bottes',async({page})=>{
  test.setTimeout(120000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await approachHighLedge(page,true);
  await runKey(page,'d',800);const near=await observeRoute(page,'appui x1740');
  expect(near.world.hero.x).toBeGreaterThan(1800);expect(near.world.hero.x).toBeLessThan(1900);expect(near.world.hero.y).toBe(293);
  await jumpDashRight(page,430,650);await page.clock.runFor(500);
  const blocked=await observeRoute(page,'saut+dash de base bloqué');
  expect(blocked.owned).toEqual([]);expect(blocked.world.hero.x).toBeLessThanOrEqual(2174.01);expect(blocked.world.hero.x).toBeGreaterThan(2100);expect(blocked.world.hero.y).toBe(388);
  await page.clock.resume();await learnPlumeThroughUI(page);await page.locator('[data-buy="jump"]').click();await page.locator('#leave').click();
  await expect.poll(async()=>{const s=await save(page);return s.owned.includes('jump')}).toBe(true);
  await page.reload();await page.clock.pauseAt(await page.evaluate(()=>Date.now()+100));
  const reloaded=await observeRoute(page,'Plume acquise et retour marchand rechargé');
  expect(reloaded.owned).toEqual(['jump']);expect(reloaded.world.hero.x).toBeCloseTo(blocked.world.hero.x,0);expect(reloaded.world.hero.y).toBe(388);
  await page.keyboard.down('d');await tapKey(page,'w');await page.clock.runFor(390);await tapKey(page,'w');await page.clock.runFor(1150);await page.keyboard.up('d');
  const crossed=await observeRoute(page,'double saut franchissant vraiment la falaise');
  expect(crossed.world.hero.x).toBeGreaterThan(2250);expect(crossed.world.hero.y).toBeLessThanOrEqual(93);expect(crossed.world.hero.ground).toBe(true);
  // Walk/jump to the canopy portal, then return to the exact high entrance.
  await page.keyboard.down('d');await tapKey(page,'w');await page.clock.runFor(210);await page.keyboard.up('d');await page.clock.runFor(1000);
  const entrance=await observeRoute(page,'entrée canopée');expect(Math.abs(entrance.world.hero.x+13-2485)).toBeLessThan(38);expect(entrance.world.hero.y+32).toBe(100);
  await tapKey(page,'s');const canopy=await observeRoute(page,'canopée atteinte par porte réelle');expect(canopy.world.roomId).toBe('H');expect(canopy.rewards).toContain('forest:room:H:visited');
  await page.clock.runFor(1100);await tapKey(page,'s');const main=await observeRoute(page,'retour canopée');expect(main.world.roomId).toBe('C');expect(main.world.hero.checkpoint).toEqual([2472,68]);
  await runKey(page,'a',1500);await page.clock.runFor(1000);
  const returned=await observeRoute(page,'retour par clavier côté ouest');
  expect(returned.world.hero.x).toBeLessThan(2175);expect(returned.owned).toEqual(['jump']);expect(errors).toEqual([]);
});

test('falaise : même Bottes + Cristal de foudre ne contournent pas le verrou Plume',async({page})=>{
  test.setTimeout(120000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await approachHighLedge(page);
  await page.clock.resume();await page.locator('#noki').click();
  await page.locator('#schoolTree').getByRole('button',{name:/Être et avoir au futur simple/}).click();
  const answered=await answerSection(page,'futur simple',10);expect(answered.size).toBeGreaterThanOrEqual(10);
  await page.locator('#schoolClose').click();await page.locator('#gameMenu').click();await page.locator('#shop').click();
  await expect(page.locator('[data-buy="jump"]')).toBeDisabled();
  await page.locator('[data-buy="boots"]').click();await page.locator('[data-buy="dash"]').click();await page.locator('#leave').click();
  await page.clock.pauseAt(await page.evaluate(()=>Date.now()+100));await observeRoute(page,'bottes+dash achetés sans Plume');
  await runKey(page,'d',80);const edge=await observeRoute(page,'bord de l’appui, équipements améliorés');
  expect(edge.owned).toEqual(['boots','dash']);expect(edge.world.hero.x).toBeGreaterThan(1650);expect(edge.world.hero.x).toBeLessThan(1700);expect(edge.world.hero.y).toBe(278);expect(edge.world.hero.ground).toBe(true);
  await jumpDashRight(page,430,850);await page.clock.runFor(600);
  const blocked=await observeRoute(page,'saut+dash amélioré et bottes bloqué');
  expect(blocked.owned).toEqual(['boots','dash']);expect(blocked.world.hero.x).toBeGreaterThan(2100);expect(blocked.world.hero.x).toBeLessThanOrEqual(2174.01);expect(blocked.world.hero.y).toBe(388);expect(errors).toEqual([]);
});
