const {tapMap}=require('./hud-test-helpers.cjs');
const {test,expect}=require('@playwright/test');
const get=page=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
test('carte : découverte progressive, porte des grottes réelle et retour connu sans spoiler',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install({time:new Date('2026-12-24T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-24T12:00:01Z'));await page.goto('/?autoplay=1');await page.clock.runFor(2000);
 const map=page.locator('#forestChart');await page.locator('#worldMap').click();await expect(map).toBeVisible();
 await expect(map.locator('[data-room="A"]')).toHaveAttribute('data-current','true');await expect(map.locator('[data-room="R"]')).toHaveAttribute('data-known','true');
 for(const id of ['H','G','S','D'])await expect(map.locator('[data-room="'+id+'"]')).toHaveAttribute('data-known','false');
 await expect(page.locator('[data-passage="A-R"]')).toHaveAttribute('data-open','true');await expect(page.locator('[data-point="checkpoint"]')).toContainText('Clairière');await expect(page.locator('[data-point="chest"]')).toHaveCount(0);
 await page.locator('#collectionClose').click();await page.locator('canvas').first().focus();
 const hold=async(k,ms)=>{await page.keyboard.down(k);await page.clock.runFor(ms);await page.keyboard.up(k)};
 await hold('d',2000);await page.keyboard.down('d');await page.keyboard.press('w');await page.clock.runFor(1020);await page.keyboard.up('d');await hold('s',100);
 expect((await get(page)).world.roomId).toBe('G');
 await page.keyboard.press('m');await expect(map).toBeVisible();
 await expect(map.locator('[data-room="G"]')).toHaveAttribute('data-current','true');await expect(map.locator('[data-player="G"]')).toBeVisible();
 await expect(page.locator('[data-passage="R-G"]')).toHaveAttribute('data-open','true');
 await expect(page.locator('[data-passage="G-R"]')).toHaveAttribute('data-open','true');await expect(page.locator('[data-passage="R-C"]')).toContainText('Plume');
 await expect(page.locator('[data-passage="H-R-raccourci"],[data-passage="G-S-option"]')).toHaveCount(0);
 await expect(page.locator('[data-point="stele"]')).toBeVisible();await expect(page.locator('[data-point="chest"]')).toBeVisible();
 const before=(await get(page)).world.hero;await hold('d',250);const after=(await get(page)).world.hero;expect(after.x).toBe(before.x);
 await page.locator('#collectionClose').click();await page.reload();await page.clock.runFor(500);await page.locator('#worldMap').click();
 await expect(map.locator('[data-room="G"]')).toHaveAttribute('data-current','true');await expect(page.locator('[data-passage="R-G"]')).toBeVisible();expect(errors).toEqual([]);
});
test('carte : arêtes directionnelles du graphe, verrous et déverrouillage connus sur mobile',async({browser})=>{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 try {
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 // Example profile from a previous legitimate exploration: fixture only; actual map opened via touch.
 const fixture=await get(page);fixture.rewards=[...new Set([...fixture.rewards,'forest:room:R:visited','forest:room:C:visited','forest:room:D:visited','forest:room:H:visited','branch:0:0:visit','seen:rune','quest:0:started'])];
 fixture.world.hero.x=2255;fixture.world.hero.y=93;fixture.world.hero.checkpoint=[2255,93];fixture.world.hero.onIndex=-1;fixture.world.roomId='C';fixture.owned=[];
 await page.evaluate(f=>sessionStorage.setItem('test-map',JSON.stringify(f)),fixture);
 await page.addInitScript(()=>{const s=sessionStorage.getItem('test-map');if(s){sessionStorage.removeItem('test-map');localStorage.setItem('academy-game04',s)}});
 await page.reload();await tapMap(page);
 await expect(page.locator('[data-passage="R-C"]')).toHaveAttribute('data-open','false');await expect(page.locator('[data-passage="C-R"]')).toHaveAttribute('data-open','true');
 await expect(page.locator('[data-passage="C-D"]')).toHaveAttribute('data-open','false');await expect(page.locator('[data-passage="D-C"]')).toHaveAttribute('data-open','true');
 await expect(page.locator('[data-link="C-R"]')).toHaveAttribute('data-status','mixed');
 await expect(page.locator('[data-point="quest"]')).toBeVisible();
 const actual=await page.locator('[data-passage]').evaluateAll(els=>els.map(e=>e.dataset.passage));const real=await page.evaluate(()=>AcademyForest.adult.edges.map(e=>e.id));expect(actual.every(id=>real.includes(id))).toBe(true);
 await expect(page.locator('[data-room="C"]')).toHaveAttribute('data-current','true');
 expect(await page.locator('#forestChart').evaluate(el=>el.getBoundingClientRect().right<=innerWidth)).toBe(true);
 await page.getByRole('button',{name:'Fermer la carte'}).tap();
 fixture.owned=['jump'];fixture.rewards.push('forest:gate:opened','branch:0:0:relic');
 await page.evaluate(f=>sessionStorage.setItem('test-map',JSON.stringify(f)),fixture);await page.reload();await tapMap(page);
 await expect(page.locator('[data-passage="R-C"]')).toHaveAttribute('data-open','true');await expect(page.locator('[data-passage="C-D"]')).toHaveAttribute('data-open','true');
 await expect(page.locator('[data-passage="H-R-raccourci"]')).toHaveAttribute('data-open','true');await expect(page.locator('[data-passage="R-H-raccourci"]')).toHaveAttribute('data-open','true');
 await page.locator('#collectionClose').tap();
 }finally{await page.close()}
});
