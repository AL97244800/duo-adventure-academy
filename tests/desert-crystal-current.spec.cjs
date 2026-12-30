const {test,expect}=require('@playwright/test');
const save=page=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
for(const [touch,route] of [[false,false],[true,false],[false,true]])test(route?'Désert : les deux courants et la sortie depuis le ravin du vent':'Ravin du vent : courant bloquant sans Cristal, achat et aller-retour en vol — '+(touch?'tactile 844×390':'clavier'),async({browser})=>{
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
 if(route){
 // Route depuis le premier atterrissage : les sauts sont pilotés d'après
 // la position observée. Aucun teleport/snapshot après le départ initial.
 const h=async()=>(await save(page)).world.hero;
 const step=async(dir,ms=200,jump=false)=>hold(jump?[dir,'w']:[dir],ms);
 const sample=async(label)=>{let q=await observe(label);expect(q.world.hero.dead).toBe(0);console.log('détails héros',q.world.hero.hp,q.world.hero.checkpoint,q.world.hero.vy);return q.world.hero};
 // 2564, plateforme supérieure : traverser les deux petits intervalles
 // jusqu'au plateau principal, puis sauter les pointes x3050.
 await step('d',450); await sample('rive droite avancée');
 await step('d',300,true);await step('d',420);await sample('plateau1');
 await step('d',300,true);await step('d',400);await sample('plateau2');
 await step('d',300,true);await step('d',400);await sample('plateau3');
 await step('d',200,true);await sample('approche second courant');
 await step('d',1050);await page.clock.runFor(250);await sample('avant second courant');
 // An ordinary movement must not pass the current despite the acquired item.
 await step('d',500);const stopped=await sample('second courant sans ruée');expect(stopped.x+13).toBeGreaterThan(3590);expect(stopped.x+13).toBeLessThan(3620);
 await page.clock.runFor(300);
 await step('a',180); await page.clock.runFor(120);await sample('recul pour élan');
 const second=await attempt('d');expect(second.world.hero.x+13).toBeGreaterThan(3620);expect(second.world.hero.y).toBeLessThan(390);
 await page.clock.runFor(300);await sample('rive du second courant');
 await page.clock.runFor(250);const secondBank=await sample('atterrissage rive droite 2');expect(secondBank.ground).toBe(true);expect(secondBank.x).toBeGreaterThan(3770);
 // Backtrack toward current on raised platform, then reverse by airborne dash.
 await step('a',350);await sample('approche retour 2');
 const reverse=await attempt('a');expect(reverse.world.hero.x+13).toBeLessThan(3620);expect(reverse.world.hero.dead).toBe(0);expect(reverse.world.hero.y).toBeLessThan(320);
 await page.clock.runFor(650);const leftBank=await sample('rive gauche 2 retour');expect(leftBank.ground).toBe(true);expect(leftBank.x+13).toBeLessThan(3620);
 // Head right a second time from the actual bank, then onward.
 await step('d',Math.max(100,Math.min(700,(3540-leftBank.x)*1000/258)));await page.clock.runFor(250);await sample('retour élan droit 2');
 const secondAgain=await attempt('d');expect(secondAgain.world.hero.x+13).toBeGreaterThan(3620);expect(secondAgain.world.hero.y).toBeLessThan(390);
 await page.clock.runFor(500);const finalBank=await sample('atterrissage final 2');expect(finalBank.ground).toBe(true);expect(finalBank.x+13).toBeGreaterThan(3770);
 // Enter final upper terrace: two jumps lift above the platform at y150,
 // then the upgraded dash carries across the small trench.
 await step('d',220,true);await step('d',180,true);await hold(['d','g'],390);
 await page.clock.runFor(500);await sample('terrasse haute');
 await step('d',250,true);await step('d',200,true);await hold(['d','g'],390);
 await page.clock.runFor(500);await sample('terrasse finale');
 // Last spike strip is x5050–5114. Jump high, cross, then walk to the exit.
 for(let i=0;i<20;i++){const state=await save(page);if(state.rewards.includes('cleared:1'))break;
  const q=state.world.hero;
  if(q.dead){await page.clock.runFor(3200);continue}
  if(q.x<5150){if(q.ground){await step('d',220,true);if((await h()).jumps===1)await step('d',250,true)}else await step('d',200)}
  else await step('d',250);
  if(i%4===0)await observe('vers sortie '+i);
 }
 await page.clock.runFor(2300);const completed=await save(page);console.log('SORTIE',completed.level,completed.world?.hero,completed.rewards);
 expect(completed.rewards).toContain('cleared:1');
 expect(completed.rewards.filter(x=>x==='trial:dash')).toHaveLength(1);
 expect(completed.owned).toContain('dash');expect(completed.history).toEqual(f.history);expect(completed.money-bought.money).toBe(completed.credited.length-bought.credited.length);
 await page.reload();await page.clock.runFor(350);const persisted=await save(page);expect(persisted.rewards).toContain('cleared:1');expect(persisted.rewards.filter(x=>x==='trial:dash')).toHaveLength(1);expect(persisted.owned).toContain('dash');expect(errors).toEqual([]);
 return;
 }
 const left=await attempt('a');expect(left.world.hero.x+13).toBeLessThan(2320);
 for(let i=0;i<20;i++){const h=(await save(page)).world.hero;expect(h.y).toBeLessThanOrEqual(420);if(h.ground&&h.x+26<=2100)break;await hold(['a'],85)}
 const back=await observe('retour gauche');expect(back.world.hero.ground).toBe(true);expect(back.world.hero.x+26).toBeLessThanOrEqual(2100);expect(back.rewards.filter(x=>x==='trial:dash')).toHaveLength(1);
 expect(back.money-bought.money).toBe(back.credited.length-bought.credited.length);
 expect(back.history).toEqual(f.history);await page.reload();await page.clock.runFor(250);const persisted=await save(page);expect(persisted.owned).toContain('dash');expect(persisted.rewards.filter(x=>x==='trial:dash')).toHaveLength(1);expect(errors).toEqual([]);
 }finally{await page.close()}
});
