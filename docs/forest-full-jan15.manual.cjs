// Exploratory end-to-end replay, outside the regular CI until timing is stable.
// From the repo root, serve with python3 -m http.server 8091 --bind 127.0.0.1.
// PLAYWRIGHT_BROWSERS_PATH=... node docs/forest-full.manual.cjs
// Option ACADEMY_BROWSER=webkit : moteur Linux simulé, pas Safari iOS.
// Normal profile; no save injected. Clock simulates frames, not human playtime.
// Option ACADEMY_BUNDLE_NAMESPACE=foret-preuve-08m : servir le bundle dédié via ACADEMY_URL; sentinelles et blocage réseau.
const {chromium,webkit}=require('playwright');const assert=require('node:assert/strict');
const engine=process.env.ACADEMY_BROWSER||'chromium';if(!['chromium','webkit'].includes(engine))throw Error('Moteur inconnu');
(async()=>{const browser=await (engine==='webkit'?webkit:chromium).launch();try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('ERR',e.message)});
 const namespace=process.env.ACADEMY_BUNDLE_NAMESPACE||'conjugaison-15-jan-01', saveKey=namespace?'academy-preview:'+namespace+':play:academy-game04':'academy-game04';
 const sentinels=namespace?['academy-game04',...['foret-adulte-01','foret-adulte-02','foret-adulte-03','foret-adulte-04','foret-adulte-05','foret-adulte-06','foret-adulte-07','foret-adulte-08','foret-adulte-09','foret-adulte-10','foret-adulte-11','foret-adulte-12','foret-adulte-13','foret-adulte-14'].filter(x=>x!==namespace).map(x=>'academy-preview:'+x+':play:academy-game04'),'academy-preview:'+namespace+':dev:academy-game04']:[];
 const external=[];if(namespace){const origin=new URL(process.env.ACADEMY_URL||'http://127.0.0.1:8091').origin;await page.route('**/*',r=>{if(r.request().url().startsWith(origin+'/'))return r.continue();external.push(r.request().url());return r.abort()});await page.addInitScript(keys=>{for(const k of keys)if(localStorage.getItem(k)===null)localStorage.setItem(k,'FAUX')},sentinels)}

 await page.clock.install({time:new Date('2026-12-31T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-31T12:00:01Z'));await page.goto((process.env.ACADEMY_URL||'http://127.0.0.1:8091')+'/?autoplay=1');await page.clock.runFor(2000);await page.locator('canvas').first().focus();
 const run=ms=>page.clock.runFor(ms),hold=async(k,ms)=>{await page.keyboard.down(k);await run(ms);await page.keyboard.up(k)},tap=async(k)=>{await page.keyboard.press(k);await run(20)};
 async function state(label){const s=await page.evaluate(key=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(key))},saveKey);const h=s.world?.hero;console.log(label,{room:s.world?.roomId,level:s.level,x:h?.x,y:h?.y,hp:h?.hp,ground:h?.ground,dead:h?.dead,cd:h?.portalCD,checkpoint:h?.checkpoint,money:s.money,owned:s.owned,rewards:s.rewards.filter(k=>typeof k==='string'&&(k.startsWith('forest:')||k.startsWith('branch:'))),status:await page.locator('#saveStatus').innerText()});return s;}
 const jump=async(ms,k='d')=>{await page.keyboard.down(k);await tap('w');await run(ms);await page.keyboard.up(k)};
 await state('initial');await hold('d',2000);await state('approche');await jump(1000);await state('R');await hold('s',100);await state('G');
 await hold('d',1600);await run(900);await state('descente G');await hold('a',1600);await run(700);await state('retour côté ouest G');await hold('s',130);await state('sortie secours G');
 await page.clock.resume();await page.locator('#noki').click();
 const seen=new Set(),verbs=new Set(),modes=new Set();
 for(let count=0;count<24;count++){const card=await page.evaluate(()=>{const v=document.querySelector('#schoolQuestion .cueVerb strong')?.textContent,t=document.querySelector('#schoolQuestion .cueTense strong')?.textContent,p=document.querySelector('#schoolQuestion .cuePerson strong')?.textContent||'';return AcademySchool.cards.find(c=>{const [a,b,d]=c.prompt.split(' · ');return a===v&&b===t&&(d||'').replace(/\s*\(.*\)$/,'')===p})});assert.ok(card);seen.add(card.id);verbs.add(card.verb);modes.add(card.id.split('|')[1]);await page.locator('#schoolAnswer').fill(card.a);await page.locator('#schoolValidate').click();if(await page.locator('#plumeGoMerchant').isVisible())break;await page.locator('#schoolValidate').click();}
 assert.ok(seen.size>=8);assert.equal(verbs.size,4);assert.ok(modes.size>=3);await page.locator('#plumeGoMerchant').click();await page.locator('[data-buy="jump"]').click();await page.locator('#leave').click();console.log('learned',seen.size,verbs.size,modes.size);
 // Leave time for the test driver under shared CPU load; no game input is held.
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+1200));await state('R Plume');
 await jump(850);await state('x950');await jump(950);await state('second gap');await hold('d',600);await state('x1400');await jump(900);await state('x1600');await hold('d',800);await state('x1860');await hold('d',1300);await run(500);await state('pied falaise');
 await page.keyboard.down('d');await tap('w');await run(390);await tap('w');await run(1150);await page.keyboard.up('d');await state('C sommet');
 await page.keyboard.down('d');await tap('w');await run(220);await page.keyboard.up('d');await run(1000);await state('C entrée H');await hold('s',100);await state('H');
 await hold('d',350);await run(900);await hold('a',350);await run(300);await state('H retour');await hold('s',100);await state('C retour H');
 await hold('d',2400);await run(700);await state('C sous falaise est');await hold('a',400);await run(100);await state('C entrée S');await hold('s',100);await state('S');
 await hold('d',1050);await state('S caisse');await hold('a',210);await page.keyboard.down('w');await hold('a',210);await page.keyboard.up('w');await run(650);await state('S plaque position');await hold('s',120);await state('S plaque');
 await page.keyboard.down('d');await page.keyboard.down('w');await run(20);await page.keyboard.up('w');await run(630);await page.keyboard.up('d');await run(300);await state('S frappe position');await hold('f',100);await state('S clé');
 await hold('a',1200);await run(500);await state('S retour ouest');await hold('s',150);let st=await state('C retour S');
 if(st.world.roomId==='S'){await run(3500);await hold('s',150);st=await state('C retour S après attente');}
 assert.equal(st.world.roomId,'C','retour du sanctuaire');
 await hold('d',600);await state('C approche seconde falaise');
 await page.keyboard.down('d');await tap('w');await run(390);await tap('w');await run(1150);await page.keyboard.up('d');await state('seconde falaise');
 await hold('d',2200);await run(600);await state('D entrée');
 await hold('d',420);await state('avant dernier ravin');await jump(1000);await run(250);await state('avant pointes D');await jump(1050);await run(200);await state('pointes franchies');// Approach guardian from the west on level ground, then dodge telegraphed waves.
 const observe=()=>page.evaluate(key=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(key))},saveKey);
 if(process.env.ACADEMY_REST==='1'){
   let h=(await observe()).world.hero;
   // Optional detour before the fight. Never inject position or HP.
   for(let j=0;j<90&&Math.abs(h.x+13-4680)>14&&!h.dead;j++){await hold(h.x+13<4680?'d':'a',30);h=(await observe()).world.hero}
   await run(500);h=(await observe()).world.hero;
   assert.ok(!h.dead&&Math.abs(h.x+13-4680)<38&&h.ground&&h.y+32===420,'refuge atteint normalement');
   await hold('s',9000);const rested=await state('Repos au refuge');
   assert.ok(rested.world.hero.hp>h.hp||h.hp>=100,'soin observé');
   assert.ok(!rested.world.hero.dead);
 }
 async function approachGuardian(){for(let j=0;j<90;j++){const h=(await observe()).world.hero;if(h.dead||h.x+13>=4935)break;await hold('d',30)}await run(500);return state('Gardien du donjon')}
 let before=await approachGuardian();
 // Les trajectoires peuvent subir un coup supplémentaire selon le moteur et l'état aléatoire du combat.
 // La réapparition normale doit permettre de reprendre sans injection, avec Plume et clé conservées.
 if(before.world.hero.dead){await run(3500);const respawn=await state('Reprise normale');assert.ok(respawn.owned.includes('jump'));assert.ok(respawn.rewards.includes('forest:gate:opened'));assert.equal(respawn.world.hero.dead,0);before=await approachGuardian()}
 assert.ok(!before.world.hero.dead&&before.world.hero.x+13>=4933&&before.world.hero.x+13<4990);
 for(let cycle=0;cycle<10;cycle++){
  const current=await observe();if(current.rewards.includes('forest:donjon:guardian'))break;
  const t=current.world.hero.forestBossClock||0;
  await run(Math.ceil(((42-t%156+156)%156)*1000/60));if((await observe()).world.hero.forestBossClock<156){await hold('w',20);await run(830)}else await run(850);
  for(let j=0;j<3;j++){await hold('f',20);await run(385)}
 }
 const won=await state('Gardien vaincu');assert.ok(won.rewards.includes('forest:donjon:guardian'));
 await hold('d',1400);await run(2200);let exit=await state('sortie forêt');console.log('RESULTAT',JSON.stringify({level:exit.level,cleared:exit.rewards.includes('cleared:0'),gate:exit.rewards.includes('forest:gate:opened'),rooms:exit.rewards.filter(k=>typeof k==='string'&&k.startsWith('forest:room:')),owned:exit.owned,money:exit.money}));assert.equal(exit.level,1);assert.ok(exit.rewards.includes('cleared:0'));assert.ok(exit.rewards.includes('forest:gate:opened'));assert.equal(exit.rewards.filter(k=>typeof k==='string'&&k.startsWith('forest:room:')&&k.endsWith(':visited')).length,7);assert.deepEqual(exit.owned,['jump']);assert.deepEqual(errors,[]);if(namespace){assert.deepEqual(external,[]);assert.ok(await page.evaluate(keys=>keys.every(k=>localStorage.getItem(k)==='FAUX'),sentinels));console.log('Isolation bundle : '+sentinels.length+' sentinelles intactes, zéro requête externe.');}
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
