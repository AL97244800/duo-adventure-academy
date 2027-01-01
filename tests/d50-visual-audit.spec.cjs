const {test,expect,chromium,firefox,webkit}=require('@playwright/test');
const crypto=require('node:crypto'),path=require('node:path');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-03',key='academy-preview:'+ns+':play:academy-game04',browserKind=process.env.D50_BROWSER||'chromium';
const fixture={schema:2,difficulty:'expert',world:null,level:0,money:57,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{'tenir|infinitif passé|0':{ok:true,tries:1,independent:true,reward34:{version:1,points:10,coins:3,day:'2027-01-01',misses:0,help:'none'}}},jan15State:{events:[{cardId:'tenir|infinitif passé|0',day:'2027-01-01',outcome:'autonomous',mode:'practice',rule:null}],seen:['tenir|infinitif passé|0'],program:{verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'}}};
const sentinelKeys=['academy-game04','academy-profiles-v1','academy-school02','academy-preview:conjugaison-defis-academie-02:play:academy-game04'];
let browser;
test.beforeAll(async()=>{browser=await (browserKind==='firefox'?firefox:browserKind==='webkit'?webkit:chromium).launch({headless:true,...(browserKind==='chrome'?{channel:'chrome'}:{})})});
test.afterAll(async()=>{await browser?.close()});
function instrument(html,flag){
 const probe=`<script>
 window.__d50Metrics=[];window.__d50FrameTotal=0;window.__d50Capture=false;window.__d50Poison=null;window.__d50Drop=false;window.__d50DropActive=false;
 const qDepth=new WeakMap(),qUnder=new WeakMap(),qTexts=new WeakMap(),C=CanvasRenderingContext2D.prototype,qSave=C.save,qRestore=C.restore,qFillText=C.fillText,qDrawImage=C.drawImage;
 C.save=function(){qDepth.set(this,(qDepth.get(this)||0)+1);return qSave.apply(this,arguments)};
 C.restore=function(){const d=qDepth.get(this)||0;if(!d)qUnder.set(this,(qUnder.get(this)||0)+1);else qDepth.set(this,d-1);return qRestore.apply(this,arguments)};
 C.fillText=function(text){if(qTexts.has(this))qTexts.get(this).push(String(text));return qFillText.apply(this,arguments)};
 C.drawImage=function(){if(window.__d50DropActive&&this.canvas===document.querySelector('#duo11>canvas'))return;return qDrawImage.apply(this,arguments)};
 const nativeRAF=window.requestAnimationFrame.bind(window);
 window.requestAnimationFrame=function(cb){return nativeRAF(t=>{
 if(cb.name!=='frame')return cb(t);window.__d50FrameTotal++;
 const canvas=document.querySelector('#duo11>canvas');if(!canvas)return cb(t);const g=canvas.getContext('2d');
 const sampled=window.__d50Capture,poison=window.__d50Poison,drop=window.__d50Drop;
 if(sampled)window.__d50Capture=false;if(poison)window.__d50Poison=null;window.__d50Drop=false;
 const context=()=>{const x=g.getTransform();return {transform:[x.a,x.b,x.c,x.d,x.e,x.f],alpha:g.globalAlpha,composite:g.globalCompositeOperation,depth:qDepth.get(g)||0,underflow:qUnder.get(g)||0,filter:g.filter||'none'}};
 let prior;if(sampled||poison){prior=context();qTexts.set(g,[])}
 if(poison){const image=g.createImageData(canvas.width,canvas.height),a=image.data;for(let i=0;i<a.length;i+=4){a[i]=poison[0];a[i+1]=poison[1];a[i+2]=poison[2];a[i+3]=255}g.putImageData(image,0,0)}
 window.__d50DropActive=drop;let result;try{result=cb(t)}finally{window.__d50DropActive=false}
 if(sampled||poison){
 const a=g.getImageData(0,0,canvas.width,canvas.height).data;
 let sentinel=0,notOpaque=0,hash=2166136261;
 for(let i=0;i<a.length;i+=4){if(poison&&a[i]===poison[0]&&a[i+1]===poison[1]&&a[i+2]===poison[2]&&a[i+3]===255)sentinel++;if(a[i+3]!==255)notOpaque++;hash=Math.imul(hash^(a[i]|a[i+1]<<8|a[i+2]<<16|a[i+3]<<24),16777619)>>>0}
 window.__d50Metrics.push({prior,after:context(),sentinel,notOpaque,hash,drop,poison,texts:qTexts.get(g),state:window.__d50Read?.(),width:canvas.width,height:canvas.height});qTexts.delete(g);
 }return result;
 })};
 </script>`;
 html=html.replace('<head>','<head>'+probe);
 const anchor='requestAnimationFrame(frame);\\n})();'.replace('\\n','\n');
 if(html.split(anchor).length!==2)throw Error('D50 read-only anchor');
 return html.replace(anchor,"window.__d50Read=()=>({hero:{x:P[0].x,y:P[0].y,hp:P[0].hp,dead:P[0].dead,ground:P[0].ground,vx:P[0].vx,vy:P[0].vy,checkpoint:P[0].checkpoint},n,tick,cam,camY,mode,homeOpen,schoolOpen,profileOpen,runeOpen,context:{...contextMessage},message:$('#message').textContent,visible:$('#message').dataset.contextVisible,hud:$('#h0').textContent});\n"+anchor);
}
async function setup(edition,save=fixture,real=false){
 const ctx=await browser.newContext({viewport:{width:1365,height:632},deviceScaleFactor:1});
 const page=await ctx.newPage(),errors=[],network=[];
 page.on('pageerror',e=>errors.push(String(e)));
 const sourceRoot=edition==='A03'?process.env.D50_D42_SOURCE:undefined;
 const html=renderPreview({namespace:ns,...(sourceRoot?{sourceRoot}:{})});
 const sha=crypto.createHash('sha256').update(html).digest('hex');
 if(edition==='A03')expect(sha).toBe('d8a061380f56a787b34b351f2ddd37f1096ed124a34b51506dd25a925788a6c7');
 console.log('D50_BUNDLE '+edition+' '+sha+' browser='+browserKind);
 const url='http://127.0.0.1:8080/d50-game.html?autoplay=1';
 await page.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html; charset=utf-8',body:instrument(html,edition!=='A03')}):(network.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,save,sentinelKeys,edition})=>{
 let seed=500;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 if(edition!=='A03'){window.__ACADEMY_MENU44__=true;window.__ACADEMY_CORRECTION47__=true;window.__ACADEMY_WORKSPACE49__=true}
 for(const k of sentinelKeys)if(!localStorage.getItem(k))localStorage.setItem(k,'FAUX D50');if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save))
 },{key,save,sentinelKeys,edition});
 const time=new Date('2027-01-03T12:00:00Z');if(!real){await page.clock.install({time});await page.clock.pauseAt(new Date(+time+1000))}await page.goto(url);if(real)await page.waitForTimeout(300);else await page.clock.runFor(250);
 await page.locator('#duo11>canvas').focus();
 const gpu=await page.evaluate(()=>{const c=document.createElement('canvas'),g=c.getContext('webgl');if(!g)return {ua:navigator.userAgent,webgl:null};const e=g.getExtension('WEBGL_debug_renderer_info');return {ua:navigator.userAgent,renderer:e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER),vendor:e?g.getParameter(e.UNMASKED_VENDOR_WEBGL):g.getParameter(g.VENDOR)}});
 console.log('D50_RENDERER '+JSON.stringify(gpu));
 return {ctx,page,errors,network}
}
const read=page=>page.evaluate(()=>window.__d50Read());
const save=page=>page.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(k))},key);
const PINK=[253,7,251],CYAN=[3,253,249];
async function capture(page,label,{poison=PINK,drop=false,baselineDrop=false}={}){
 await page.evaluate(({poison,drop})=>{window.__d50Metrics=[];window.__d50Capture=true;window.__d50Poison=poison;window.__d50Drop=drop},{poison,drop});await page.clock.runFor(40);
 const m=await page.evaluate(()=>window.__d50Metrics.at(-1));expect(m,label).toBeTruthy();console.log('D50_FRAME '+JSON.stringify({label,...m}));
 if(baselineDrop){expect(m.sentinel,label+' baseline previous bitmap retained when simulated backdrop unavailable').toBeGreaterThan(0)}else expect.soft(m.sentinel,label+' previous-frame sentinel pixels').toBe(0);
 expect.soft(m.notOpaque,label+' uncovered alpha').toBe(0);
 for(const v of [m.prior,m.after]){expect.soft(v.transform,label+' transform').toEqual([1,0,0,1,0,0]);expect.soft(v.alpha,label+' alpha').toBe(1);expect.soft(v.composite,label+' composition').toBe('source-over');expect.soft(v.depth,label+' save/restore balance').toBe(0);expect.soft(v.underflow,label+' restore underflow').toBe(0)}
 return m
}
async function clean(p){expect(p.errors).toEqual([]);expect(p.network).toEqual([]);expect(await p.page.evaluate(ks=>ks.every(k=>localStorage.getItem(k)==='FAUX D50'),sentinelKeys)).toBe(true)}
async function walkToGap(page){
 const begin=await read(page);expect(begin.hero.dead).toBe(0);
 // Normal key input only. Read-only state observation stops the hero near the
 // first actual pit; no modification of coordinates, life or physics.
 await page.locator('#duo11>canvas').focus();await page.keyboard.down('d');
 try{for(let i=0;i<130;i++){await page.clock.runFor(20);const s=await read(page);if(s.hero.x>=630||s.hero.dead||s.hero.y>470)break}}finally{await page.keyboard.up('d')}
 await page.clock.runFor(650);return {begin,after:await read(page)}
}

