const {tapExamine}=require('./hud-test-helpers.cjs');
const {test,expect}=require('@playwright/test');
for(const [width,height] of [[1000,780],[390,844],[667,375]])test('Stèle scénarisée, sans perte ni duplication '+width+'×'+height,async({browser})=>{
 test.setTimeout(60000); // Shared CPU: keep all real interactions and reload assertions.
 const ctx=await browser.newContext({viewport:{width,height},isMobile:width!==1000,hasTouch:width!==1000,reducedMotion:'reduce'});try{
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?autoplay=1');
 const panel=page.locator('#runePanel'),btn=page.locator('#runeInteract'),save=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 await page.locator('canvas').first().focus();await page.keyboard.down('d');await expect(btn).toBeVisible();await page.keyboard.up('d');await btn.click();await expect(panel).toBeVisible();
 await expect(panel).toContainText('Une inscription oubliée');expect(await panel.getAttribute('data-reduce')).toBe('true');
 await expect(panel.locator('#steleReward')).toBeHidden();const before=await save();
 expect(await panel.locator('.stele-sheet').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
 const buttons=await panel.locator('#runeChoices button').evaluateAll(bs=>bs.map(b=>{const r=b.getBoundingClientRect();return [r.width,r.height]}));for(const b of buttons){expect(b[0]).toBeGreaterThanOrEqual(44);expect(b[1]).toBeGreaterThanOrEqual(44)}
 const choose=word=>panel.locator('#runeChoices').getByRole('button',{name:word,exact:true}).click();
 await choose('soleil');await expect(panel.locator('#runeProgress')).toContainText('Aucun objet ni pièce perdu');expect((await save()).money).toBe(before.money);
 await panel.locator('#runeHint').click();await expect(panel.locator('#steleHintText')).toContainText('Noki');await panel.locator('#runeHint').click();await expect(panel.locator('#runeHint')).toBeDisabled();
 await choose('lune');await expect(panel.locator('[data-rune=lune]')).toHaveAttribute('aria-pressed','true');await choose('feuille');await choose('soleil');
 await expect(panel.locator('#steleReward')).toContainText('10 pièces');await expect(panel.locator('#steleReward')).toContainText('Plume magique');
 const won=await save();expect(won.money).toBe(before.money+10);expect(won.rewards.filter(x=>x==='puzzle:forest')).toHaveLength(1);expect(won.owned).toEqual(before.owned);
 await panel.locator('#runeReset').click();await choose('lune');await choose('feuille');await choose('soleil');await expect(panel.locator('#steleReward')).toContainText('Aucun second gain');expect((await save()).money).toBe(won.money);
 await panel.locator('#runeClose').click();await page.reload();if(width===1000){await expect(btn).toBeVisible();await btn.click()}else await tapExamine(page);await expect(panel.locator('#steleReward')).toContainText('Aucun second gain');expect((await save()).money).toBe(won.money);expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
