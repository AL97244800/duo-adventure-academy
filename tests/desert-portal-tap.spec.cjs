const {test,expect}=require('@playwright/test');
const seed={schema:2,level:0,money:41,history:{},ore:{},art:{},forged:[],owned:['jump','dash','lamp'],credited:[],rewards:['visited:0','cleared:0','trial:dash']};
test('Désert : A bref avant tick ouvre la porte legacy, cancel et cooldown préservés',async({browser})=>{
 test.setTimeout(90000);
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 try{
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(seed=>{
  if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04',JSON.stringify(seed));
  const raw=sessionStorage.getItem('desert-portal-fixture');if(raw){sessionStorage.removeItem('desert-portal-fixture');localStorage.setItem('academy-game04',raw)}
 },seed);
 await p.clock.install({time:new Date('2026-12-29T15:00:00')});await p.clock.pauseAt(new Date('2026-12-29T15:00:01'));await p.goto('/');
 await p.locator('#homeLevel').selectOption('1');await p.clock.runFor(250);
 const b=await p.evaluate(()=>{const {base,entry,id}=AcademyWorlds.levels[1].branches[1];return {base,entry,id}});
 const state=()=>p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 await p.evaluate(([x,y])=>{window.dispatchEvent(new Event('pagehide'));const s=JSON.parse(localStorage.getItem('academy-game04'));Object.assign(s.world.hero,{x:x-13,y:y-32,checkpoint:[x-13,y-32],vx:0,vy:0,ground:false,onIndex:-1,safe:120,hp:100,portalCD:0});sessionStorage.setItem('desert-portal-fixture',JSON.stringify(s));},b.entry);
 await p.reload();await p.clock.runFor(250);if(await p.locator('#academyHome').isVisible()){await p.locator('#homePlay').tap();await p.clock.runFor(250)}await p.clock.runFor(300);
 expect((await state()).world.hero.x).toBeCloseTo(b.entry[0]-13,1);await expect(p.locator('#runeInteract')).toHaveAttribute('hidden','');
 const cdp=await ctx.newCDPSession(p);
 const brief=async(kind='touchEnd')=>{const before=(await state()).world.tick,a=await p.locator('.touch-action-a').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x+a.width/2,y:a.y+a.height/2,id:0}]});await cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:[]});expect((await state()).world.tick).toBe(before);await p.clock.runFor(34)};
 await brief('touchCancel');let s=await state();expect(s.world.hero.x).toBeCloseTo(b.entry[0]-13,1);expect(s.rewards).not.toContain('branch:1:1:visit');
 await brief();s=await state();expect(s.world.hero.x).toBeGreaterThanOrEqual(b.base);expect(s.world.hero.x).toBeLessThan(b.base+800);expect(s.rewards.filter(x=>x==='branch:1:1:visit')).toHaveLength(1);expect(s.world.hero.portalCD).toBeGreaterThan(0);
 await brief();let cooldown=await state();expect(cooldown.world.hero.x).toBeGreaterThanOrEqual(b.base);expect(cooldown.world.hero.portalCD).toBeGreaterThan(0);
 await p.clock.runFor(1100);await brief();const returned=await state();expect(returned.world.hero.x).toBeCloseTo(b.entry[0]-13,1);expect(returned.rewards.filter(x=>x==='branch:1:1:visit')).toHaveLength(1);expect(returned.world.hero.portalCD).toBeGreaterThan(0);expect(returned.money).toBe(s.money);expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
