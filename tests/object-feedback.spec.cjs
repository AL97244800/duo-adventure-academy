const {test,expect}=require('@playwright/test');
// Fictitious profile fixture places avatar near the actual forest essence.
// The real game loop controls proximity, health, collection and reload.
const observe=page=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
async function start(page){await page.clock.install({time:new Date('2026-12-24T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-24T12:00:01Z'));await page.goto('/?autoplay=1');await page.clock.runFor(2100);await expect(page.locator('#saveStatus')).toContainText('Sauvegardé')}
async function place(page,loot,hp){const fixture=await observe(page);Object.assign(fixture.world.hero,{x:loot.x-13,y:loot.y-4,checkpoint:[loot.x-13,loot.y-4],ground:false,onIndex:-1,vx:0,vy:0,portalCD:0,safe:120,hp,regen:0,poison:0});await page.evaluate(f=>sessionStorage.setItem('test-object-fixture',JSON.stringify(f)),fixture);await page.addInitScript(()=>{const raw=sessionStorage.getItem('test-object-fixture');if(raw){sessionStorage.removeItem('test-object-fixture');localStorage.setItem('academy-game04',raw)}});await page.reload();await page.clock.runFor(100)}
test('Essence identifiée à vie pleine, collecte réelle, gain exact et conservation au reload',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await start(page);
 const first=await observe(page);const heal=first.world.loot.find(a=>a.kind==='heal'&&a.x>680&&a.x<2200);expect(heal).toBeTruthy();
 await place(page,heal,100);
 await expect(page.locator('#message')).toContainText('Essence de vitalité');
 await expect(page.locator('#message')).toContainText('Vitalité maximale');
 if(process.env.ACADEMY_OBJECT_SCREENSHOTS)await page.screenshot({fullPage:true,path:process.env.ACADEMY_OBJECT_SCREENSHOTS+'/essence-vie-pleine.png'});
 expect((await observe(page)).world.loot.find(a=>a.j===heal.j&&a.kind==='heal').got).toBe(false);
 await place(page,heal,40);
 await expect(page.locator('#pickupAnnouncement')).toContainText('Essence absorbée : +35 PV');await expect(page.locator('#pickupFeedback')).toBeVisible();await expect(page.locator('#pickupFeedback')).toHaveText('♥ +35 PV');
 if(process.env.ACADEMY_OBJECT_SCREENSHOTS)await page.screenshot({fullPage:true,path:process.env.ACADEMY_OBJECT_SCREENSHOTS+'/essence-collectee.png'});
 const collected=await observe(page);expect(collected.world.hero.hp).toBe(75);expect(collected.world.loot.find(a=>a.j===heal.j&&a.kind==='heal').got).toBe(true);
 await page.reload();await page.clock.runFor(250);
 const reloaded=await observe(page);expect(reloaded.world.loot.find(a=>a.j===heal.j&&a.kind==='heal').got).toBe(true);expect(reloaded.world.hero.hp).toBe(75);expect(errors).toEqual([]);
});
