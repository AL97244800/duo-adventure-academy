const {test,expect}=require('@playwright/test');
const player=page=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));const {world,money,owned}=JSON.parse(localStorage.getItem('academy-game04'));return {x:world.hero.x,y:world.hero.y,hp:world.hero.hp,money,owned}});
test('Menu catégorisé : arrêt des commandes et reprise sans perte, boutique et actions préservées',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?autoplay=1');
 await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 await page.keyboard.down('d');await page.waitForTimeout(100);await page.locator('#gameMenu').click();const before=await player(page);await page.waitForTimeout(250);await page.keyboard.up('d');await page.keyboard.down('d');await page.waitForTimeout(200);await page.keyboard.up('d');const paused=await player(page);expect(paused).toEqual(before);
 expect(await page.locator('#gameToolbar').evaluate(el=>el.inert)).toBe(true);
 await page.locator('#homeLearningGroup button').click();await expect(page.locator('#schoolQuestion')).toBeVisible();await page.locator('#schoolClose').click();
 await page.locator('#gameMenu').click();await page.locator('#shop').click();await expect(page.locator('#store')).toBeVisible();await page.locator('#leave').click();
 await page.locator('#gameMenu').click();await page.locator('#homeProfiles').click();await expect(page.locator('#profilePanel')).toBeVisible();await page.locator('#profileClose').click();await expect(page.locator('#academyHome')).toBeVisible();
 await page.locator('#homePlay').click();await expect(page.locator('#academyHome')).toBeHidden();expect(await page.locator('#gameToolbar').evaluate(el=>el.inert)).toBe(false);
 const resumed=await player(page);expect(resumed.money).toBe(before.money);expect(resumed.owned).toEqual(before.owned);
 await page.keyboard.down('d');await page.waitForTimeout(180);await page.keyboard.up('d');expect((await player(page)).x).toBeGreaterThan(resumed.x);expect(errors).toEqual([]);
});
test('portrait : loupe hors navigation clavier sous le menu, réactivée à la reprise',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});try{const page=await ctx.newPage();await page.goto('/?autoplay=1');
 await expect(page.locator('#portraitDetailToggle')).toBeVisible();await page.locator('#gameMenu').click();
 expect(await page.locator('#portraitDetail').evaluate(el=>el.inert)).toBe(true);
 await page.locator('#homePlay').click();expect(await page.locator('#portraitDetail').evaluate(el=>el.inert)).toBe(false);
 await page.locator('#portraitDetailToggle').click();await expect(page.locator('#portraitDetailCanvas')).toBeVisible();
 }finally{await ctx.close()}
});
