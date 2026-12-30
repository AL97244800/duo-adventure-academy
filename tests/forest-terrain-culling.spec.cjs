const {test,expect}=require('@playwright/test');
// Observe actual Canvas drawing calls, never alter simulation or save data in
// production. Synthetic positions only, same historical terrain.
test('forêt : les murs et plateformes éloignés restent en simulation, mais ne sont pas rasterisés hors champ',async({browser})=>{
 test.setTimeout(90000);
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'reduce'});
 try{
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.clock.install({time:new Date('2026-12-30T12:00:00Z')});await p.clock.pauseAt(new Date('2026-12-30T12:00:01Z'));
  await p.goto('/?autoplay=1');await p.clock.runFor(400);
  const base=await p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
  const left=[2200,125,560,335],arena=[4740,320,180,18];
  for(const [room,x,y,yes,no] of [['C',2650,388,left,arena],['D',4800,388,arena,left]]){
   const fixture=structuredClone(base);fixture.owned=['jump'];fixture.rewards.push('forest:gate:opened');fixture.world.roomId=room;
   Object.assign(fixture.world.hero,{x,y,checkpoint:[x,y],vx:0,vy:0,ground:false,onIndex:-1,safe:120,hp:100,forestBossHP:0,forestBossClock:0});
   await p.evaluate(s=>sessionStorage.setItem('test-terrain-fixture',JSON.stringify(s)),fixture);
   if(room==='C')await p.addInitScript(()=>{
    const raw=sessionStorage.getItem('test-terrain-fixture');if(raw){sessionStorage.removeItem('test-terrain-fixture');localStorage.setItem('academy-game04',raw)}
    window.__terrainDraws=[];const old=CanvasRenderingContext2D.prototype.roundRect;
    CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,...rest){if(this.canvas.parentElement?.id==='duo11'&&[[2200,125,560,335],[4740,320,180,18]].some(q=>q.every((a,i)=>a===[x,y,w,h][i])))window.__terrainDraws.push([x,y,w,h]);return old.call(this,x,y,w,h,...rest)};
   });
   await p.reload();await p.clock.runFor(700);
   const observed=await p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return {draws:window.__terrainDraws,s:JSON.parse(localStorage.getItem('academy-game04'))}});
   expect(observed.draws).toContainEqual(yes);expect(observed.draws).not.toContainEqual(no);
   expect(observed.s.world.platforms.some(a=>left.every((v,i)=>v===[a.x,a.y,a.w,a.h][i]))).toBe(true);
   expect(observed.s.world.platforms.some(a=>arena.every((v,i)=>v===[a.x,a.y,a.w,a.h][i]))).toBe(true);
   expect(observed.s.world.roomId).toBe(room);
   expect(observed.s.owned).toEqual(['jump']);
   if(room==='D')expect(observed.s.world.hero.forestBossHP).toBeGreaterThan(0);
  }
  expect(errors).toEqual([]);
 }finally{await context.close()}
});
