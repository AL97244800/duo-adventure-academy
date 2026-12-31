// Parcours par commandes réelles, aucun pouvoir ni position injectés.
// Servir le bundle metro31-* avec un serveur HTTP local. Horloge simulée.
const {chromium}=require('playwright');const {expect}=require('@playwright/test');const assert=require('node:assert/strict');
const origin=process.env.ACADEMY_URL||'http://127.0.0.1:8123',ns=process.env.ACADEMY_BUNDLE_NAMESPACE||'metro31-s2-slice2',prefix='academy-preview:'+ns+':play:',saveKey=prefix+'academy-game04';
const sentinels=['academy-game04',...Array.from({length:14},(_,i)=>'academy-preview:foret-adulte-'+String(i+1).padStart(2,'0')+':play:academy-game04'),'academy-preview:'+ns+':dev:academy-game04'];
(async()=>{const browser=await chromium.launch();try{
 const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[],outside=[],downloads=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('download',d=>downloads.push(d.suggestedFilename()));
 await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await page.addInitScript(keys=>{for(const k of keys)if(localStorage.getItem(k)===null)localStorage.setItem(k,'FAUX')},sentinels);
 await page.clock.install({time:new Date('2026-12-31T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-31T12:00:01Z'));await page.goto(origin+'/?autoplay=1');await page.clock.runFor(2000);await page.locator('#duo11 > canvas').focus();
 const run=ms=>page.clock.runFor(ms),hold=async(k,ms)=>{await page.keyboard.down(k);await run(ms);await page.keyboard.up(k)},tap=async(k)=>{await page.keyboard.press(k);await run(20)};
 async function state(label=''){const s=await page.evaluate(key=>{dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(key))},saveKey);const p=s?.world?.hero;if(label)console.log(label,{room:s?.world?.roomId,xy:p&&[p.x+13,p.y+32],ground:p?.ground,money:s?.money,owned:s?.owned,visit:s?.rewards?.filter(k=>k.startsWith('metro32:visit:'))});assert.ok(s?.world?.hero);return s}
 async function go(target,{tol=7,limit=120}={}){for(let i=0;i<limit;i++){const p=(await state()).world.hero,d=target-p.x-13;if(Math.abs(d)<=tol){await run(100);return}await hold(d>0?'d':'a',Math.abs(d)>75?200:Math.abs(d)>30?80:30)}throw Error('go target '+target+' inaccessible');}
 async function jump(dir,pre=0,ms=200,rest=800){if(pre){await tap('w');await run(pre)}if(dir)await page.keyboard.down(dir);if(!pre)await tap('w');await run(ms);if(dir)await page.keyboard.up(dir);await run(rest)}
 async function checkFoot(label,y){const s=await state(label);assert.equal(s.world.hero.ground,true);assert.ok(Math.abs(s.world.hero.y+32-(y+360))<.1,label+' pieds Y');assert.deepEqual(s.owned,[]);return s}
 await checkFoot('départ A',420);
 for(const [x,y] of [[443,520],[495,620],[443,720],[495,820]]){await go(x);await run(800);await checkFoot('descente ouest '+y,y)}
 await go(550);await jump('d',0,550,750);await state('bloc racines contourné');
 await go(922);await run(500);await checkFoot('fond G vers puits est',820);
 for(const [x,foot] of [[880,720],[965,620],[880,520],[1030,420]]){const old=await state();await jump(x>old.world.hero.x+13?'d':'a',100,Math.ceil(Math.abs(x-(old.world.hero.x+13))/4.3*16.667),760);const s=await checkFoot('remontée '+foot,foot)}
 await go(1013);await jump('a',0,690,620);await checkFoot('surface R',420);
 await go(550);await jump('a',0,660,600);const final=await checkFoot('retour A',420);assert.equal(final.world.roomId,'A');assert.ok(final.rewards.includes('metro32:visit:G'));assert.ok(final.rewards.includes('metro32:visit:R'));
 // Complementary return: walk/jump from A, drop east, ascend west. The physical
 // shop entrance round-trip must preserve the exact surface coordinates.
 await go(395);await jump('d',0,660,600);await go(540);const portal=await checkFoot('Merlin après le puits',420);
 await page.locator('#runeInteract').click();await expect(page.locator('#store')).toBeVisible();await page.locator('#leave').click();const afterShop=await checkFoot('Retour réellement depuis Merlin',420);assert.ok(Math.abs(afterShop.world.hero.x-portal.world.hero.x)<1);
 await go(922,{tol:5});await run(1800);let floor=(await state()).world.hero.y+32-360;if(floor<=620){await go(880);await run(700);floor=(await state()).world.hero.y+32-360}if(floor===720){await go(960);await run(700)}await checkFoot('fond G retour est',820);
 await go(770);await jump('a',0,550,750);await state('bloc racines retour');await go(490);await run(500);await checkFoot('fond G vers puits ouest',820);
 for(const [x,foot] of [[443,720],[495,620],[443,520],[385,420]]){const old=await state();await jump(x>old.world.hero.x+13?'d':'a',100,Math.ceil(Math.abs(x-(old.world.hero.x+13))/4.3*16.667),760);await checkFoot('remontée ouest '+foot,foot)}
 const west=await state('retour ouest A');assert.equal(west.world.roomId,'A');
 // Real map: XY position, revealed A/R/G, no C1 marker after an unvisited route.
 await page.locator('#worldMap').click();await expect(page.locator('svg [data-player=A]')).toBeVisible();const mapLabels=await page.locator('#collectionContent svg text').allTextContents();assert.ok(mapLabels.includes('Galeries des racines'));assert.ok(!mapLabels.includes('Crête de la falaise'));await page.locator('#collectionClose').click();
 // Transport prohibited even if handler called directly; no reads/downloads.
 await page.locator('#gameMenu').click();await page.locator('#homeProfiles').click();await expect(page.locator('#profileImport')).toBeDisabled();await expect(page.locator('#profileExport')).toBeDisabled();await expect(page.locator('#qrSend')).toBeDisabled();await expect(page.locator('#qrReceive')).toBeDisabled();
 await page.evaluate(()=>{document.querySelector('#profileExport').onclick();document.querySelector('#profileImport').onclick()});await run(200);assert.deepEqual(downloads,[]);
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);assert.ok(await page.evaluate(keys=>keys.every(k=>localStorage.getItem(k)==='FAUX'),sentinels));console.log('PASS : boucle A→G→R→A ; '+sentinels.length+' sentinelles ; transfert interdit, 0 JS, 0 réseau externe');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