async function fullscreenCycle(page,edition){
 await page.locator('#gameMenu').click();
 if(edition!=='A03'){await page.locator('#homeSettings').click();await page.locator('[data-settings44-category=display]').click();}
 const btn=page.locator('#homeFullscreen');
 if(await btn.count()&&await btn.isVisible()&&await page.evaluate(()=>document.fullscreenEnabled)){
  try{
   await btn.click({timeout:5000});await page.waitForTimeout(150);await page.clock.runFor(100);
   const entered=await page.evaluate(()=>document.fullscreenElement?.id||null);console.log('D50_FULLSCREEN '+edition+' '+browserKind+' enter='+entered);
   if(entered){await capture(page,'fullscreen-render',{poison:CYAN});await btn.click({timeout:5000});await page.waitForTimeout(150);await page.clock.runFor(100);expect(await page.evaluate(()=>document.fullscreenElement===null)).toBe(true);await capture(page,'fullscreen-exit')}
   else console.log('D50_FULLSCREEN requested but browser did not enter');
  }catch(e){console.log('D50_FULLSCREEN browser refused '+String(e).slice(0,200));if(await page.evaluate(()=>!!document.fullscreenElement))await page.evaluate(()=>document.exitFullscreen())}
 }else console.log('D50_FULLSCREEN unsupported in '+browserKind);
 if(edition!=='A03'){await page.locator('#settings44-display [data-settings44-back]').click();await page.locator('#home44Back').click();}
 await page.locator('#homePlay').click();await page.locator('#duo11>canvas').focus();
}
async function normalDeath(page,edition,round){
 let death=null;
 for(let k=0;k<8;k++){const fall=await walkToGap(page);console.log('D50_FALL '+JSON.stringify(fall));if(fall.after.hero.dead){death=fall.after;break}
 if(fall.after.hero.x>675){await page.keyboard.down('q');try{for(let i=0;i<45;i++){await page.clock.runFor(20);const s=await read(page);if(s.hero.x<=640||s.hero.dead)break}}finally{await page.keyboard.up('q')}await page.clock.runFor(550);const s=await read(page);if(s.hero.dead){death=s;break}}
 }
 expect(death,'normal keyboard pit fall reached death '+round).toBeTruthy();
 const deadFrame=await capture(page,'death-'+round,{poison:CYAN});expect(deadFrame.state.hero.hp).toBe(0);expect(deadFrame.texts.some(x=>x.includes('LE HÉROS EST ÉLIMINÉ'))).toBe(true);
 await page.screenshot({path:test.info().outputPath('death-'+round+'.png')});
 for(let i=0;i<30;i++){const state=await read(page);if(!state.hero.dead)break;await page.clock.runFor(Math.max(17,Math.min(600,(state.hero.dead-1)*1000/60)))}
 const restored=await capture(page,'respawn-'+round);expect(restored.state.hero.hp).toBe(100);expect(restored.state.hero.dead).toBe(0);expect(restored.texts.some(x=>x.includes('LE HÉROS EST ÉLIMINÉ'))).toBe(false);
 console.log('D50_RESPAWN '+JSON.stringify(restored.state));
 await page.screenshot({path:test.info().outputPath('respawn-'+round+'.png')});
 const stale=restored.state.visible==='true'&&/éliminé|reprise dans 3 secondes|retour dans 3 secondes|courage, on recommence/i.test(restored.state.message);
 if(edition==='A03')expect(stale,'baseline stale DOM death context reproduced').toBe(true);
 else expect.soft(stale,'death notice still visible while alive').toBe(false);
 return restored;
}

