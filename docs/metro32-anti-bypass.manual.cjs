// Test de régression du relief C0→C1 : bottes achetées normalement, ruée de base
// combinée avec un saut sans Plume. Aucun pouvoir ou mouvement injecté.
const {chromium}=require('playwright');const {expect}=require('@playwright/test');const assert=require('node:assert/strict');
const origin=process.env.ACADEMY_URL||'http://127.0.0.1:8123',ns=process.env.ACADEMY_BUNDLE_NAMESPACE||'metro31-s2-slice2',saveKey='academy-preview:'+ns+':play:academy-game04';
(async()=>{const browser=await chromium.launch();try{
 const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[],outside=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await page.clock.install({time:new Date('2026-12-31T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-31T12:00:01Z'));await page.goto(origin+'/?autoplay=1');await page.clock.runFor(2000);await page.locator('#duo11 > canvas').focus();
 const run=ms=>page.clock.runFor(ms),hold=async(k,ms)=>{await page.keyboard.down(k);await run(ms);await page.keyboard.up(k)},tap=async(k)=>{await page.keyboard.press(k);await run(20)};
 async function state(){const s=await page.evaluate(key=>{dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(key))},saveKey);assert.ok(s?.world?.hero);return s}
 async function go(target,{tol=15,limit=120}={}){for(let i=0;i<limit;i++){const p=(await state()).world.hero,d=target-p.x-13;if(Math.abs(d)<=tol){await run(80);return}await hold(d>0?'d':'a',Math.abs(d)>75?200:Math.abs(d)>30?80:30)}throw Error('go target '+target+' inaccessible');}
 async function jump(dir,ms){await page.keyboard.down(dir);await tap('w');await run(ms);await page.keyboard.up(dir);await run(700)}
 await go(116);await page.locator('#runeInteract').click();await expect(page.locator('#runePanel')).toBeVisible();for(const id of ['lune','feuille','soleil'])await page.locator('[data-rune='+id+']').click();await expect(page.locator('#steleReward')).toContainText('10 pièces');await page.locator('#runeClose').click();
 await page.locator('#duo11 > canvas').focus();await tap('b');await page.locator('[data-buy="boots"]').click();await page.locator('#leave').click();const boots=await state();assert.equal(boots.money,8);assert.deepEqual(boots.owned,['boots']);
 await page.locator('#duo11 > canvas').focus();await go(395);await jump('d',600);await go(827);await jump('d',650);await go(1450);assert.equal((await state()).world.roomId,'C0');
 for(const delay of [0,100,200,300,400,500,700]){await go(1450);await run(100);await page.keyboard.down('d');await tap('w');await run(delay);await tap('g');await run(1000);await page.keyboard.up('d');await run(1000);const s=await state();assert.equal(s.world.roomId,'C0');assert.ok(s.world.hero.x+26<=1550+.01);assert.ok(!s.rewards.includes('metro32:visit:C1'));assert.equal(s.world.hero.y+32,780);assert.deepEqual(s.owned,['boots']);console.log('ruée + bottes, délai',delay,'ms : bloquée',s.world.hero.x+26,s.world.hero.y+32)}
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);console.log('PASS : 7 combinaisons réelles clavier, bottes seules, sans JS ni réseau externe.')
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
