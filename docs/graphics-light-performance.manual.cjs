// Exécuter SANS autres navigateurs Noki actifs, depuis la racine du dépôt.
// Démarrer python3 -m http.server 8095 --bind 127.0.0.1
// ACADEMY_URL=http://127.0.0.1:8095 node docs/graphics-light-performance.manual.cjs
// A/B/B/A sur même source; seul le choix local (Standard/Légers) diffère.
// Horloge réelle, Chromium, aucune donnée réelle. Le chronomètre mesure le
// callback application et le dessin Canvas demandé, pas GPU/compositeur/écran.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const base=process.env.ACADEMY_URL||'http://127.0.0.1:8095';
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const start='function frame(t){pollPads();';
const end='draw();drawPortraitDetail();if(root.isConnected)requestAnimationFrame(frame)';
if(!source.includes(start)||!source.includes(end))throw Error('instrumentation anchors');
const instrumented=source.replace(start,'function frame(t){const probeStart=performance.now();pollPads();').replace(end,'const drawStart=performance.now();draw();drawPortraitDetail();window.__graphicsProbe?.sample(t,performance.now()-probeStart,performance.now()-drawStart);if(root.isConnected)requestAnimationFrame(frame)');
const q=(xs,f)=>{if(!xs.length)return null;xs=[...xs].sort((a,b)=>a-b);return Math.round(xs[Math.min(xs.length-1,Math.floor(xs.length*f))]*10)/10};
(async()=>{
 const browser=await chromium.launch();
 try{for(const [label,mode] of [['A1','standard'],['B1','light'],['B2','light'],['A2','standard']]){
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'no-preference'});
  try{
   const p=await context.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(mode=>{
    localStorage.setItem('academy-graphics-v1',mode);
    let active=false,frames=[],last=null;
    window.__graphicsProbe={
     reset(){active=true;frames=[];last=null},
     sample(t,cpu,draw){if(!active)return;if(last!==null)frames.push({gap:t-last,cpu,draw});last=t},
     read(){return frames}
    };
   },mode);
   await p.route('**/*',r=>r.request().url()===base+'/?autoplay=1'?r.fulfill({contentType:'text/html; charset=utf-8',body:instrumented}):r.request().url().startsWith(base+'/')?r.continue():r.abort());
   await p.goto(base+'/?autoplay=1');
   await p.locator('#saveStatus').filter({hasText:'Sauvegardé'}).waitFor();
   await p.waitForTimeout(500);
   if(await p.locator('#duo11').getAttribute('data-graphics')!==mode)throw Error('préférence inattendue');
   await p.evaluate(()=>window.__graphicsProbe.reset());
   await p.waitForTimeout(3500);
   const frames=await p.evaluate(()=>window.__graphicsProbe.read()),gaps=frames.map(x=>x.gap).filter(x=>x>0),cpu=frames.map(x=>x.cpu),draw=frames.map(x=>x.draw);
   const stage=await p.locator('#duo11>canvas').evaluate(c=>[c.width,c.height]);
   console.log(JSON.stringify({label,mode,frames:gaps.length,fps:Math.round(1000*gaps.length/gaps.reduce((s,x)=>s+x,0)*10)/10,gap95:q(gaps,.95),cpu50:q(cpu,.5),cpu95:q(cpu,.95),draw50:q(draw,.5),draw95:q(draw,.95),stage,errors}));
  }finally{await context.close()}
 }}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
