const {test,expect}=require('@playwright/test');

test('atelier : avant première échéance, aucune conjugaison future proposée, dictée accessible',async({page})=>{
 await page.clock.install({time:new Date('2026-09-24T12:00:00Z')});await page.goto('/?autoplay=1');await page.locator('#noki').click();await page.locator('#schoolVerb').click();
 await expect(page.locator('#schoolQuestion')).toContainText('Aucun exercice disponible');await expect(page.locator('#schoolValidate')).toBeDisabled();await expect(page.locator('#schoolAnswer')).toBeDisabled();
 await page.locator('#schoolDict').click();await expect(page.locator('#schoolAnswer')).toBeEditable();await expect(page.locator('#schoolValidate')).toBeEnabled();
});
test('atelier : une révision due prioritaire est proposée et programmée',async({page})=>{
 const when=new Date('2026-12-25T12:00:00Z').valueOf();const key='être|indicatif présent|0';
 await page.clock.install({time:new Date(when)});
 await page.addInitScript(({key,when})=>{if(localStorage.getItem('academy-game04'))return;localStorage.setItem('academy-game04',JSON.stringify({schema:2,level:0,money:41,history:{[key]:{ok:true,tries:2,independent:true,masteryDue:when-1,masteryReviews:0,masteryLastIndependent:when-2*86400000}},ore:{},art:{},forged:[],owned:['jump'],credited:[],rewards:['visited:0']}))},{key,when});
 await page.goto('/?autoplay=1');await page.locator('#noki').click();await expect(page.locator('#schoolQuestion')).toContainText('être');await expect(page.locator('#schoolQuestion')).toContainText('1re');await page.locator('#schoolAnswer').fill('je suis');await page.locator('#schoolValidate').click();
 let h=await page.evaluate(key=>JSON.parse(localStorage.getItem('academy-game04')).history[key],key);expect(h.masteryReviews).toBe(1);expect(h.masteryDue).toBeGreaterThanOrEqual(when+3*86400000);expect(h.masteryDue).toBeLessThan(when+3*86400000+30000);
});
