const {test,expect}=require('@playwright/test');
const save=page=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
for(const touch of [false,true])test('Ravin du vent : courant bloquant sans Cristal, achat et aller-retour en vol — '+(touch?'tactile 844×390':'clavier'),async({browser})=>{
 const page=await browser.newPage(touch?{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1}:{});
 try{
 test.setTimeout(120000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install({time:new Date('2026-12-29T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-29T12:00:01Z'));await page.goto('/?autoplay=1');await page.clock.runFor(450);
 // Reprise fictive du désert : forêt terminée, futur simple déjà travaillé.
 // La position proche du ravin vient d'un snapshot valide, pas du mode dev.
 const f=await save(page);f.rewards.push('cleared:0','visited:1');f.owned=['jump'];f.level=1;delete f.world;f.money=40;
 f.history=await page.evaluate(()=>Object.fromEntries(AcademySchool.cards.filter(c=>['être','avoir'].includes(c.verb)&&c.id.includes('|futur simple|')).map(c=>[c.id,{ok:true,tries:1,independent:true}])));
 await page.addInitScript(()=>{const s=sessionStorage.getItem('test-current');if(s){sessionStorage.removeItem('test-current');localStorage.setItem('academy-game04',s)}});
 const load=async(state)=>{await page.evaluate(s=>sessionStorage.setItem('test-current',JSON.stringify(s)),state);await page.reload();await page.clock.runFor(350);if(await page.locator('#academyHome').isVisible()){await page.locator('#homePlay').click();await page.clock.runFor(250)}};
 await load(f);expect((await save(page)).level).toBe(1);
 const near=await save(page);Object.assign(near.world.hero,{x:2040,y:388,checkpoint:[1980,388],vx:0,vy:0,ground:false,onIndex:-1,safe:120,hp:100,face:1,dash:0,cd:0,jumps:0});await load(near);
 const cdp=touch?await page.context().newCDPSession(page):null;
 const hold=async(keys,ms)=>{
  if(touch){
   const points=await Promise.all(keys.map(async(k,i)=>{const b=await page.locator(k==='d'||k==='a'?'#virtualJoystick':k==='w'?'.touch-action-b':'.touch-action-x').boundingBox();return {x:b.x+b.width*(k==='d'?.84:k==='a'?.16:.5),y:b.y+b.height/2,id:i}}));
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});await page.clock.runFor(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{for(const k of keys)await page.keyboard.down(k);await page.clock.runFor(ms);for(const k of keys)await page.keyboard.up(k)}
 };
 const observe=async(label)=>{const s=await save(page);console.log(label,{x:s.world.hero.x,y:s.world.hero.y,ground:s.world.hero.ground,face:s.world.hero.face,cd:s.world.hero.cd,dash:s.world.hero.dash,money:s.money,trial:s.rewards.includes('trial:dash')});return s};
 const start=await observe('rive gauche');
 // Compare ordinary rush from the same bank to the strengthened airborne rush.
 const attempt=async(dir)=>{
  await hold([dir,'w'],250);
  const a=await observe('après saut');expect(a.world.hero.ground).toBe(false);expect(a.world.hero.face).toBe(dir==='d'?1:-1);
  await hold([dir,'g'],400);
  const b=await observe('après ruée');
  return b;
 };
 const blocked=await attempt('d');expect(blocked.world.hero.x+13).toBeLessThan(2320);expect(blocked.rewards).not.toContain('trial:dash');
 await page.clock.runFor(1800);const recovered=await observe('reprise ravin');expect(recovered.world.hero.x+13).toBeLessThan(2320);expect(recovered.world.hero.dead).toBe(0);
 if(touch){await require('./hud-test-helpers.cjs').tapStandaloneJournal(page);await page.locator('#questMerchant').tap()}else await page.keyboard.press('b');await expect(page.locator('[data-buy="dash"]')).toBeEnabled();const inShop=await save(page);await page.locator('[data-buy="dash"]')[touch?'tap':'click']();
 const bought=await save(page);expect(bought.money).toBe(inShop.money-18);expect(bought.owned).toContain('dash');expect(bought.history).toEqual(f.history);expect(bought.rewards.filter(x=>x==='shop:merlin:seen:1')).toHaveLength(1);
 await page.locator('#leave')[touch?'tap':'click']();expect((await save(page)).world.hero.x).toBe(recovered.world.hero.x);
 // Approach the edge in actual world space (no second teleport).
 for(let i=0;i<15;i++){const h=(await save(page)).world.hero;if(h.x>=2033&&h.x<2065)break;await hold([h.x<2033?'d':'a'],120);await page.clock.runFor(100)}
 await observe('rive après achat');
 const right=await attempt('d');expect(right.world.hero.x+13).toBeGreaterThan(2320);expect(right.rewards.filter(x=>x==='trial:dash')).toHaveLength(1);
 // Reach physical platform (not the pit's emergency return), then return by flight.
 for(let i=0;i<15;i++){const h=(await save(page)).world.hero;expect(h.y).toBeLessThanOrEqual(350);if(h.ground&&h.x>=2530&&h.x<2600)break;if(h.x<2540)await hold(['d'],85);else if(h.x>2590)await hold(['a'],85);else await page.clock.runFor(85)}
 const far=await observe('rive droite');expect(far.world.hero.ground).toBe(true);expect(far.world.hero.x).toBeGreaterThanOrEqual(2530);
 await page.clock.runFor(1400);
 const left=await attempt('a');expect(left.world.hero.x+13).toBeLessThan(2320);
 for(let i=0;i<20;i++){const h=(await save(page)).world.hero;expect(h.y).toBeLessThanOrEqual(420);if(h.ground&&h.x+26<=2100)break;await hold(['a'],85)}
 const back=await observe('retour gauche');expect(back.world.hero.ground).toBe(true);expect(back.world.hero.x+26).toBeLessThanOrEqual(2100);expect(back.rewards.filter(x=>x==='trial:dash')).toHaveLength(1);
 expect(back.money-bought.money).toBe(back.credited.length-bought.credited.length);
 expect(back.history).toEqual(f.history);await page.reload();await page.clock.runFor(250);const persisted=await save(page);expect(persisted.owned).toContain('dash');expect(persisted.rewards.filter(x=>x==='trial:dash')).toHaveLength(1);expect(errors).toEqual([]);
 }finally{await page.close()}
});