for(const edition of ['A03','combined'])test('D50 actual input fall, death/respawn, Canvas and stale death text '+edition+' '+browserKind,async()=>{
 test.setTimeout(180000);const p=await setup(edition);const page=p.page;
 try{
 const before=await save(page),initial=await capture(page,'initial');
 await page.keyboard.down('d');await page.clock.runFor(400);await page.keyboard.up('d');const moved=await capture(page,'real-walk',{poison:CYAN});expect(moved.state.hero.x).toBeGreaterThan(initial.state.hero.x);expect(moved.hash).not.toBe(initial.hash);
 await page.keyboard.press('w');await page.clock.runFor(180);await capture(page,'real-jump',{poison:PINK});await page.clock.runFor(400);
 await page.locator('#gameMenu').click();const paused=await capture(page,'home-menu');await page.clock.runFor(600);expect((await read(page)).tick).toBe(paused.state.tick);await page.locator('#homePlay').click();
 await page.locator('#noki').click();const study=await capture(page,'academy-menu');await page.clock.runFor(600);expect((await read(page)).tick).toBe(study.state.tick);await page.locator('#schoolClose').click();
 await page.setViewportSize({width:1920,height:1080});await page.clock.runFor(300);await capture(page,'resize-large',{poison:CYAN});await page.setViewportSize({width:1365,height:632});await page.clock.runFor(200);await capture(page,'resize-back');
 // Browser tab switch measured distinctly; headless engines may keep visibility visible.
 const sibling=await p.ctx.newPage();await sibling.goto('about:blank');await sibling.bringToFront();const visibility=await page.evaluate(()=>document.visibilityState);await page.bringToFront();await sibling.close();await page.clock.runFor(100);console.log('D50_TAB '+visibility+' -> '+await page.evaluate(()=>document.visibilityState));
 await capture(page,'tab-return',{poison:CYAN});
 // Actual ordinary movement and camera warm-up before the first death. Reload
 // like the user's report, using only the already saved fictive profile.
 await page.keyboard.down('d');try{for(let i=0;i<80;i++){await page.clock.runFor(30);if((await read(page)).hero.x>=485)break}}finally{await page.keyboard.up('d')}
 await page.clock.runFor(180);const warm=await capture(page,'warm-normal-camera-before-death',{poison:PINK});expect(warm.state.hero.dead).toBe(0);expect(warm.state.hero.x).toBeGreaterThan(400);expect(warm.state.cam).toBeGreaterThan(20);
 const preReload=await save(page);await page.reload();await page.clock.runFor(250);const reloaded=await capture(page,'actual-browser-reload-before-death',{poison:CYAN});expect(reloaded.state.hero.dead).toBe(0);expect(reloaded.state.n).toBe(warm.state.n);const reread=await save(page);for(const field of ['money','owned','history','jan15State','credited'])expect(reread[field]).toEqual(preReload[field]);expect(Math.abs(reloaded.state.hero.x-preReload.world.hero.x)).toBeLessThan(30);
 await capture(page,'simulated missing cached layer',{poison:CYAN,drop:true,baselineDrop:edition==='A03'});
 await fullscreenCycle(page,edition);
 const restored=await normalDeath(page,edition,1);await page.clock.runFor(100);await normalDeath(page,edition,2);
 const after=await save(page);expect(after.owned).toEqual(before.owned);expect(after.history).toEqual(before.history);expect(after.jan15State).toEqual(before.jan15State);
 expect(after.world?.hero.hp).toBe(100);await clean(p);
 }finally{await p.ctx.close()}
});
test('D50 extended actual RAF, map transitions desert and dark '+browserKind,async()=>{
 test.setTimeout(180000);
 const seeded={...fixture,owned:['jump','dash','lamp','shield','magic'],rewards:[...Array.from({length:8},(_,i)=>'cleared:'+i),...Array.from({length:9},(_,i)=>'visited:'+i)]};
 const p=await setup('combined',seeded),page=p.page;
 try{
 const before=await save(page);
 for(const [level,name] of [[1,'Désert des temples'],[8,'Labyrinthe des ombres'],[0,'Forêt des ruines']]){
 await page.locator('#worldMap').click();await page.locator('#collectionContent button').filter({hasText:new RegExp('^'+name+'$')}).click();
 await page.clock.runFor(100);expect((await read(page)).n).toBe(level);
 await capture(page,'level-'+level+'-transition',{poison:CYAN});
 if(level===0)break;
 for(let i=0;i<(browserKind==='webkit'?3:6);i++){await page.keyboard.down('d');await page.clock.runFor(700);await page.keyboard.press('w');await page.keyboard.press('f');await page.clock.runFor(500);await page.keyboard.up('d');await capture(page,'level-'+level+'-combat-'+i,{poison:i%2?PINK:CYAN})}
 await page.clock.runFor(browserKind==='webkit'?4500:8000);await capture(page,'level-'+level+'-long');
 }
 const after=await save(page);expect(after.owned).toEqual(before.owned);expect(after.history).toEqual(before.history);expect(after.jan15State).toEqual(before.jan15State);await clean(p);
 }finally{await p.ctx.close()}
});

