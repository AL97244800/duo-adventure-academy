const {test,expect}=require('@playwright/test');
const saved=page=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
test('prologue 60 secondes : récit complet, pause, replay et sortie sans progression modifiée',async({page})=>{
 test.setTimeout(60000);
 await page.clock.install({time:new Date(2026,11,29,12)});await page.clock.pauseAt(new Date(2026,11,29,12,0,1));
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');
 const before=await saved(page);await page.locator('#homePrologue').click();const panel=page.locator('#prologuePanel'),title=panel.locator('#prTitle');
 await expect(panel).toBeVisible();await expect(page.locator('#academyHome')).toBeHidden();await expect(page.locator('#gameToolbar')).toHaveJSProperty('inert',true);
 await expect(title).toHaveText('La Bibliothèque des anciens');await expect(panel.locator('svg')).toHaveCount(1);await expect(panel.locator('#prSkip')).toBeFocused();
 await page.clock.fastForward(10000);await expect(title).toHaveText('La nuit de l’encre');await expect(panel).toContainText('Gardien de l’encre');
 await panel.locator('#prPlay').click();await page.clock.fastForward(18000);await expect(title).toHaveText('La nuit de l’encre');
 await panel.locator('#prPlay').click();
 for(const expected of ['L’apprenti des anciens','Une rencontre : Noki','Le pouvoir des connaissances','Le premier pas']){
  await page.clock.fastForward(10000);await expect(title).toHaveText(expected);if(expected==='Le pouvoir des connaissances')await expect(panel).toContainText('être et avoir au présent');
 }
 await page.clock.fastForward(10000);await expect(panel.locator('.prCount')).toContainText('60 / 60 s');await expect(panel.locator('#prPlay')).toHaveText('Revoir depuis le début');
 const after=await saved(page);for(const field of ['money','owned','rewards','history','world'])expect(after[field]).toEqual(before[field]);
 await panel.locator('#prPlay').click();await expect(title).toHaveText('La Bibliothèque des anciens');await panel.locator('#prNext').click();await expect(title).toHaveText('La nuit de l’encre');
 await page.keyboard.press('Escape');await expect(panel).toBeHidden();await expect(page.locator('#homePrologue')).toBeFocused();
 await page.locator('#homePlay').click();await expect(page.locator('#gameToolbar')).toHaveJSProperty('inert',false);await page.clock.runFor(70);await expect(page.locator('#keyboardHint')).toContainText('Noki, ton guide');await page.locator('canvas').first().focus();await page.keyboard.down('d');await page.clock.runFor(250);await page.keyboard.up('d');expect((await saved(page)).world.hero.x).toBeGreaterThan(before.world.hero.x);expect(errors).toEqual([]);
});
for(const viewport of [{width:390,height:844},{width:568,height:320}])test('prologue tactile, mouvement réduit et sortie : '+viewport.width+'×'+viewport.height,async({browser})=>{
 const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,reducedMotion:'reduce'});try{
 const page=await ctx.newPage();await page.goto('/');await page.locator('#homePrologue').tap();const panel=page.locator('#prologuePanel');
 await expect(panel.locator('.prCamera')).toHaveCSS('animation-name','none');
 for(const id of ['#prSkip','#prPlay','#prPrev','#prNext']){const loc=panel.locator(id);const target=await loc.boundingBox();expect(target.width).toBeGreaterThanOrEqual(44);expect(target.height).toBeGreaterThanOrEqual(44)}
 for(let i=0;i<5;i++)await panel.locator('#prNext').tap();await expect(panel.locator('#prTitle')).toHaveText('Le premier pas');await panel.locator('#prPrev').tap();await expect(panel.locator('#prTitle')).toHaveText('Le pouvoir des connaissances');
 await panel.locator('#prSkip').tap();await expect(panel).toBeHidden();await expect(page.locator('#academyHome')).toBeVisible();await page.locator('#homePlay').tap();await expect(page.locator('#gameToolbar')).toHaveJSProperty('inert',false);
 }finally{await ctx.close()}
});
test('prologue : retour et navigation manette standard simulée',async({page})=>{
 await page.addInitScript(()=>{window.pad=Array.from({length:17},()=>({pressed:false}));Object.defineProperty(navigator,'getGamepads',{value:()=>[{id:'Manette fictive',mapping:'standard',buttons:window.pad,axes:[0,0]}]})});
 await page.clock.install({time:new Date(2026,11,29,12)});await page.clock.pauseAt(new Date(2026,11,29,12,0,1));await page.goto('/');await page.bringToFront();await page.locator('#homePrologue').focus();
 const press=async i=>{await page.evaluate(i=>window.pad[i].pressed=true,i);await page.clock.runFor(100);await page.evaluate(i=>window.pad[i].pressed=false,i);await page.clock.runFor(100)};
 await press(1);await expect(page.locator('#prologuePanel')).toBeVisible();await expect(page.locator('#prSkip')).toBeFocused();await press(15);await expect(page.locator('#prPlay')).toBeFocused();await press(1);await expect(page.locator('#prPlay')).toHaveText('Reprendre');await press(0);await expect(page.locator('#prologuePanel')).toBeHidden();await expect(page.locator('#academyHome')).toBeVisible();await expect(page.locator('#homePrologue')).toBeFocused();
});
