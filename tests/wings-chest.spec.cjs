const {test,expect}=require('@playwright/test');
test('coffre des ailes : état dessiné et prime unique après Plume, reprise historique',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:1365,height:632});
 await page.addInitScript(()=>{const raw=sessionStorage.getItem('chest-fixture');if(raw){sessionStorage.removeItem('chest-fixture');localStorage.setItem('academy-game04',raw)}});
 await page.clock.install();await page.goto('/?autoplay=1');await page.clock.runFor(1900);
 const save=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 const sample=()=>page.locator('canvas').first().evaluate(c=>{const ctx=c.getContext('2d');return Array.from(ctx.getImageData(330,370,50,50).data).join(',')});
 const locked=await sample();const s=await save();
 // Profil entièrement fictif : présence de Plume, sauvegarde près de l'ancre du coffre.
 s.owned=['jump'];s.world.hero.x=342;s.world.hero.y=388;s.world.hero.checkpoint=[342,388];s.world.hero.safe=120;s.world.roomId='A';
 await page.evaluate(s=>sessionStorage.setItem('chest-fixture',JSON.stringify(s)),s);await page.reload();await page.clock.runFor(300);
 const ready=await sample();expect(ready).not.toEqual(locked);
 await page.keyboard.press('r');await page.clock.runFor(250);const opened=await save();expect(opened.money).toBe(s.money+15);expect(opened.rewards).toContain('secret:forest');
 expect(await sample()).not.toEqual(ready);await page.keyboard.press('r');await page.clock.runFor(200);expect((await save()).money).toBe(opened.money);
 await page.reload();await page.clock.runFor(300);const reloaded=await save();expect(reloaded.money).toBe(opened.money);expect(reloaded.rewards).toContain('secret:forest');expect(errors).toEqual([]);
});
