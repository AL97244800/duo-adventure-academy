const {test,expect}=require('@playwright/test');
const save=page=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
const card=page=>page.evaluate(()=>{
 const q=document.querySelector('#schoolQuestion');
 return AcademySchool.cards.find(c=>{const [v,t,p]=c.prompt.split(' · ');return v===q.querySelector('.cueVerb strong')?.textContent&&t===q.querySelector('.cueTense strong')?.textContent&&p?.replace(/\s*\(.*\)$/,'')===q.querySelector('.cuePerson strong')?.textContent});
});
test('Grimoire : véritable Plume verrouillée puis acquise une fois, vrai second saut et reprise',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?autoplay=1');await page.keyboard.press('i');await page.locator('[data-grimoire-tab="powers"]').click();
 const power=page.locator('#grimoirePlume');await expect(power).toContainText('À découvrir');await expect(power).toContainText('20 pièces');await expect(power.locator('[data-plume-controls]')).toHaveCount(0);
 await expect(page.locator('#gameToolbar')).toHaveJSProperty('inert',true);
 await power.getByRole('button',{name:'S’entraîner avec Noki'}).click();await expect(page.locator('#masteryTitle')).toContainText('Plume magique');
 for(let i=0;i<13;i++){const q=await card(page);expect(q).toBeTruthy();await page.locator('#schoolAnswer').fill(q.a);await page.locator('#schoolValidate').click();if(await page.locator('#plumeGoMerchant').isVisible())break;await page.locator('#schoolValidate').click()}
 const before=(await save(page)).money;await page.locator('#plumeGoMerchant').click();await page.locator('[data-buy="jump"]').click();
 const notice=page.locator('#plumeAcquiredNotice');await expect(notice).toContainText('être et avoir au présent');await expect(notice.locator('svg')).toHaveCSS('animation-name','none');
 await expect(page.locator('[data-buy="jump"]')).toBeDisabled();await notice.locator('#plumeOpenGrimoire').click();await expect(power).toContainText('Acquis ✓');
 await expect(power.locator('[data-plume-controls]')).not.toBeEmpty();await power.getByRole('button',{name:'Reprendre le jeu et essayer'}).click();await expect(page.locator('#store')).toBeHidden();
 await page.waitForTimeout(500);await page.locator('canvas').first().focus();await page.keyboard.down('w');await page.waitForTimeout(100);await page.keyboard.up('w');await page.waitForTimeout(160);
 const y1=(await save(page)).world.hero.y;await page.keyboard.down('w');await page.waitForTimeout(100);await page.keyboard.up('w');const y2=(await save(page)).world.hero.y;expect(y2).toBeLessThan(y1-20);
 expect((await save(page)).money).toBe(before-20);
 await page.reload();await expect(notice).toHaveCount(0);await page.keyboard.press('i');await page.locator('[data-grimoire-tab="powers"]').click();await expect(power).toContainText('Acquis ✓');
 expect((await save(page)).owned).toEqual(['jump']);expect((await save(page)).money).toBe(before-20);await page.keyboard.press('Escape');await expect(page.locator('#collectionPanel')).toBeHidden();expect(errors).toEqual([]);
});
test('Grimoire en portrait tactile : carte, journal, savoirs, paramètres sans perte des accès Parent et boutique',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});try{
 const page=await ctx.newPage();await page.goto('/?autoplay=1');await page.locator('#gameMenu').tap();await page.getByRole('button',{name:'✦ Grimoire des pouvoirs'}).tap();
 await expect(page.locator('#grimoirePlume')).toBeVisible();await page.locator('[data-grimoire-tab="map"]').tap();await expect(page.locator('[data-room="A"]')).toBeVisible();
 await page.locator('[data-grimoire-tab="journal"]').tap();await expect(page.locator('#questText')).toBeVisible();await page.locator('#journalClose').tap();
 await page.locator('#gameMenu').tap();await page.getByRole('button',{name:'✦ Grimoire des pouvoirs'}).tap();await page.locator('[data-grimoire-tab="school"]').tap();await expect(page.locator('#schoolPanel')).toBeVisible();await page.locator('#schoolClose').tap();
 await page.locator('#gameMenu').tap();await page.getByRole('button',{name:'✦ Grimoire des pouvoirs'}).tap();await page.locator('[data-grimoire-tab="settings"]').tap();
 await expect(page.locator('#nalParentButton')).toBeVisible();await expect(page.locator('#shop')).toBeVisible();await expect(page.locator('#homeProfiles')).toBeVisible();
 }finally{await ctx.close()}
});
test('Grimoire : navigation manette standard simulée sans souris',async({page})=>{
 await page.addInitScript(()=>{window.pad=Array.from({length:17},()=>({pressed:false}));Object.defineProperty(navigator,'getGamepads',{value:()=>[{id:'Manette fictive',mapping:'standard',buttons:window.pad,axes:[0,0]}]})});
 await page.goto('/?autoplay=1');await page.bringToFront();
 const press=async i=>{await page.evaluate(i=>window.pad[i].pressed=true,i);await page.waitForTimeout(100);await page.evaluate(i=>window.pad[i].pressed=false,i);await page.waitForTimeout(100)};
 await press(4);await expect(page.locator('#collectionPanel')).toBeVisible();await expect(page.locator('[data-grimoire-tab="inventory"]')).toBeFocused();
 await press(15);await expect(page.locator('[data-grimoire-tab="powers"]')).toBeFocused();await press(1);await expect(page.locator('#grimoirePlume')).toBeVisible();await press(0);await expect(page.locator('#collectionPanel')).toBeHidden();
});
