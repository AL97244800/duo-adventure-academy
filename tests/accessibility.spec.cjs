const {test,expect}=require('@playwright/test');

test('mouvement réduit suit appareil, choix explicite persistent, école reste utilisable',async({browser})=>{
 const ctx=await browser.newContext({reducedMotion:'reduce'});try{
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');
 await expect(page.locator('#duo11')).toHaveAttribute('data-motion','reduce');await expect(page.locator('#homeMotion')).toHaveValue('system');
 await page.locator('#homeMotion').selectOption('standard');await expect(page.locator('#duo11')).toHaveAttribute('data-motion','standard');await page.locator('#homeMotion').selectOption('reduce');await expect(page.locator('#duo11')).toHaveAttribute('data-motion','reduce');await page.reload();await expect(page.locator('#homeMotion')).toHaveValue('reduce');
 await page.locator('#homePlay').click();await page.locator('#journal').click();await page.locator('#questAction').click();const a=await page.evaluate(()=>{const q=document.querySelector('#schoolQuestion .cueVerb strong')?.textContent,t=document.querySelector('#schoolQuestion .cueTense strong')?.textContent,p=document.querySelector('#schoolQuestion .cuePerson strong')?.textContent;return AcademySchool.cards.find(c=>{const [v,te,pe]=c.prompt.split(' · ');return v===q&&te===t&&pe?.replace(/\s*\(.*\)$/,'')===p})?.a});expect(a).toBeTruthy();await page.locator('#schoolAnswer').fill(a);await page.locator('#schoolValidate').click();await expect(page.locator('#schoolFeedback')).toContainText('Bravo');await expect(page.locator('#schoolEarned')).toHaveText('3');await expect(page.locator('.gemBurst')).toHaveCount(0);expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
test('HUD : vitalité max et garde principale distincte, recharge réelle avec énergie',async({page})=>{
 await page.clock.install({time:new Date('2026-12-25T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-25T12:00:01Z'));
 await page.addInitScript(()=>{if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04',JSON.stringify({schema:2,level:0,money:41,history:{},ore:{},art:{},forged:[],owned:['jump','dash'],credited:[],rewards:['visited:0','branch:0:0:guardian','branch:0:2:vitality','equippedRune:0','branch:0:1:energy','forest:donjon:guardian']}))});
 await page.goto('/?autoplay=1');await page.clock.runFor(250);await expect(page.locator('#h0')).toContainText('115 / 115 PV');expect(await page.locator('#h0 .track').first().locator('div').evaluate(el=>el.style.width)).toBe('100%');
 await page.locator('#inventory').click();await expect(page.locator('#collectionContent')).toContainText('Gardiens secrets vaincus : 1 / 7');await expect(page.locator('#collectionContent')).toContainText('Gardien du donjon : vaincu');await expect(page.locator('#collectionContent')).toContainText('recharge du dash : 0.70 s');await page.locator('#collectionClose').click();
 await page.locator('canvas').first().focus();await page.keyboard.press('g');await page.clock.runFor(160);const state=await page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world.hero});expect(state.cd).toBeGreaterThan(0);const pct=await page.locator('#h0 .track').nth(1).locator('div').evaluate(el=>parseFloat(el.style.width));expect(Math.abs(pct-100*(1-state.cd/42))).toBeLessThan(0.1);
});
