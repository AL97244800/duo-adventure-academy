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
 await page.locator('[data-grimoire-tab="journal"]').tap();await expect(page.locator('#collectionContent #questText')).toBeVisible();
 await page.locator('[data-grimoire-tab="school"]').tap();await expect(page.locator('#collectionContent #schoolTree')).toBeVisible();await expect(page.locator('#schoolPanel')).toBeHidden();
 await page.locator('[data-grimoire-tab="settings"]').tap();await expect(page.locator('#collectionContent #homeDifficulty')).toBeVisible();await expect(page.locator('#homeProfiles')).toBeVisible();
 await page.locator('#collectionContent').getByRole('button',{name:'Espace Parent · démonstration'}).tap();await expect(page.locator('#nalDemoPanel')).toBeVisible();await page.locator('#nalDemoClose').tap();await expect(page.locator('#academyHome')).toBeVisible();await expect(page.locator('#shop')).toBeVisible();
 await page.locator('#homePlay').tap();await page.keyboard.press('j');await expect(page.locator('#journalPanel #questText')).toBeVisible();await page.locator('#journalClose').tap();
 await page.keyboard.press('i');await page.locator('[data-grimoire-tab="school"]').tap();await page.locator('#collectionContent').getByRole('button',{name:'S’entraîner avec Noki'}).tap();await expect(page.locator('#schoolPanel #schoolTree')).toBeVisible();await page.locator('#schoolClose').tap();
 }finally{await ctx.close()}
});
test('Grimoire : navigation manette standard simulée sans souris',async({page})=>{
 await page.addInitScript(()=>{window.pad=Array.from({length:17},()=>({pressed:false}));Object.defineProperty(navigator,'getGamepads',{value:()=>[{id:'Manette fictive',mapping:'standard',buttons:window.pad,axes:[0,0]}]})});
 await page.goto('/?autoplay=1');await page.bringToFront();
 const press=async i=>{await page.evaluate(i=>window.pad[i].pressed=true,i);await page.waitForTimeout(100);await page.evaluate(i=>window.pad[i].pressed=false,i);await page.waitForTimeout(100)};
 await press(4);await expect(page.locator('#collectionPanel')).toBeVisible();await expect(page.locator('[data-grimoire-tab="inventory"]')).toBeFocused();
 await press(15);await expect(page.locator('[data-grimoire-tab="powers"]')).toBeFocused();await press(1);await expect(page.locator('#grimoirePlume')).toBeVisible();await press(0);await expect(page.locator('#collectionPanel')).toBeHidden();
});

test('Grimoire : épaules standard, bascule Q/E, six pages et pause continue sans perte',async({page})=>{
 await page.addInitScript(()=>{window.pad=Array.from({length:17},()=>({pressed:false}));Object.defineProperty(navigator,'getGamepads',{value:()=>[{id:'Manette fictive',mapping:'standard',buttons:window.pad,axes:[0,0]}]})});
 await page.goto('/?autoplay=1');await page.bringToFront();await page.keyboard.press('i');
 const initial=await save(page),current=page.locator('#grimoireTabs [aria-current]');
 const press=async i=>{await page.evaluate(i=>window.pad[i].pressed=true,i);await page.waitForTimeout(140);await page.evaluate(i=>window.pad[i].pressed=false,i);await page.waitForTimeout(100)};
 for(const id of ['powers','school','journal','map','settings','inventory']){await press(5);await expect(current).toHaveAttribute('data-grimoire-tab',id);await expect(page.locator('#collectionPanel')).toBeVisible();await expect(page.locator('#gameToolbar')).toHaveJSProperty('inert',true)}
 await press(4);await expect(current).toHaveAttribute('data-grimoire-tab','settings');await expect(page.locator('#grimoireNavigation')).toContainText('Épaules');
 await page.keyboard.press('e');await expect(current).toHaveAttribute('data-grimoire-tab','inventory');await expect(page.locator('#grimoireNavigation')).toContainText('Q / E');
 await page.keyboard.press('q');await expect(current).toHaveAttribute('data-grimoire-tab','settings');await page.keyboard.press('d');await page.waitForTimeout(160);
 const paused=await save(page);expect(paused.world.hero).toEqual(initial.world.hero);expect(paused.money).toEqual(initial.money);expect(paused.owned).toEqual(initial.owned);
 await press(0);await expect(page.locator('#collectionPanel')).toBeHidden();await expect(page.locator('#gameToolbar')).toHaveJSProperty('inert',false);await page.keyboard.down('d');await page.waitForTimeout(200);await page.keyboard.up('d');expect((await save(page)).world.hero.x).toBeGreaterThan(paused.world.hero.x);
});
test('Grimoire : réglages réels, focus contenu et repli pour une manette non standard',async({page})=>{
 await page.addInitScript(()=>{window.pad=Array.from({length:17},()=>({pressed:false}));Object.defineProperty(navigator,'getGamepads',{value:()=>[{id:'Manette fictive non standard',mapping:'',buttons:window.pad,axes:[0,0]}]})});
 await page.goto('/?autoplay=1');await page.bringToFront();await page.keyboard.press('i');await page.keyboard.press('q');
 const current=page.locator('#grimoireTabs [aria-current]');await expect(current).toHaveAttribute('data-grimoire-tab','settings');
 await page.evaluate(()=>window.pad[5].pressed=true);await page.waitForTimeout(140);await page.evaluate(()=>window.pad[5].pressed=false);await expect(current).toHaveAttribute('data-grimoire-tab','settings');await expect(page.locator('#grimoireNavigation')).toContainText('Manette non reconnue');
 await page.locator('#collectionContent #homeMotion').selectOption('reduce');await expect(page.locator('#duo11')).toHaveAttribute('data-motion','reduce');
 await page.locator('#collectionClose').focus();await page.keyboard.press('Tab');await expect(page.locator('[data-grimoire-tab="inventory"]')).toBeFocused();
 await page.locator('#homeMotion').focus();await page.keyboard.press('Escape');await expect(page.locator('#collectionPanel')).toBeHidden();
 await page.locator('#gameMenu').click();await expect(page.locator('#academyHome #homeMotion')).toHaveValue('reduce');
});
test('Grimoire : Échap fonctionne après le bilan et le dernier indice',async({page})=>{
 await page.goto('/?autoplay=1');await page.keyboard.press('i');await page.locator('[data-grimoire-tab="school"]').click();
 const report=page.locator('#collectionContent').getByRole('button',{name:'📊 Bilan des apprentissages'});await report.focus();await page.keyboard.press('Enter');await expect(report).toBeDisabled();
 await expect(page.locator('#collectionContent [tabindex="-1"]').filter({hasText:'Révisions à faire'})).toBeFocused();
 await page.keyboard.press('Escape');await expect(page.locator('#collectionPanel')).toBeHidden();
 await page.keyboard.press('i');await page.locator('[data-grimoire-tab="journal"]').click();const hint=page.locator('#questHint');await hint.focus();await page.keyboard.press('Enter');await page.keyboard.press('Enter');await expect(hint).toBeDisabled();await expect(page.locator('#questHintText')).toBeFocused();
 await page.keyboard.press('Escape');await expect(page.locator('#collectionPanel')).toBeHidden();await expect(page.locator('#gameToolbar')).toHaveJSProperty('inert',false);
});
