const {test,expect}=require('@playwright/test');
const get=page=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
const card=page=>page.evaluate(()=>{const q=document.querySelector('#schoolQuestion');return AcademySchool.cards.find(c=>{const [v,t,p]=c.prompt.split(' · ');return v===q.querySelector('.cueVerb strong')?.textContent&&t===q.querySelector('.cueTense strong')?.textContent&&p?.replace(/\s*\(.*\)$/,'')===q.querySelector('.cuePerson strong')?.textContent})});
test('nouveau profil : savoir, atelier réel, achat unique, essai et retour',async({page})=>{
 test.setTimeout(120000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install({time:new Date('2026-12-29T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-29T12:00:01Z'));await page.goto('/?autoplay=1');await page.clock.runFor(550);
 await page.keyboard.press('m');await expect(page.locator('#forestChart')).toBeVisible();await expect(page.locator('[data-point="merlin-icon"]')).toHaveCount(0);await page.locator('#collectionClose').click();
 await page.locator('#noki').click();await page.locator('#schoolPlume').click();
 for(let i=0;i<16;i++){const q=await card(page);expect(q).toBeTruthy();await page.locator('#schoolAnswer').fill(q.a);await page.locator('#schoolValidate').click();if(await page.locator('#plumeGoMerchant').isVisible())break;await page.locator('#schoolValidate').click()}
 await expect(page.locator('#plumeGoMerchant')).toBeVisible();expect((await get(page)).owned).not.toContain('jump');
 await page.locator('#schoolClose').click();await page.clock.runFor(150);
 const hold=async(k,ms)=>{await page.keyboard.down(k);await page.clock.runFor(ms);await page.keyboard.up(k);await page.clock.runFor(120)};
 for(let i=0;i<24;i++){let h=(await get(page)).world.hero;if(Math.abs(h.x+13-540)<30)break;await hold(h.x+13<540?'d':'a',220)}
 await expect(page.locator('#runeInteract')).toContainText('Atelier de Merlin');
 const before=await get(page);expect(before.rewards).not.toContain('shop:merlin:seen:0');
 await page.keyboard.press('r');await expect(page.locator('#merlinBanner')).toBeVisible();
 const visit=await get(page);expect(visit.rewards).toContain('shop:merlin:seen:0');expect(visit.money).toBe(before.money);expect(visit.world.hero.x).toBe(before.world.hero.x);
 await expect(page.locator('[data-buy="jump"]')).toBeEnabled();await page.locator('[data-buy="jump"]').click();await expect(page.locator('#plumeAcquiredNotice')).toContainText('Plume magique acquise');
 const bought=await get(page);expect(bought.money).toBe(visit.money-20);expect(bought.owned).toContain('jump');await page.locator('#plumePractice').click();expect((await get(page)).world.hero.x).toBe(before.world.hero.x);
 await page.clock.runFor(500);await page.keyboard.down('w');await page.clock.runFor(90);await page.keyboard.up('w');await page.clock.runFor(150);await page.keyboard.down('w');await page.clock.runFor(120);await page.keyboard.up('w');await expect(page.locator('#message')).toContainText('Double saut réussi');
 await page.keyboard.press('j');await expect(page.locator('#questText')).toContainText('enseigne à enclume');await page.locator('#questMerchant').click();await expect(page.locator('[data-buy="jump"]')).toBeDisabled();await page.locator('#leave').click();
 await page.keyboard.press('m');await expect(page.locator('[data-point="merlin-icon"]')).toBeVisible();await expect(page.locator('[data-point="merlin"]')).toContainText('Clairière');await page.locator('#collectionClose').click();await page.reload();await page.clock.runFor(300);
 expect((await get(page)).rewards.filter(x=>x==='shop:merlin:seen:0')).toHaveLength(1);expect((await get(page)).owned).toContain('jump');expect((await get(page)).money).toBeGreaterThanOrEqual(bought.money);
 expect(errors).toEqual([]);
});
test('désert tactile simulé : entrée atelier et marqueur indépendants, retour à la même position',async({browser})=>{
 test.setTimeout(90000);
 const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 try {
 await page.clock.install({time:new Date('2026-12-29T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-29T12:00:01Z'));await page.goto('/?autoplay=1');await page.clock.runFor(450);
 const f=await get(page);f.rewards.push('cleared:0','visited:1');f.owned=['jump'];f.level=1;delete f.world;f.money=40;
 await page.evaluate(f=>sessionStorage.setItem('test-shop28',JSON.stringify(f)),f);
 await page.addInitScript(()=>{const s=sessionStorage.getItem('test-shop28');if(s){sessionStorage.removeItem('test-shop28');localStorage.setItem('academy-game04',s)}});
 await page.reload();await page.clock.runFor(550);expect((await get(page)).level).toBe(1);
 const {tapMap}=require('./hud-test-helpers.cjs');
 await tapMap(page);await expect(page.locator('[data-point="merlin-icon"]')).toHaveCount(0);await page.locator('#collectionClose').tap();
 const cdp=await page.context().newCDPSession(page);
 const joystick=page.locator('#virtualJoystick');await expect(joystick).toBeVisible();
 for(let i=0;i<30;i++){const h=(await get(page)).world.hero;if(Math.abs(h.x+13-500)<30)break;const rect=await joystick.boundingBox();const point={id:1,x:rect.x+rect.width*(h.x+13<500?.85:.15),y:rect.y+rect.height*.5};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await page.clock.runFor(220);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.clock.runFor(120)}
 await expect(page.locator('#runeInteract')).toContainText('Atelier de Merlin');const before=await get(page);
 const a=page.locator('.touch-action-a');await expect(a).toBeVisible();await a.tap();
 await expect(page.locator('#merlinBanner')).toBeVisible();const visit=await get(page);expect(visit.rewards).toContain('shop:merlin:seen:1');expect(visit.rewards).not.toContain('shop:merlin:seen:0');expect(visit.money).toBe(before.money);
 await page.locator('#leave').tap();expect((await get(page)).world.hero.x).toBe(visit.world.hero.x);
 await tapMap(page);await expect(page.locator('[data-point="merlin-icon"]')).toBeVisible();await page.locator('#collectionClose').tap();
 await page.reload();await page.clock.runFor(150);expect((await get(page)).rewards).toContain('shop:merlin:seen:1');
 }finally{await page.close()}
});
