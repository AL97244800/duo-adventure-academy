const {test,expect}=require('@playwright/test');
// Synthetic save positions only to reach the original room edges and portals.
// All movement, jumping, portal entry/exit and loading use real game controls.
const seed={schema:2,level:0,money:41,history:{},ore:{},art:{},forged:[],owned:['jump','dash','lamp'],credited:[],rewards:['visited:0','cleared:0','trial:dash']};
for(const [width,height,touch] of [[1366,768,false],[844,390,true],[667,375,true],[390,844,true]])test('Désert caméra commune : '+width+'×'+height,async({browser},info)=>{
 test.setTimeout(90000);
 const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
 try{
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(seed=>{
  if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04',JSON.stringify(seed));
  const raw=sessionStorage.getItem('desert-camera-fixture');if(raw){sessionStorage.removeItem('desert-camera-fixture');localStorage.setItem('academy-game04',raw)}
  window.cameraProof={hero:null,clip:null};
  const fill=CanvasRenderingContext2D.prototype.fill,rect=CanvasRenderingContext2D.prototype.rect,clip=CanvasRenderingContext2D.prototype.clip;
  let candidate=null;
  CanvasRenderingContext2D.prototype.fill=function(...args){
   if(this.canvas===document.querySelector('#duo11 > canvas')&&this.fillStyle==='#254a71'){const a=this.getTransform();window.cameraProof.hero=[a.e,a.f]}
   return fill.apply(this,args);
  };
  CanvasRenderingContext2D.prototype.rect=function(x,y,w,h){
   if(this.canvas===document.querySelector('#duo11 > canvas')&&y===0&&h===460&&(w===5450||w===800))candidate=[x,y,w,h];else candidate=null;
   return rect.call(this,x,y,w,h);
  };
  CanvasRenderingContext2D.prototype.clip=function(...args){if(candidate&&this.canvas===document.querySelector('#duo11 > canvas')){window.cameraProof.clip=candidate;candidate=null}return clip.apply(this,args)};
 },seed);
 await p.clock.install({time:new Date('2026-12-29T15:00:00')});await p.clock.pauseAt(new Date('2026-12-29T15:00:01'));await p.goto('/');
 await p.locator('#homeLevel').selectOption('1');await p.clock.runFor(250);await expect(p.locator('#level')).toHaveValue('1');
 const level=await p.evaluate(()=>{const l=AcademyWorlds.levels[1];return {mainWidth:l.mainWidth,branches:l.branches.map(({id,base,entry,depth})=>({id,base,entry,depth}))}});
 const state=()=>p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 const metrics=()=>p.evaluate(()=>{const c=document.querySelector('#duo11 > canvas'),r=c.getBoundingClientRect(),s=Math.min(r.width/c.width,r.height/c.height),x=r.left+(r.width-c.width*s)/2,y=r.top+(r.height-c.height*s)/2;
  const l=document.querySelector('#controls .pad.move').getBoundingClientRect(),a=document.querySelector('#controls .pad.action').getBoundingClientRect(),overlap=q=>q.bottom>y&&q.top<y+460*s&&q.left<x+800*s&&q.right>x;
  return {rect:[r.x,r.y,r.width,r.height],size:[c.width,c.height],scale:s,x,left:overlap(l)?Math.max(x,l.right):x,right:overlap(a)?Math.min(x+800*s,a.left):x+800*s,pad:document.querySelector('#duo11').dataset.touchControls,...window.cameraProof}
 });
 const initialRect=(await metrics()).rect,cdp=touch?await ctx.newCDPSession(p):null;
 const gesture=async(keys,ms)=>{
  if(touch){
   const points=await Promise.all(keys.map(async(k,i)=>{const b=await p.locator(k==='d'||k==='a'?'#virtualJoystick':k==='w'?'.touch-action-b':'.touch-action-a').boundingBox();return {x:b.x+b.width*(k==='d'?.84:k==='a'?.16:.5),y:b.y+b.height/2,id:i}}));
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});await p.clock.runFor(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{await p.locator('#duo11 > canvas').focus();for(const k of keys)await p.keyboard.down(k);await p.clock.runFor(ms);for(const k of keys)await p.keyboard.up(k)}
  await p.clock.runFor(34);
 };
 const check=async(min,max)=>{
  const s=await state(),v=await metrics(),h=s.world.hero;
  expect(s.level).toBe(1);expect(v.rect).toEqual(initialRect);expect(v.size).toEqual([800,460]);expect(v.hero).toBeTruthy();expect(v.clip).toBeTruthy();
  const actualCam=h.x+13-v.hero[0];expect(v.clip[0]).toBeCloseTo(min-actualCam,0);expect(v.clip.slice(1)).toEqual([0,max-min,460]);
  expect(s.world.cam).toBeGreaterThanOrEqual(min);expect(s.world.cam).toBeLessThanOrEqual(max-800+.01);
  if(touch){expect(v.pad).toBe('visible');expect(v.hero[0]).toBeGreaterThanOrEqual(199);expect(v.hero[0]).toBeLessThanOrEqual(601);const x=v.x+v.scale*v.hero[0];expect(x).toBeGreaterThan(v.left+10*v.scale);expect(x).toBeLessThan(v.right-10*v.scale)}
  expect(v.hero[1]).toBeGreaterThanOrEqual(-1);expect(v.hero[1]).toBeLessThan(460);
  return s;
 };
 const reset=async(x,y)=>{await p.evaluate(([x,y])=>{window.dispatchEvent(new Event('pagehide'));const s=JSON.parse(localStorage.getItem('academy-game04'));Object.assign(s.world.hero,{x,y,checkpoint:[x,y],vx:0,vy:0,ground:false,onIndex:-1,safe:120,hp:100,portalCD:0});sessionStorage.setItem('desert-camera-fixture',JSON.stringify(s));},[x,y]);await p.reload();await p.clock.runFor(250);if(await p.locator('#academyHome').isVisible()){await p.locator('#homePlay').click();await p.clock.runFor(250)}await p.clock.runFor(300)};
 const before=await check(0,level.mainWidth);
 if(process.env.CAMERA27_CAPTURES)await p.screenshot({path:info.outputPath('desert-depart.png')});
 await gesture(['d','w'],200);const airborne=await check(0,level.mainWidth);expect(airborne.world.hero.x).toBeGreaterThan(before.world.hero.x+20);expect(airborne.world.hero.y).toBeLessThan(before.world.hero.y-20);
 await reset(level.mainWidth-130,388);await check(0,level.mainWidth);
 // Cover all three entries on desktop; tactical layouts exercise deep branch
 // entry and bottom emergency return via actual Bas/A.
 for(const b of (touch?[level.branches[1]]:level.branches)){
  await reset(b.entry[0]-13,b.entry[1]-32);await check(0,level.mainWidth);
  await gesture(['s'],85);
  const entered=await state();expect(entered.world.hero.x).toBeGreaterThanOrEqual(b.base);expect(entered.world.hero.x).toBeLessThan(b.base+800);expect(entered.rewards).toContain('branch:1:'+b.id+':visit');
  await p.clock.runFor(300);await check(b.base,b.base+800);
  const floor=b.depth?843:388;
  // Positions fictives on the real floor, not alterations to terrain.
  await reset(b.base+760,floor);await check(b.base,b.base+800);
  if(process.env.CAMERA27_CAPTURES)await p.screenshot({path:info.outputPath('bord-est-'+b.id+'.png')});
  await gesture(['a','w'],120);await check(b.base,b.base+800);
  await reset(b.base+35,floor);await check(b.base,b.base+800);
  if(process.env.CAMERA27_CAPTURES)await p.screenshot({path:info.outputPath('bord-ouest-'+b.id+'.png')});
  await gesture(['s'],85);const returned=await state();expect(Math.abs(returned.world.hero.x+13-b.entry[0])).toBeLessThan(8);await check(0,level.mainWidth);
 }
 const final=await state();expect(final.owned).toEqual(expect.arrayContaining(['jump','dash','lamp']));expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
