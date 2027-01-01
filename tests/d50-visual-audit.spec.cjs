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
 window.__d50Metrics=[];window.__d50Capture=false;window.__d50Poison=false;
 const qDepth=new WeakMap(),qUnder=new WeakMap(),qTexts=new WeakMap(),C=CanvasRenderingContext2D.prototype,qSave=C.save,qRestore=C.restore,qFillText=C.fillText;
 C.save=function(){qDepth.set(this,(qDepth.get(this)||0)+1);return qSave.apply(this,arguments)};
 C.restore=function(){const d=qDepth.get(this)||0;if(!d)qUnder.set(this,(qUnder.get(this)||0)+1);else qDepth.set(this,d-1);return qRestore.apply(this,arguments)};
 C.fillText=function(text){if(qTexts.has(this))qTexts.get(this).push(String(text));return qFillText.apply(this,arguments)};
 const nativeRAF=window.requestAnimationFrame.bind(window);
 window.requestAnimationFrame=function(cb){return nativeRAF(t=>{
 if(cb.name!=='frame')return cb(t);
 const canvas=document.querySelector('#duo11>canvas');if(!canvas)return cb(t);const g=canvas.getContext('2d');
 const sampled=window.__d50Capture,poison=window.__d50Poison;
 if(sampled)window.__d50Capture=false;if(poison)window.__d50Poison=false;
 const context=()=>{const x=g.getTransform();return {transform:[x.a,x.b,x.c,x.d,x.e,x.f],alpha:g.globalAlpha,composite:g.globalCompositeOperation,depth:qDepth.get(g)||0,underflow:qUnder.get(g)||0,filter:g.filter||'none'}};
 let prior;if(sampled||poison){prior=context();qTexts.set(g,[])}
 if(poison){const image=g.createImageData(canvas.width,canvas.height),a=image.data;for(let i=0;i<a.length;i+=4){a[i]=253;a[i+1]=7;a[i+2]=251;a[i+3]=255}g.putImageData(image,0,0)}
 const result=cb(t);
 if(sampled||poison){
 const a=g.getImageData(0,0,canvas.width,canvas.height).data;
 let sentinel=0,notOpaque=0,hash=2166136261;
 for(let i=0;i<a.length;i+=4){if(a[i]===253&&a[i+1]===7&&a[i+2]===251&&a[i+3]===255)sentinel++;if(a[i+3]!==255)notOpaque++;hash=Math.imul(hash^(a[i]|a[i+1]<<8|a[i+2]<<16|a[i+3]<<24),16777619)>>>0}
 window.__d50Metrics.push({prior,after:context(),sentinel,notOpaque,hash,texts:qTexts.get(g),state:window.__d50Read?.(),width:canvas.width,height:canvas.height});qTexts.delete(g);
 }return result;
 })};
 </script>`;
 html=html.replace('<head>','<head>'+probe);
 const anchor='requestAnimationFrame(frame);\\n})();'.replace('\\n','\n');
 if(html.split(anchor).length!==2)throw Error('D50 read-only anchor');
 return html.replace(anchor,"window.__d50Read=()=>({hero:{x:P[0].x,y:P[0].y,hp:P[0].hp,dead:P[0].dead,ground:P[0].ground,vx:P[0].vx,vy:P[0].vy,checkpoint:P[0].checkpoint},n,tick,cam,camY,mode,homeOpen,schoolOpen,profileOpen,runeOpen,context:{...contextMessage},message:$('#message').textContent,visible:$('#message').dataset.contextVisible,hud:$('#h0').textContent});\n"+anchor);
}
async function setup(edition,save=fixture){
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
 for(const k of sentinelKeys)localStorage.setItem(k,'FAUX D50');localStorage.setItem(key,JSON.stringify(save))
 },{key,save,sentinelKeys,edition});
 const time=new Date('2027-01-03T12:00:00Z');await page.clock.install({time});await page.clock.pauseAt(new Date(+time+1000));await page.goto(url);await page.clock.runFor(250);
 await page.locator('#duo11>canvas').focus();
 const gpu=await page.evaluate(()=>{const c=document.createElement('canvas'),g=c.getContext('webgl');if(!g)return {ua:navigator.userAgent,webgl:null};const e=g.getExtension('WEBGL_debug_renderer_info');return {ua:navigator.userAgent,renderer:e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER),vendor:e?g.getParameter(e.UNMASKED_VENDOR_WEBGL):g.getParameter(g.VENDOR)}});
 console.log('D50_RENDERER '+JSON.stringify(gpu));
 return {ctx,page,errors,network}
}
const read=page=>page.evaluate(()=>window.__d50Read());
const save=page=>page.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(k))},key);
async function capture(page,label,poison=true){
 await page.evaluate(poison=>{window.__d50Metrics=[];window.__d50Capture=true;window.__d50Poison=poison},poison);await page.clock.runFor(40);
 const m=await page.evaluate(()=>window.__d50Metrics.at(-1));expect(m,label).toBeTruthy();console.log('D50_FRAME '+JSON.stringify({label,...m}));
 expect.soft(m.sentinel,label+' previous-frame sentinel pixels').toBe(0);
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
for(const edition of ['A03','combined'])test('D50 actual input fall, death/respawn, Canvas and stale death text '+edition+' '+browserKind,async()=>{
 test.setTimeout(180000);const p=await setup(edition);const page=p.page;
 try{
 const before=await save(page),initial=await capture(page,'initial');
 await page.keyboard.down('d');await page.clock.runFor(400);await page.keyboard.up('d');const moved=await capture(page,'real-walk');expect(moved.state.hero.x).toBeGreaterThan(initial.state.hero.x);expect(moved.hash).not.toBe(initial.hash);
 await page.keyboard.press('w');await page.clock.runFor(180);await capture(page,'real-jump');await page.clock.runFor(400);
 await page.locator('#gameMenu').click();const paused=await capture(page,'home-menu');await page.clock.runFor(600);expect((await read(page)).tick).toBe(paused.state.tick);await page.locator('#homePlay').click();
 await page.locator('#noki').click();const study=await capture(page,'academy-menu');await page.clock.runFor(600);expect((await read(page)).tick).toBe(study.state.tick);await page.locator('#schoolClose').click();
 await page.setViewportSize({width:1920,height:1080});await page.clock.runFor(300);await capture(page,'resize-large');await page.setViewportSize({width:1365,height:632});await page.clock.runFor(200);await capture(page,'resize-back');
 // Browser tab switch measured distinctly; headless engines may keep visibility visible.
 const sibling=await p.ctx.newPage();await sibling.goto('about:blank');await sibling.bringToFront();const visibility=await page.evaluate(()=>document.visibilityState);await page.bringToFront();await sibling.close();await page.clock.runFor(100);console.log('D50_TAB '+visibility+' -> '+await page.evaluate(()=>document.visibilityState));
 await capture(page,'tab-return');
 let death=null;
 for(let k=0;k<8;k++){const fall=await walkToGap(page);console.log('D50_FALL '+JSON.stringify(fall));if(fall.after.hero.dead){death=fall.after;break}
 if(fall.after.hero.x>675){await page.keyboard.down('q');try{for(let i=0;i<45;i++){await page.clock.runFor(20);const s=await read(page);if(s.hero.x<=640||s.hero.dead)break}}finally{await page.keyboard.up('q')}await page.clock.runFor(550);const s=await read(page);if(s.hero.dead){death=s;break}}
 }
 expect(death,'normal keyboard pit fall reached death').toBeTruthy();
 const deadFrame=await capture(page,'death');expect(deadFrame.state.hero.hp).toBe(0);expect(deadFrame.texts.some(x=>x.includes('LE HÉROS EST ÉLIMINÉ'))).toBe(true);
 await page.screenshot({path:test.info().outputPath('death.png')});
 for(let i=0;i<190&&!((await read(page)).hero.dead===0);i++)await page.clock.runFor(17);
 const restored=await capture(page,'respawn');expect(restored.state.hero.hp).toBe(100);expect(restored.state.hero.dead).toBe(0);expect(restored.texts.some(x=>x.includes('LE HÉROS EST ÉLIMINÉ'))).toBe(false);
 console.log('D50_RESPAWN '+JSON.stringify(restored.state));
 await page.screenshot({path:test.info().outputPath('respawn.png')});
 // Check the DOM death message separately from the Canvas overlay. A stale
 // text node may exist as historical status, but must not be visible as current.
 expect.soft(restored.state.visible==='true'&&/éliminé|reprise dans 3 secondes|retour dans 3 secondes/i.test(restored.state.message),'death notice still visible while alive').toBe(false);
 const after=await save(page);expect(after.owned).toEqual(before.owned);expect(after.history).toEqual(before.history);expect(after.jan15State).toEqual(before.jan15State);
 expect(after.world?.hero.hp).toBe(100);await clean(p);
 }finally{await p.ctx.close()}
});
test('D50 extended actual RAF, dark and desert saved-region entry '+browserKind,async()=>{
 test.setTimeout(120000);
 for(const level of [1,8]){
 const seeded={...fixture,level,owned:['jump','dash','lamp','shield'],rewards:Array.from({length:level},(_,i)=>'cleared:'+i)};
 const p=await setup('combined',seeded),page=p.page;
 try{const before=await save(page);
 expect((await read(page)).n).toBe(level);
 await capture(page,'level-'+level+'-initial');
 for(let i=0;i<3;i++){await page.keyboard.down('d');await page.clock.runFor(700);await page.keyboard.press('w');await page.keyboard.press('f');await page.clock.runFor(500);await page.keyboard.up('d');await capture(page,'level-'+level+'-combat-'+i)}
 await page.clock.runFor(4500);await capture(page,'level-'+level+'-long');
 const after=await save(page);expect(after.owned).toEqual(before.owned);expect(after.history).toEqual(before.history);expect(after.jan15State).toEqual(before.jan15State);await clean(p);
 }finally{await p.ctx.close()}
 }
});