test('D50 actual Chrome 125s wall-clock software-render soak',async()=>{
 test.skip(browserKind!=='chrome','Only stable Chrome for priority real elapsed test');test.setTimeout(240000);
 const seeded={...fixture,owned:['jump','dash','lamp','shield','magic'],rewards:[...Array.from({length:8},(_,i)=>'cleared:'+i),...Array.from({length:9},(_,i)=>'visited:'+i)]};
 const p=await setup('combined',seeded,true),page=p.page;
 async function actualSample(label,color=PINK){
  await page.evaluate(color=>{window.__d50Metrics=[];window.__d50Capture=true;window.__d50Poison=color},color);
  await page.waitForTimeout(120);
  const m=await page.evaluate(()=>window.__d50Metrics.at(-1));expect(m,label).toBeTruthy();console.log('D50_REAL_FRAME '+JSON.stringify({label,elapsed:Date.now()-start,frameTotal:await page.evaluate(()=>window.__d50FrameTotal),...m}));
  expect.soft(m.sentinel,label).toBe(0);expect.soft(m.notOpaque,label).toBe(0);expect.soft(m.after.transform).toEqual([1,0,0,1,0,0]);expect.soft(m.after.depth).toBe(0);expect.soft(m.after.alpha).toBe(1);return m
 }
 const start=Date.now();let throughReload=0,reloaded=false,iterations=0,transitions=0;
 try{
 const before=await save(page);await actualSample('initial');
 while(Date.now()-start<125000){
  iterations++;await page.locator('#duo11>canvas').focus();
  await page.keyboard.down(iterations%3===0?'q':'d');
  try{await page.waitForTimeout(700);await page.keyboard.press('w');await page.keyboard.press('f');await page.waitForTimeout(900);if(iterations%2===0)await page.keyboard.press('g');await page.waitForTimeout(400)}
  finally{await page.keyboard.up(iterations%3===0?'q':'d')}
  if(iterations%4===0){
   const state=await read(page);if(!state.hero.dead){await page.locator('#noki').click();if(await page.locator('#schoolPanel').isVisible()){await page.waitForTimeout(1200);await actualSample('academy-'+iterations,CYAN);await page.locator('#schoolClose').click()}}
   await page.locator('#gameMenu').click();await page.waitForTimeout(500);await page.locator('#homePlay').click();
  }
  if(iterations%6===0){
   const state=await read(page),regions=[[0,'Forêt des ruines'],[1,'Désert des temples'],[8,'Labyrinthe des ombres']],next=regions[(regions.findIndex(x=>x[0]===state.n)+1)%regions.length];
   await page.locator('#worldMap').click();await page.locator('#collectionContent button').filter({hasText:new RegExp('^'+next[1]+'$')}).click();await page.waitForTimeout(250);expect((await read(page)).n).toBe(next[0]);transitions++;
   await page.setViewportSize(iterations%12===0?{width:1365,height:632}:{width:1920,height:1080});
  }
  if(!reloaded&&Date.now()-start>=60000){
   const old=await save(page);throughReload=await page.evaluate(()=>window.__d50FrameTotal);
   await page.reload();await page.waitForTimeout(400);const restored=await save(page);for(const field of ['owned','history','jan15State','money'])expect(restored[field]).toEqual(old[field]);reloaded=true
  }
  if(iterations%3===0)await actualSample('step-'+iterations,iterations%2?PINK:CYAN);
 }
 const after=await save(page);await actualSample('final',CYAN);expect(after.owned).toEqual(before.owned);expect(after.history).toEqual(before.history);expect(after.jan15State).toEqual(before.jan15State);
 const elapsed=Date.now()-start,frames=throughReload+await page.evaluate(()=>window.__d50FrameTotal);console.log('D50_REAL_SOAK '+JSON.stringify({elapsedMs:elapsed,iterations,transitions,reloaded,frames}));expect(elapsed).toBeGreaterThanOrEqual(125000);expect(reloaded).toBe(true);expect(transitions).toBeGreaterThan(0);await clean(p);
 }finally{await p.ctx.close()}
});

