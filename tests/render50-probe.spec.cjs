const {test,expect,chromium,firefox,webkit}=require('@playwright/test');
const fs=require('node:fs'),crypto=require('node:crypto'),{renderPreview}=require('../tools/build-preview.cjs'),{patchRender50}=require('../tools/patch-render50.cjs');
const fixed=renderPreview({namespace:'conjugaison-defis-academie-03'}),original=patchRender50(fixed,true);
const gitBlob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const originalBlob='04ef2460051c2e1d53f429480384d24de4eefbd7';
const hook="window.__render50Probe=(()=>{\n const dimensions=()=>({w:c.width,h:c.height});\n const state=()=>({cam,camY,split,views:[...views],noki:{...noki},contextMessage:{...contextMessage},contextSeen:new Set(contextSeen),edge:root.dataset.contextEdge});\n function restore(s){cam=s.cam;camY=s.camY;split=s.split;views=[...s.views];noki={...s.noki};contextMessage={...s.contextMessage};contextSeen=new Set(s.contextSeen);if(s.edge===undefined)delete root.dataset.contextEdge;else root.dataset.contextEdge=s.edge}\n function scene(q={}){\n  load(q.level??0);const p=P[0];p.x=q.x??25;p.y=q.y??388;p.vx=0;p.vy=0;p.dead=q.dead??0;p.hp=p.dead?0:100;p.safe=0;p.ground=true;\n  cam=q.cam??Math.max(0,p.x-387);camY=q.camY??0;split=0;views=[cam,cam+400];\n  reduceMotion=q.motion!==true;lightEffects=q.motion!==true;\n  noki={x:p.x-30,y:p.y-60,level:n,room:n===0?forestRoom(p)?.id:null,phase:20,until:0,message:'',gems:accounts[0].money,dead:!!p.dead,ready:false};\n  contextMessage={text:'',until:0,priority:0,room:null};contextSeen=new Set();\n }\n function drawMaybeDrop(drop){\n  let skipped=0;const original=g.drawImage,own=Object.hasOwn(g,'drawImage');\n  if(drop)g.drawImage=function(...args){\n   // Test-only: omit the cached room raster at its exact drawing call. Other\n   // terrain, actors, transparent spatial seams and UI continue rendering.\n   const image=args[0];\n   if(args.length===9&&image?.width===800&&[460,920].includes(image.height)&&args[1]===0&&args[3]===800&&args[4]===460){skipped++;return}\n   return original.apply(this,args)\n  };\n  try{draw()}finally{if(drop){if(own)g.drawImage=original;else delete g.drawImage}}\n  return skipped;\n }\n const pixels=()=>new Uint8ClampedArray(g.getImageData(0,0,c.width,c.height).data);\n function countDiff(a,b){let changed=0,large=0,minX=c.width,minY=c.height,maxX=-1,maxY=-1;for(let i=0;i<a.length;i+=4){const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]));if(d){changed++;if(d>4)large++;const p=i/4,x=p%c.width,y=Math.floor(p/c.width);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}}return {changed,large,bounds:changed?[minX,minY,maxX,maxY]:null}}\n function paint(color){g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle=color;g.fillRect(0,0,c.width,c.height);g.restore()}\n function info(){const m=g.getTransform();return {alpha:g.globalAlpha,composite:g.globalCompositeOperation,m:[m.a,m.b,m.c,m.d,m.e,m.f],size:dimensions(),reset:typeof g.reset==='function',hp:P[0].hp,dead:P[0].dead}}\n function pair(q,drop=false,dirty=false,forceFallback=false,repeatControl=false){\n  scene(q);draw();const st=state();\n  const run=color=>{\n   c.width=c.width;restore(st);paint(color);\n   if(dirty){g.translate(19,31);g.globalAlpha=.25;g.globalCompositeOperation='multiply';g.beginPath();g.rect(0,0,120,100);g.clip()}\n   const original=g.reset,own=Object.hasOwn(g,'reset');if(forceFallback){Object.defineProperty(g,'reset',{configurable:true,value:undefined})}\n   let skipped;try{skipped=drawMaybeDrop(drop)}finally{if(forceFallback){if(own)Object.defineProperty(g,'reset',{configurable:true,value:original});else delete g.reset}}\n   return {p:pixels(),skipped,info:info()}\n  };\n  const aa=run('#ff00ff'),bb=run('#00ff00');\n  let controls=null;\n  if(repeatControl){\n   const aa2=run('#ff00ff'),bb2=run('#00ff00'),delta=(x,y,i)=>Math.max(Math.abs(x[i]-y[i]),Math.abs(x[i+1]-y[i+1]),Math.abs(x[i+2]-y[i+2]),Math.abs(x[i+3]-y[i+3]));\n   let stable=0;const samples=[];\n   for(let i=0;i<aa.p.length;i+=4){\n    const c1=delta(aa.p,bb.p,i),c2=delta(aa2.p,bb2.p,i),sameA=delta(aa.p,aa2.p,i),sameB=delta(bb.p,bb2.p,i);\n    if(c1>4&&c2>4&&sameA<=4&&sameB<=4)stable++;\n    if(samples.length<4&&(c1>4||c2>4||sameA>4||sameB>4))samples.push({x:(i/4)%c.width,y:Math.floor(i/4/c.width),A1:Array.from(aa.p.slice(i,i+4)),A2:Array.from(aa2.p.slice(i,i+4)),B1:Array.from(bb.p.slice(i,i+4)),B2:Array.from(bb2.p.slice(i,i+4))})\n   }\n   controls={sameA:countDiff(aa.p,aa2.p),sameB:countDiff(bb.p,bb2.p),crossRepeat:countDiff(aa2.p,bb2.p),stable,samples};\n  }\n  restore(st);\n  return {...countDiff(aa.p,bb.p),controls,skipped:aa.skipped+bb.skipped,info:bb.info};\n }\n function ghost(aliveFirst=false){\n  scene({x:850,y:388,cam:400,dead:aliveFirst?0:90});c.width=c.width;draw();\n  const firstInfo=info(),deadImage=c.toDataURL('image/png'),dead=pixels();\n  scene({x:1150,y:388,cam:650,dead:0});const st=state();\n  const skipped=drawMaybeDrop(true),stale=pixels(),staleImage=c.toDataURL('image/png'),aliveInfo=info();\n  c.width=c.width;restore(st);drawMaybeDrop(true);const fresh=pixels(),freshImage=c.toDataURL('image/png');\n  return {...countDiff(stale,fresh),deadVsAlive:countDiff(dead,stale),skipped,firstInfo,aliveInfo,deadImage,staleImage,freshImage}\n }\n function speed(){scene({x:800,y:388,cam:400,motion:true});for(let i=0;i<20;i++)draw();const start=performance.now();for(let i=0;i<120;i++)draw();return {draws:120,ms:performance.now()-start,info:info()}}\n function normal(q){scene(q);c.width=c.width;draw();draw();return {image:c.toDataURL('image/png'),info:info()}}\n async function compareImages(first,second){\n  const raster=document.createElement('canvas');raster.width=c.width;raster.height=c.height;const r=raster.getContext('2d');\n  async function decode(src){const img=new Image();img.src=src;await img.decode();r.clearRect(0,0,raster.width,raster.height);r.drawImage(img,0,0);return new Uint8ClampedArray(r.getImageData(0,0,raster.width,raster.height).data)}\n  const a=await decode(first),b=await decode(second);return countDiff(a,b)\n }\n return Object.freeze({pair,ghost,speed,normal,compareImages})\n})();";
function diagnosticHTML(html){
 const anchor='requestAnimationFrame(frame);\n})();';if(html.split(anchor).length!==2)throw Error('Ancre RAF du pilote absente');
 // No automatic RAF in this deterministic instrumented fixture; actual gameplay
 // RAF is covered by the separate D50 journey suite. Only fictive scenes.
 return html.replace(anchor,hook+'\n})();');
}
const engines=[['Chromium',chromium,{}],['Chromium sans GPU',chromium,{args:['--disable-gpu']}],['Firefox',firefox,{}]];
if(process.env.D50_CHROME==='1')engines.push(['Google Chrome',chromium,{channel:'chrome'}]);
if(process.env.D50_WEBKIT==='1')engines.push(['WebKit',webkit,{}]);
const scenes=[
 {x:38,y:388,cam:0},{x:720,y:388,cam:273.73},{x:2400,y:70,cam:2037.4,camY:-110},
 {x:4790,y:388,cam:4340},{x:6120,y:100,cam:5940,camY:-150},{x:7900,y:720,cam:7540,camY:280},
 {x:9500,y:388,cam:9140},{level:1,x:1100,y:388,cam:760.3},{x:1150,y:388,cam:650,motion:true}
];
const URL='http://127.0.0.1:8080/render50-probe.html?autoplay=1';
async function open(browser,html){
 const ctx=await browser.newContext({viewport:{width:1365,height:632},reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url()===URL?r.fulfill({contentType:'text/html; charset=utf-8',body:diagnosticHTML(html)}):r.abort());
 await page.goto(URL);await page.waitForFunction(()=>!!window.__render50Probe);
 return {ctx,page,errors}
}
function savePNG(file,url){fs.writeFileSync(file,Buffer.from(url.split(',')[1],'base64'))}
function clean(info){expect(info.m).toEqual([1,0,0,1,0,0]);expect(info.alpha).toBe(1);expect(info.composite).toBe('source-over');expect(info.size).toEqual({w:800,h:460})}
for(const [label,engine,options] of engines)test('D50 framebuffer '+label,async({},testInfo)=>{
 test.setTimeout(120000);expect(gitBlob(original)).not.toBe(gitBlob(fixed)); // exact A03 baseline proof lives in dedicated D50 renderer CI; here both variants use the integrated source
 const browser=await engine.launch({headless:true,...options});const old=await open(browser,original),now=await open(browser,fixed);
 try{
  const renderer=await now.page.evaluate(()=>{const gl=document.createElement('canvas').getContext('webgl'),ext=gl?.getExtension('WEBGL_debug_renderer_info');return {ua:navigator.userAgent,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'inconnu'}});
  console.log('D50 '+label+' '+browser.version()+' '+JSON.stringify(renderer));
  let oldNormal=0,newNormal=0;
  for(const s of scenes){
   const a=await old.page.evaluate(q=>window.__render50Probe.pair(q),s),b=await now.page.evaluate(q=>window.__render50Probe.pair(q),s);
   oldNormal+=a.large;newNormal+=b.large;
   if(a.large)console.log('D50 dépendance normale ancienne, scène '+JSON.stringify(s)+': '+JSON.stringify({pixels:a.large,bounds:a.bounds}));
   if(b.large){
    // A real backend can vary an antialiased edge by a pixel even with an
    // identical preceding color. Re-run A/B/A/B on identical state; a
    // persistent cross-color difference with stable same-color controls is
    // still a failure. Never accept a residual region or a stable ghost.
    const check=await now.page.evaluate(q=>window.__render50Probe.pair(q,false,false,false,true),s);
    console.log('D50 contrôle même couleur A/A et B/B '+JSON.stringify({scene:s,initial:b.large,repeat:check}));
    const max=Math.max(b.large,check.large,check.controls.crossRepeat.large,check.controls.sameA.large,check.controls.sameB.large);
    expect(max).toBeLessThanOrEqual(4);expect(check.controls.stable).toBe(0);
   }else expect(b.large).toBe(0);
   clean(b.info);
  }
  console.log('D50 normal pixels dépendants >4: original='+oldNormal+' corrigé='+newNormal+' sur '+scenes.length+' scènes (aucun calque omis)');
  for(const [i,s] of scenes.slice(0,3).entries()){
   const a=await old.page.evaluate(q=>window.__render50Probe.normal(q),s),b=await now.page.evaluate(q=>window.__render50Probe.normal(q),s);
   const comparison=await now.page.evaluate(({a,b})=>window.__render50Probe.compareImages(a,b),{a:a.image,b:b.image});
   console.log('D50 rendu NORMAL avant/après, scène '+i+': '+JSON.stringify(comparison));
   expect(comparison.large).toBeLessThan(800*460*.01);
   if(i===1){savePNG(testInfo.outputPath('05-normal-avant.png'),a.image);savePNG(testInfo.outputPath('06-normal-apres.png'),b.image)}
  }

  const scenario={x:1150,y:388,cam:650};
  const oldDrop=await old.page.evaluate(s=>window.__render50Probe.pair(s,true,false),scenario),newDrop=await now.page.evaluate(s=>window.__render50Probe.pair(s,true,false),scenario);
  expect(oldDrop.skipped).toBeGreaterThan(0);expect(newDrop.skipped).toBeGreaterThan(0);expect(oldDrop.large).toBeGreaterThan(100000);expect(newDrop.large).toBe(0);clean(newDrop.info);
  console.log('D50 omission SYNTHÉTIQUE du raster: ancien '+oldDrop.large+' pixels dépendants, nouveau '+newDrop.large+'; pas une reproduction du déclencheur GPU physique');
  const oldDirty=await old.page.evaluate(s=>window.__render50Probe.pair(s,false,true),scenario),newDirty=await now.page.evaluate(s=>window.__render50Probe.pair(s,false,true),scenario);
  expect(oldDirty.large).toBeGreaterThan(100000);expect(newDirty.large).toBe(0);clean(newDirty.info);
  const fallback=await now.page.evaluate(s=>window.__render50Probe.pair(s,true,true,true),scenario);expect(fallback.large).toBe(0);clean(fallback.info);
  console.log('D50 état graphique sale SYNTHÉTIQUE: ancien '+oldDirty.large+' pixels, nouveau '+newDirty.large+'; repli sans reset '+fallback.large);
  const ghostOld=await old.page.evaluate(()=>window.__render50Probe.ghost()),ghostNew=await now.page.evaluate(()=>window.__render50Probe.ghost());
  expect(ghostOld.aliveInfo.hp).toBe(100);expect(ghostOld.aliveInfo.dead).toBe(0);expect(ghostNew.aliveInfo.hp).toBe(100);expect(ghostNew.aliveInfo.dead).toBe(0);
  expect(ghostOld.large).toBeGreaterThan(100000);expect(ghostNew.large).toBe(0);expect(ghostNew.deadVsAlive.large).toBeGreaterThan(10000);clean(ghostNew.aliveInfo);
  savePNG(testInfo.outputPath('01-mort-ancien.png'),ghostOld.deadImage);savePNG(testInfo.outputPath('02-vivant-fantomes-simules.png'),ghostOld.staleImage);savePNG(testInfo.outputPath('03-vivant-corrige.png'),ghostNew.staleImage);savePNG(testInfo.outputPath('04-vivant-corrige-reference.png'),ghostNew.freshImage);
  console.log('D50 mort puis vivant, couche omise SYNTHÉTIQUEMENT: ancien '+ghostOld.large+' pixels résiduels vs référence, nouveau '+ghostNew.large);
  const movingOld=await old.page.evaluate(()=>window.__render50Probe.ghost(true)),movingNew=await now.page.evaluate(()=>window.__render50Probe.ghost(true));
  for(const g of [movingOld,movingNew]){expect(g.firstInfo.hp).toBe(100);expect(g.firstInfo.dead).toBe(0);expect(g.aliveInfo.hp).toBe(100);expect(g.aliveInfo.dead).toBe(0);expect(g.skipped).toBeGreaterThan(0)}
  expect(movingOld.large).toBeGreaterThan(100000);expect(movingNew.large).toBe(0);clean(movingNew.aliveInfo);
  savePNG(testInfo.outputPath('07-vivant-vers-vivant-fantomes-simules.png'),movingOld.staleImage);savePNG(testInfo.outputPath('08-vivant-vers-vivant-corrige.png'),movingNew.staleImage);
  console.log('D50 vivant→vivant, déplacement et couche omise SYNTHÉTIQUEMENT (aucune mort): ancien '+movingOld.large+' pixels résiduels, nouveau '+movingNew.large);

  const speedOld=await old.page.evaluate(()=>window.__render50Probe.speed()),speedNew=await now.page.evaluate(()=>window.__render50Probe.speed());
  console.log('D50 120 draw() chauds (CPU JS approximatif, pas FPS ni latence matérielle): '+JSON.stringify({ancien:speedOld.ms,corrige:speedNew.ms,reset:speedNew.info.reset}));
  expect(old.errors).toEqual([]);expect(now.errors).toEqual([]);
 }finally{await old.ctx.close();await now.ctx.close();await browser.close()}
});
