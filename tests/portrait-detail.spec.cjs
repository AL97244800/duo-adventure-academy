const {test,expect}=require('@playwright/test');
async function observeNoki(p){
 await p.addInitScript(()=>{
  const original=CanvasRenderingContext2D.prototype.createRadialGradient;
  // Real lantern halo anchor, no dependence on the removed nameplate.
  CanvasRenderingContext2D.prototype.createRadialGradient=function(x,y,r,x2,y2,r2){
   if(r===3&&(r2===19||r2===24)&&this.canvas.width===800&&this.canvas.height===460)window.drawnNoki={x,y};
   return original.call(this,x,y,r,x2,y2,r2);
  };
 });
}
async function metrics(p){return p.evaluate(()=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),s=Math.min(r.width/800,r.height/460);const real={left:r.left+(r.width-800*s)/2,right:r.right-(r.width-800*s)/2,top:r.top+(r.height-460*s)/2,bottom:r.bottom-(r.height-460*s)/2};const b=document.querySelector('#portraitDetail').getBoundingClientRect();const d=document.querySelector('#portraitDetailCanvas').getBoundingClientRect();return {real,scale:s,dock:{top:b.top,bottom:b.bottom,width:b.width},zoom:d.width/240,viewport:[innerWidth,innerHeight]}})}
test('portrait sur grand écran : loupe optionnelle dans la bande vide, vue principale inchangée',async({browser})=>{const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});try{const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await observeNoki(p);await p.goto('/?autoplay=1');const button=p.locator('#portraitDetailToggle');await expect(button).toBeVisible();const before=await metrics(p);expect(before.dock.top).toBeGreaterThanOrEqual(before.real.bottom);expect(before.dock.bottom).toBeLessThan(before.viewport[1]);await button.tap();await expect(button).toHaveAttribute('aria-pressed','true');await expect(p.locator('#portraitDetailCanvas')).toBeVisible();const after=await metrics(p);expect(after.real).toEqual(before.real);expect(after.zoom/before.scale).toBeGreaterThan(1.7);expect(after.dock.top).toBeGreaterThanOrEqual(after.real.bottom);expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);const pixels=await p.locator('#portraitDetailCanvas').evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0));expect(pixels).toBe(true);await expect.poll(()=>p.evaluate(()=>window.drawnNoki||null)).not.toBeNull();const noki=await p.evaluate(()=>window.drawnNoki);expect(noki.x).toBeGreaterThan(0);expect(noki.y).toBeGreaterThan(0);await p.touchscreen.tap(after.real.left+noki.x*after.scale,after.real.top+noki.y*after.scale);await expect(p.locator('#schoolQuestion')).toBeVisible();await p.locator('#schoolClose').tap();await p.locator('#noki').tap();await expect(p.locator('#schoolQuestion')).toBeVisible();await p.locator('#schoolClose').tap();await p.locator('canvas').first().focus();await p.keyboard.down('d');await p.waitForTimeout(500);await p.keyboard.up('d');await expect(p.locator('#portraitDetailCanvas')).toBeVisible();await button.tap();await expect(button).toHaveAttribute('aria-pressed','false');await expect(p.locator('#portraitDetailCanvas')).toBeHidden();expect(errors).toEqual([]);console.log({before,after});}finally{await ctx.close()}});
for(const viewport of [{width:320,height:568},{width:667,height:375},{width:844,height:390}])test(`pas de loupe masquante ${viewport.width}×${viewport.height}`,async({browser})=>{
 const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});try{
 const p=await ctx.newPage();await p.clock.install({time:new Date(2026,11,28,12)});await p.clock.pauseAt(new Date(2026,11,28,12,0,1));await p.goto('/?autoplay=1');await p.clock.runFor(600);await expect(p.locator('#portraitDetail')).toBeHidden();
 if(viewport.width>viewport.height){
  // La directive 22 ne réserve aucune visibilité permanente à #message :
  // vérifions l'unique indication réellement active au départ (tutoriel).
  const cue=p.locator('#message[data-context-visible="true"],#keyboardHint[data-context-visible="true"]');
  await expect(cue).toHaveCount(1);await expect(cue).toBeVisible();
  const clear=async locator=>{const result=await locator.evaluate(m=>{const r=m.getBoundingClientRect();
   const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   const targets=['#controls .move','#controls .action','#h0','#gameToolbar'].map(s=>document.querySelector(s).getBoundingClientRect());
   return {nonOverlap:targets.every(t=>!intersects(r,t)),passive:getComputedStyle(m).pointerEvents==='none'}});
   expect(result.nonOverlap).toBe(true);expect(result.passive).toBe(true)};
  await clear(cue);
  const cdp=await ctx.newCDPSession(p);
  const hold=async(key,ms)=>{const r=await p.locator('#virtualJoystick').boundingBox();
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width*(key==='a'?.15:key==='d'?.85:.5),y:r.y+r.height*(key==='s'?.85:.5)}]});
   try{await p.clock.runFor(ms)}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}};
  const examiner=p.locator('#runeInteract:not([hidden])'),action=p.locator('#controls .pad.action [data-k=r]');for(let i=0;i<60&&(await examiner.count())===0;i++)await hold('d',40);
  await expect(examiner).toHaveCount(1);await expect(action).toHaveAttribute('data-context-ready','true');
  const exam=await action.boundingBox();expect(exam.height).toBeGreaterThanOrEqual(44);expect(exam.width).toBeGreaterThanOrEqual(44);
  expect(await action.evaluate(e=>{const r=e.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e.contains(at)})).toBe(true);
  // Les indications peuvent disparaître pendant l'approche, mais leur zone
  // réservée reste sous la barre et ne modifie pas le cadre.
  const gap=await p.evaluate(()=>document.querySelector('#message').getBoundingClientRect().top-document.querySelector('#gameToolbar').getBoundingClientRect().bottom);expect(gap).toBeGreaterThanOrEqual(0);
  // Conversation réelle avec Lys : l'autre source (message) prend la priorité.
  const x=async()=>p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world.hero.x+13});
  for(let i=0;i<60;i++){const pos=await x();if(Math.abs(pos-240)<15)break;await hold(pos<240?'d':'a',40)}
  expect(Math.abs(await x()-240)).toBeLessThan(38);await hold('s',80);
  const message=p.locator('#message');await expect(message).toHaveAttribute('data-context-visible','true');await expect(message).toContainText('Lys');await expect(message).toBeVisible();await clear(message);

 }
 }finally{await ctx.close()}
});
