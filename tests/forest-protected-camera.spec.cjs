const {test,expect}=require('@playwright/test');
const saved=page=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world});
for(const size of [{width:844,height:390},{width:667,height:375},{width:390,height:844}])test('caméra tactile : zone centrale, extrémités, saut et direction '+size.width,async({browser},info)=>{
 test.setTimeout(90000);
 const ctx=await browser.newContext({viewport:size,isMobile:true,hasTouch:true,deviceScaleFactor:1});
 try{
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install({time:new Date('2026-12-29T11:10:00Z')});await page.clock.pauseAt(new Date('2026-12-29T11:10:01Z'));
 await page.addInitScript(()=>{
  const original=CanvasRenderingContext2D.prototype.fill;window.heroFrames=[];
  CanvasRenderingContext2D.prototype.fill=function(...args){
   // Observe the actual transform of the original apprentice's blue tunic.
   if(this.canvas===document.querySelector('#duo11 > canvas')&&this.fillStyle==='#254a71'){
    const a=this.getTransform();window.heroFrames.push([a.e,a.f]);if(window.heroFrames.length>100)window.heroFrames.shift();
   }
   return original.apply(this,args);
  };
  const raw=sessionStorage.getItem('protected-camera-fixture');if(raw){sessionStorage.removeItem('protected-camera-fixture');localStorage.setItem('academy-game04',raw)}
 });
 await page.goto('/?autoplay=1');await page.clock.runFor(1900);
 const reset=async(x,y)=>{
  await page.evaluate(([x,y])=>{const s=JSON.parse(localStorage.getItem('academy-game04'));s.owned=['jump'];s.rewards=[...s.rewards,'forest:gate:opened'];Object.assign(s.world.hero,{x,y,checkpoint:[x,y],vx:0,vy:0,ground:false,onIndex:-1,safe:120,hp:100});sessionStorage.setItem('protected-camera-fixture',JSON.stringify(s))},[x,y]);
  await page.reload();await page.clock.runFor(450);
 };
 const geometry=()=>page.evaluate(()=>{
  const c=document.querySelector('#duo11 > canvas'),r=c.getBoundingClientRect(),s=Math.min(r.width/800,r.height/460),x=r.left+(r.width-800*s)/2,y=r.top+(r.height-460*s)/2;
  const l=document.querySelector('#controls .pad.move').getBoundingClientRect(),a=document.querySelector('#controls .pad.action').getBoundingClientRect();
  const overlaps=q=>q.bottom>y&&q.top<y+460*s&&q.right>x&&q.left<x+800*s;
  return {rect:[r.x,r.y,r.width,r.height],x,y,s,left:overlaps(l)?Math.max(x,l.right):x,right:overlaps(a)?Math.min(x+800*s,a.left):x+800*s,
   hero:window.heroFrames.at(-1),visible:document.querySelector('#duo11').dataset.touchControls};
 });
 const initialRect=(await geometry()).rect;
 let frame=0;const capture=async()=>{if(process.env.ACADEMY_CAMERA_DEMO==='1')await page.screenshot({path:info.outputPath('motion-'+String(frame++).padStart(3,'0')+'.png')})};
 const check=async(sameRect=true)=>{
  const q=await geometry();expect(q.visible).toBe('visible');expect(q.hero).toBeTruthy();if(sameRect)expect(q.rect).toEqual(initialRect);
  const x=q.x+q.s*q.hero[0];expect(x).toBeGreaterThan(q.left+12*q.s);expect(x).toBeLessThan(q.right-12*q.s);expect(q.hero[0]).toBeGreaterThanOrEqual(199);expect(q.hero[0]).toBeLessThanOrEqual(601);
  return x;
 };
 const cdp=await ctx.newCDPSession(page);
 const point=async key=>{
  if(['a','d'].includes(key)&&await page.locator('#virtualJoystick').isVisible()){const b=await page.locator('#virtualJoystick').boundingBox();return {x:b.x+b.width*(key==='a'?.16:.84),y:b.y+b.height/2,id:0}}
  const b=await page.locator('[data-k="'+key+'"]').boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2,id:key==='w'?1:key==='f'?2:0};
 };
 const touch=async keys=>cdp.send('Input.dispatchTouchEvent',{type:keys.length?'touchStart':'touchEnd',touchPoints:await Promise.all(keys.map(point))});
 await check();await capture();await page.screenshot({path:info.outputPath('clairiere-gauche.png')});
 // Simulate the validated preference contract; settings themselves are tested separately.
 if(await page.locator('#virtualJoystick').count()){
  await page.evaluate(()=>{const root=document.querySelector('#duo11');root.style.setProperty('--touch-size','1.2');root.style.setProperty('--touch-left-offset','24px');root.style.setProperty('--touch-right-offset','24px');root.style.setProperty('--touch-bottom-offset','24px');root.dispatchEvent(new CustomEvent('academy-touch-preferences'))});
  await page.clock.runFor(250);await check(size.width>size.height);
  await page.evaluate(()=>{const root=document.querySelector('#duo11');for(const v of ['--touch-size','--touch-left-offset','--touch-right-offset','--touch-bottom-offset'])root.style.removeProperty(v);root.dispatchEvent(new CustomEvent('academy-touch-preferences'))});
  await page.clock.runFor(250);await check();
 }
 const before=await saved(page);await touch(['d']);
 for(let i=0;i<6;i++){await page.clock.runFor(70);await check();await capture()}
 await touch([]);expect((await saved(page)).hero.x).toBeGreaterThan(before.hero.x+20);
 // Both extreme corners of the actual isolated room, including a real jump/reversal.
 await reset(5963,388);await check();await page.screenshot({path:info.outputPath('canopee-gauche.png')});
 await touch(['d','w']);for(let i=0;i<2;i++){await page.clock.runFor(70);await check();await capture()}expect((await saved(page)).hero.y).toBeLessThan(388);await touch([]);
 await page.clock.runFor(130);await touch(['w']);await page.clock.runFor(100);await check();await capture();await touch([]);
 await reset(6705,388);await check();await page.screenshot({path:info.outputPath('canopee-droite.png')});
 await touch(['a','f']);for(let i=0;i<4;i++){await page.clock.runFor(60);await check();await capture()}await touch([]);
 expect((await saved(page)).hero.x).toBeLessThan(6705);
 // Donjon: actual combat en route, no new geometry or save fields.
 await reset(4880,388);await check();await touch(['f']);await page.clock.runFor(120);await check();await touch([]);await page.screenshot({path:info.outputPath('donjon.png')});
 expect((await saved(page)).cam).toBeGreaterThanOrEqual(0);
 expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