test('D50 WebKit real-time repeated natural respawn',async()=>{
 test.skip(browserKind!=='webkit','Focused real-time WebKit rerun');test.setTimeout(180000);
 const p=await setup('combined',fixture,true),page=p.page;
 async function actualSample(label){
  await page.evaluate(color=>{window.__d50Metrics=[];window.__d50Capture=true;window.__d50Poison=color},PINK);
  await page.waitForTimeout(140);const m=await page.evaluate(()=>window.__d50Metrics.at(-1));expect(m,label).toBeTruthy();console.log('D50_WEBKIT_REAL '+JSON.stringify({label,...m}));
  expect(m.sentinel).toBe(0);expect(m.notOpaque).toBe(0);expect(m.after.depth).toBe(0);return m
 }
 try{
 const before=await save(page);
 for(let round=1;round<=2;round++){
  let reached=false;
  for(let fall=0;fall<8;fall++){
   if((await read(page)).hero.dead){reached=true;break}
   await page.locator('#duo11>canvas').focus();await page.keyboard.down('d');
   try{for(let i=0;i<80;i++){await page.waitForTimeout(70);const s=await read(page);if(s.hero.x>=630||s.hero.dead||s.hero.y>470)break}}finally{await page.keyboard.up('d')}
   await page.waitForTimeout(700);const s=await read(page);console.log('D50_WEBKIT_FALL '+JSON.stringify({round,fall,state:s}));if(s.hero.dead){reached=true;break}
  }
  expect(reached,'normal falls reached death round '+round).toBe(true);
  const dead=await actualSample('death-'+round);expect(dead.state.hero.hp).toBe(0);expect(dead.texts.some(x=>x.includes('LE HÉROS EST ÉLIMINÉ'))).toBe(true);
  await page.waitForFunction(()=>window.__d50Read().hero.dead===0,{},{timeout:10000});
  const alive=await actualSample('respawn-'+round);expect(alive.state.hero.hp).toBe(100);expect(alive.state.hero.dead).toBe(0);expect(alive.texts.some(x=>x.includes('LE HÉROS EST ÉLIMINÉ'))).toBe(false);expect(alive.state.visible==='true'&&/éliminé|reprise dans 3 secondes|retour dans 3 secondes|courage, on recommence/i.test(alive.state.message)).toBe(false);
 }
 const after=await save(page);expect(after.owned).toEqual(before.owned);expect(after.history).toEqual(before.history);expect(after.jan15State).toEqual(before.jan15State);await clean(p);
 }finally{await p.ctx.close()}
});
