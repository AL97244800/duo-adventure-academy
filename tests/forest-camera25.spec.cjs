const {test,expect}=require('@playwright/test');
// Observe actual rendered geometry and cached background draw calls. Fixture only
// to reach known physical platform/room immediately; jumps and movement real CDP.
for(const [width,height,touch] of [[844,390,true],[667,375,true],[568,320,true],[390,844,true],[1366,768,false]])test('caméra et prolongement du décor '+width+'×'+height,async({browser},info)=>{
 test.setTimeout(90000);
 const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
 try{
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.clock.install({time:new Date('2026-12-29T11:10:00Z')});await p.clock.pauseAt(new Date('2026-12-29T11:10:01Z'));
  await p.addInitScript(()=>{
   const raw=sessionStorage.getItem('camera25fixture');if(raw){sessionStorage.removeItem('camera25fixture');localStorage.setItem('academy-game04',raw)}
   window.heroFrames=[];window.backdropFrames=[];
   const fill=CanvasRenderingContext2D.prototype.fill,draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.fill=function(...args){
    if(this.canvas===document.querySelector('#duo11 > canvas')&&this.fillStyle==='#254a71'){const a=this.getTransform();window.heroFrames.push([a.e,a.f]);if(window.heroFrames.length>300)window.heroFrames.shift()}
    return fill.apply(this,args);
   };
   CanvasRenderingContext2D.prototype.drawImage=function(...args){
    if(this.canvas===document.querySelector('#duo11 > canvas')&&args.length===9&&args[3]===800&&args[4]===460){const a=this.getTransform();window.backdropFrames.push([a.a,a.d,args[5],args[7],args[2],a.f]);if(window.backdropFrames.length>500)window.backdropFrames.shift()}
    return draw.apply(this,args);
   };
  });
  const state=()=>p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world});
  const metric=()=>p.evaluate(()=>{const c=document.querySelector('#duo11 > canvas'),r=c.getBoundingClientRect();return {size:[c.width,c.height],rect:[r.x,r.y,r.width,r.height],hero:window.heroFrames.at(-1),draws:window.backdropFrames.slice(-6),pixels:[...c.getContext('2d').getImageData(6,140,1,1).data]}});
  const reset=async(x,y)=>{await p.evaluate(([x,y])=>{let s=JSON.parse(localStorage.getItem('academy-game04'));s.owned=['jump'];s.rewards=[...s.rewards,'forest:gate:opened'];Object.assign(s.world.hero,{x,y,checkpoint:[x,y],vx:0,vy:0,ground:false,onIndex:-1,safe:120,hp:100});sessionStorage.setItem('camera25fixture',JSON.stringify(s))},[x,y]);await p.reload();await p.clock.runFor(450)};
  await p.goto('/?autoplay=1');await p.clock.runFor(1900);
  const initial=await metric();expect(initial.size).toEqual([800,460]);
  if(touch){expect(initial.draws.some(a=>a[0]===-1)).toBe(true);expect(initial.pixels[3]).toBe(255);expect(initial.pixels.slice(0,3)).not.toEqual([18,30,33]);}
  const geom=initial.rect;await state();
  if(process.env.ACADEMY_CAMERA25_CAPTURES)await p.screenshot({path:info.outputPath('clairiere.png')});
  // Known real platform: A contains x445..525 / y95; stand, then double jump.
  await reset(480,63);const initialState=await state();console.log("initial fixture", initialState.hero.x,initialState.hero.y,initialState.hero.ground);expect(initialState.hero.ground).toBe(true);
  const cdp=touch?await ctx.newCDPSession(p):null;
  const jump=async()=>{if(touch){const b=await p.locator('[data-k="w"]').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:1}]});await p.clock.runFor(17);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}else{await p.locator('#duo11 > canvas').focus();await p.keyboard.press('w');await p.clock.runFor(17)}};
  await jump();await p.clock.runFor(170);await jump();
  const snapshots=[];for(let i=0;i<15;i++){await p.clock.runFor(68);snapshots.push({world:await state(),view:await metric()})}
  console.log("minimumY", Math.min(...snapshots.map(x=>x.world.hero.y)),"frames",snapshots.map(x=>x.view.hero[1]));expect(Math.min(...snapshots.map(x=>x.world.hero.y))).toBeLessThan(-35);
  expect(snapshots.some(x=>x.view.draws.some(a=>a[1]===-1))).toBe(true);
  for(const sample of snapshots){expect(sample.view.rect).toEqual(geom);expect(sample.view.hero[1]).toBeGreaterThanOrEqual(20);expect(sample.view.hero[1]).toBeLessThan(430)}
  await p.clock.runFor(700);const landed=await state();expect(landed.hero.ground).toBe(true);expect(landed.hero.y).toBe(63);
  expect(landed.hero.x).toBeCloseTo(initialState.hero.x,0);expect(landed.cam).toBeGreaterThanOrEqual(0);
  if(touch){
    await reset(5963,388);expect((await metric()).draws.some(a=>a[0]===-1)).toBe(true);
    if(process.env.ACADEMY_CAMERA25_CAPTURES)await p.screenshot({path:info.outputPath('canopee-ouest.png')});
    await reset(6705,388);expect((await metric()).draws.some(a=>a[0]===-1)).toBe(true);
    if(process.env.ACADEMY_CAMERA25_CAPTURES)await p.screenshot({path:info.outputPath('canopee-est.png')});
  }
  expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
