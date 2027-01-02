// Mesure exploratoire de délai application (événement reçu → fin du dessin de
// l'état réactif), sans horloge simulée. Ne mesure ni le toucher physique, ni
// le compositing/écran, ni la manette réelle, et ne constitue pas un seuil CI.
// Servir le répertoire du jeu : python3 -m http.server 8096 --bind 127.0.0.1
// ACADEMY_LATENCY_BASELINE=/chemin/index-avant.html node docs/performance-scenes-27.manual.cjs
// ACADEMY_LATENCY_AFTER=/chemin/index-candidat.html facultatif ; modules identiques
// sauf serveur distinct ACADEMY_LATENCY_AFTER_URL. ACADEMY_ABBA=1 pour A/B/B/A,
// ACADEMY_LATENCY_FILTER=Téléphone, ACADEMY_TRIALS=2 facultatifs.
// Observateur ajouté au HTML en mémoire, pas d'instrumentation du jeu publié.
const {chromium}=require('playwright');
const fs=require('node:fs');
const baseline=process.env.ACADEMY_URL||'http://127.0.0.1:8096',candidate=process.env.ACADEMY_LATENCY_AFTER_URL||baseline;
if(!process.env.ACADEMY_LATENCY_BASELINE)throw Error('Indiquer ACADEMY_LATENCY_BASELINE (HTML avant correction)');
const before=fs.readFileSync(process.env.ACADEMY_LATENCY_BASELINE,'utf8'),after=fs.readFileSync(process.env.ACADEMY_LATENCY_AFTER||require('path').join(__dirname,'../index.html'),'utf8');
// Test-only observer appended inside the actual frame, after render; no new game state writes.
const frame='function frame(t){pollPads();';
const end='draw();drawPortraitDetail();if(root.isConnected)requestAnimationFrame(frame)';
const observe=`const probeDraw=performance.now();draw();drawPortraitDetail();window.__probe?.frame({x:P[0].x,y:P[0].y,vx:P[0].vx,vy:P[0].vy,face:P[0].face,slash:P[0].slash,ground:P[0].ground,tick,screenX:P[0].x-cam,level:n,shop:L.shop,boss:P[0].forestBossHP||0,dead:P[0].dead||0},t,performance.now()-probeBegin,performance.now()-probeDraw);if(root.isConnected)requestAnimationFrame(frame)`;
function source(s){if(!s.includes(frame)||!s.includes(end))throw Error('instrumentation anchors');return s.replace(frame,'function frame(t){const probeBegin=performance.now();pollPads();').replace(end,observe).replace('if(prologue.isOpen()){last=t;acc=0;','if(prologue.isOpen()){window.__probe?.paused(performance.now()-probeBegin);last=t;acc=0;').replace('if(!arenaPainting){','if(!arenaPainting){const probeArena=performance.now();').replace('arenaPainting=c;','arenaPainting=c;window.__probe?.cacheBuild("arena",performance.now()-probeArena);').replace('if(!workshopArt.has(n)){const art=','if(!workshopArt.has(n)){const probeWorkshop=performance.now();const art=').replace('workshopArt.set(n,art)}','workshopArt.set(n,art);window.__probe?.cacheBuild("atelier",performance.now()-probeWorkshop)}').replace('function restoreAcademy(){','const probeSaveOrig=saveAcademy;saveAcademy=function(...args){const began=performance.now();try{return probeSaveOrig.apply(this,args)}finally{window.__probe?.save(performance.now()-began)}};function restoreAcademy(){')}
const init=({pad})=>{
 let current=null,last=null,frames=[],pending=null,records=[],mutations={hud:0,rune:0,score:0},saves=[],idle=null,pauses=[],observers=[],cacheBuilds=[],seenRasters=new WeakSet(),raster={arena:0,atelier:0,arenaDraw:0,atelierDraw:0};
 const drawImage=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(src,...args){if(src?.width===430&&src?.height===420||src?.width===132&&src?.height===126){const key=src.width===430?'arena':'atelier';if(!seenRasters.has(src)){seenRasters.add(src);raster[key]++}raster[key+'Draw']++}return drawImage.call(this,src,...args)};
 function mark(){if(pending&&!pending.t){pending.t=performance.now();pending.base=last}}
 window.addEventListener('keydown',mark,true);window.addEventListener('pointerdown',mark,true);window.addEventListener('pointermove',e=>{if(pending?.action==='reverse'&&e.buttons)mark()},true);
 window.__probe={
  arm(action){pending={action,base:null,t:null,delays:{}}},mark,
  save(ms){if(idle)saves.push(ms)},cacheBuild(scene,ms){cacheBuilds.push({scene,ms})},paused(ms){if(idle)pauses.push(ms)},
  frame(s,t,cpu,drawCpu){if(last&&idle)frames.push({gap:t-last.t,cpu,drawCpu});last={...s,t};if(!pending||pending.t===null||!pending.base)return;
   const p=pending,b=p.base,delay=performance.now()-p.t;
   const event={
    move:s.x>b.x+.8,reverse:s.face===-1,jump:s.y<b.y-2&&s.vy<0,attack:s.slash>0,
    simultaneous:s.y<b.y-2&&s.vy<0&&s.slash>0
   }[p.action];
   if(delay<=500&&event&&p.delays.first===undefined)p.delays.first=delay;
   if(delay<=500&&p.action==='reverse'&&s.vx<-.2&&p.delays.reverse===undefined)p.delays.reverse=delay;
   if(delay>500||p.delays.first!==undefined&&(p.action!=='reverse'||p.delays.reverse!==undefined)){records.push({action:p.action,...p.delays});pending=null}
  },
  begin(){for(const o of observers)o.disconnect();observers=[];frames=[];records=[];saves=[];pauses=[];mutations={hud:0,rune:0,score:0};idle=performance.now();for(const [id,key] of [['h0','hud'],['runeInteract','rune'],['score','score']]){const e=document.getElementById(id);if(e){const observer=new MutationObserver(ms=>{mutations[key]+=ms.length});observer.observe(e,{childList:true,subtree:true,attributes:true,characterData:true});observers.push(observer)}}},
  read(){return{last,frames,records,mutations,pending,saves,pauses,raster,cacheBuilds}}
 };
 if(pad){const state={axis:0,jump:false,attack:false};window.__pad=(axis,jump=false,attack=false)=>{state.axis=axis;state.jump=jump;state.attack=attack;window.__probe.mark()};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[{index:0,id:'Simulation manette standard',mapping:'standard',connected:true,axes:[state.axis,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===0&&state.jump||i===2&&state.attack,value:i===0&&state.jump||i===2&&state.attack?1:0,touched:false}))}]}) }
};
const q=(xs,f)=>{if(!xs.length)return null;xs=[...xs].sort((a,b)=>a-b);return Math.round(xs[Math.min(xs.length-1,Math.floor(xs.length*f))]*10)/10};
(async()=>{const browser=await chromium.launch();try{
 for(const config of [{name:'PC clavier',w:1366,h:768,touch:false,throttle:1},{name:'Téléphone paysage tactile',w:844,h:390,touch:true,throttle:1},{name:'Tablette paysage tactile',w:1024,h:768,touch:true,throttle:1},{name:'Manette standard simulée',w:1366,h:768,pad:true,touch:false,throttle:1},{name:'Téléphone CPU x4 simulé',w:844,h:390,touch:true,throttle:4}]){
 if(process.env.ACADEMY_LATENCY_FILTER&&!config.name.includes(process.env.ACADEMY_LATENCY_FILTER))continue;
 for (const [label,html] of (process.env.ACADEMY_ABBA==='1'?[['avant A1',before],['après B1',after],['après B2',after],['avant A2',before]]:[['avant',before],['après',after]])){
 const base=label.startsWith('avant')?baseline:candidate;
 const context=await browser.newContext({viewport:{width:config.w,height:config.h},isMobile:config.touch,hasTouch:config.touch,deviceScaleFactor:config.touch?2:1});
 try{
 const p=await context.newPage();await p.addInitScript(init,{pad:config.pad});await p.route('**/*',r=>{if(r.request().url()===base+'/?autoplay=1')return r.fulfill({contentType:'text/html; charset=utf-8',body:source(html)});if(!r.request().url().startsWith(base+'/'))return r.abort();return r.continue()});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));const cdp=await context.newCDPSession(p);if(config.throttle!==1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:config.throttle});
 await p.goto(base+'/?autoplay=1');await p.locator('#saveStatus').filter({hasText:'Sauvegardé'}).waitFor();await p.waitForTimeout(300);await p.locator('#duo11 > canvas').first().focus();
 const arm=a=>p.evaluate(a=>window.__probe.arm(a),a),pause=ms=>p.waitForTimeout(ms),read=()=>p.evaluate(()=>window.__probe.read());
 const pad=async (x,j=false,a=false)=>p.evaluate(([x,j,a])=>window.__pad(x,j,a),[x,j,a]);
 let points=[];
 const touch=async (type,ps)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:ps});
 const boxPoint=async(sel,x=.5,y=.5,id=1)=>{const b=await p.locator(sel).boundingBox();return {x:b.x+b.width*x,y:b.y+b.height*y,id}};
 const stick=()=>boxPoint('#virtualJoystick',.85),left=()=>boxPoint('#virtualJoystick',.15),b=()=>boxPoint('.touch-action-b',.5,.5,2),y=()=>boxPoint('.touch-action-y',.5,.5,3);
 const perform=async(action)=>{
  await arm(action);
  if(config.touch){
    if(action==='move'){points=[await stick()];await touch('touchStart',points)}
    if(action==='reverse'){points=[await left()];await touch('touchMove',points)}
    if(action==='jump'){points=[await b()];await touch('touchStart',points)}
    if(action==='attack'){points=[await y()];await touch('touchStart',points)}
    if(action==='simultaneous'){points=[await b(),await y()];await touch('touchStart',points)}
  }else if(config.pad){await pad(action==='move'?1:action==='reverse'?-1:0,action==='jump'||action==='simultaneous',action==='attack'||action==='simultaneous')}
  else{if(action==='move')await p.keyboard.down('d');if(action==='reverse'){await p.keyboard.up('d');await p.keyboard.down('a')}if(action==='jump'||action==='simultaneous')await p.keyboard.down('w');if(action==='attack'||action==='simultaneous')await p.keyboard.down('f')}
 };
 const release=async(action)=>{if(config.touch){points=[];await touch('touchEnd',[])}else if(config.pad){await pad(0)}else{for(const k of ['a','d','w','f'])await p.keyboard.up(k)}};
 await p.evaluate(()=>window.__probe.begin());await pause(600);
 for(let i=0;i<Math.max(1,Math.min(10,Number(process.env.ACADEMY_TRIALS)||3));i++){
  await perform('move');await pause(220);await perform('reverse');await pause(140);await release('reverse');await pause(170);
  await perform('jump');await pause(80);await release('jump');await pause(1000);
  await perform('attack');await pause(80);await release('attack');await pause(430);
  await perform('simultaneous');await pause(80);await release('simultaneous');await pause(1050);
 }
 const r=await read(),gaps=r.frames.map(x=>x.gap).filter(x=>x>0),cpu=r.frames.map(x=>x.cpu),stats={};
 for(const a of ['move','reverse','jump','attack','simultaneous']){const values=r.records.filter(x=>x.action===a&&x.first!==undefined).map(x=>x.first);stats[a]={n:values.length,p50:q(values,.5),p95:q(values,.95),max:q(values,1)}}
 const draw=r.frames.map(x=>x.drawCpu);const reverse=r.records.filter(x=>x.action==='reverse'&&x.reverse!==undefined).map(x=>x.reverse);
 console.log(JSON.stringify({config:config.name,label,throttle:config.throttle,frames:gaps.length,fps:Math.round(1000*gaps.length/gaps.reduce((s,x)=>s+x,0)*10)/10,gap95:q(gaps,.95),cpu50:q(cpu,.5),cpu95:q(cpu,.95),draw50:q(draw,.5),draw95:q(draw,.95),saves:{n:r.saves.length,p50:q(r.saves,.5),max:q(r.saves,1)},mutations:r.mutations,latence:stats,inversionPhysique95:q(reverse,.95),errors}));
 if(process.env.ACADEMY_SCENES==='1'){
   const report=async(scene)=>{const a=await read(),g=a.frames.map(v=>v.gap).filter(v=>v>0),c=a.frames.map(v=>v.cpu),dr=a.frames.map(v=>v.drawCpu);console.log(JSON.stringify({scene,label,n:g.length,fps:g.length?Math.round(1000*g.length/g.reduce((v,x)=>v+x,0)*10)/10:null,gap95:q(g,.95),saves:{n:a.saves.length,p50:q(a.saves,.5),max:q(a.saves,1)},cpu50:q(c,.5),cpu95:q(c,.95),draw50:q(dr,.5),draw95:q(dr,.95),pauseFrames:a.pauses.length,pauseCpu95:q(a.pauses,.95),raster:a.raster,cacheBuilds:a.cacheBuilds,last:a.last,errors}))};
   // Workbench portal in the actual initial field; inspect cache identity.
   await report('entrée / portail Merlin (même départ, cache chaud)');
   // Fictitious active forest boss snapshot, no actual user save; same coordinates and historical gate.
   const ns=label.startsWith('avant')?'foret-adulte-10':'foret-adulte-11',key=process.env.ACADEMY_SCENE_SAVE_KEY||'academy-preview:'+ns+':play:academy-game04';
   const fixture=await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));const s=JSON.parse(localStorage.getItem(k));if(!s?.world?.hero)throw Error('fixture snapshot unavailable '+k);s.owned=['jump'];s.rewards=[...new Set([...s.rewards,'forest:gate:opened'])];Object.assign(s.world.hero,{x:4800,y:388,checkpoint:[4800,388],vx:0,vy:0,ground:false,onIndex:-1,safe:120,hp:100,forestBossHP:0,forestBossClock:0});s.world.roomId='D';return s},key);
   await p.addInitScript(({key,fixture})=>{if(sessionStorage.getItem('probeFixtureUsed')!=='yes'){sessionStorage.setItem('probeFixtureUsed','yes');localStorage.setItem(key,JSON.stringify(fixture))}},{key,fixture});
   await p.reload();await p.waitForTimeout(600);await p.locator('#duo11 > canvas').first().focus();
   await p.evaluate(()=>window.__probe.begin());await pause(2200);await report('arène active (position fictive, cache chaud)');
   // Open existing shop shortcut in the same simulated world; no transaction.
   await p.keyboard.press('b');await p.locator('#store').waitFor({state:'visible'});await pause(500);
   await p.evaluate(()=>window.__probe.begin());await pause(1800);await report('boutique Merlin (cache chaud)');
   if(!label.startsWith('avant')&&process.env.ACADEMY_SKIP_PROLOGUE!=='1'){
     await p.locator('#leave').click();await p.locator('#gameMenu').click();await p.getByRole('button',{name:/Découvrir.*histoire/i}).click();await pause(300);
     await p.evaluate(()=>window.__probe.begin());await pause(1800);await report('prologue actif (dessin jeu suspendu attendu)');
     await p.locator('#prSkip').click();
   }
 }

 }catch(e){console.error(config.name,label,e.message);process.exitCode=1}finally{await context.close()}
 }
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
