// Test-only observation; deterministic synthetic fixtures, no real data.
// ACADEMY_LATENCY_BASELINE=/tmp/baseline.html ACADEMY_URL=http://127.0.0.1:8097 node docs/performance-terrain-parity.manual.cjs
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.env.ACADEMY_URL||'http://127.0.0.1:8097',before=fs.readFileSync(process.env.ACADEMY_LATENCY_BASELINE,'utf8'),after=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const anchor='draw();drawPortraitDetail();if(root.isConnected)requestAnimationFrame(frame)';
const instrument=s=>s.replace(anchor,'draw();drawPortraitDetail();window.__terrainState={tick,x:P[0].x,y:P[0].y,cam,camY,boss:P[0].forestBossHP,phase:P[0].forestBossClock};if(root.isConnected)requestAnimationFrame(frame)');
(async()=>{const browser=await chromium.launch();try{
 let fixture=null;
 {const p=await browser.newPage();await p.clock.install({time:new Date('2026-12-30T12:00:00Z')});await p.clock.pauseAt(new Date('2026-12-30T12:00:01Z'));await p.goto(base+'/?autoplay=1');await p.clock.runFor(2400);fixture=await p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});await p.context().close();}
 for(const [room,x,y] of [['A',25,388],['R',790,388],['C',2650,388],['D',4800,388],['H',6090,298],['G',7940,550],['S',9460,388]]){
 const snapshots=[];
 for(const src of [before,after]){
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'reduce'}),p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const s=structuredClone(fixture);s.owned=['jump'];s.rewards=[...new Set([...s.rewards,'forest:gate:opened'])];s.world.roomId=room;
  Object.assign(s.world.hero,{x,y,checkpoint:[x,y],vx:0,vy:0,ground:false,onIndex:-1,safe:120,hp:100,forestBossHP:0,forestBossClock:0});
  await p.addInitScript(s=>{localStorage.setItem('academy-game04',JSON.stringify(s));window.__calls={};for(const k of ['beginPath','fill','stroke','drawImage','translate','roundRect']){const fn=CanvasRenderingContext2D.prototype[k];CanvasRenderingContext2D.prototype[k]=function(...args){window.__calls[k]=(window.__calls[k]||0)+1;return fn.apply(this,args)}}},s);
  await p.route('**/*',r=>r.request().url()===base+'/?autoplay=1'?r.fulfill({contentType:'text/html; charset=utf-8',body:instrument(src)}):r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await p.clock.install({time:new Date('2026-12-30T12:00:00Z')});await p.clock.pauseAt(new Date('2026-12-30T12:00:01Z'));
  await p.goto(base+'/?autoplay=1');await p.clock.runFor(500);await p.evaluate(()=>{window.__calls={}});
  await p.clock.runFor(300);
  const a=await p.evaluate(()=>({img:document.querySelector('#duo11>canvas').toDataURL(),state:window.__terrainState,calls:window.__calls}));
  assert.deepEqual(errors,[]);snapshots.push(a);await context.close();
 }
 assert.deepEqual(snapshots[0].state,snapshots[1].state,room+' state');
 const crypto=require('node:crypto'),hash=s=>crypto.createHash('sha256').update(s).digest('hex');
 if(snapshots[0].img!==snapshots[1].img){for(const [i,a] of snapshots.entries())fs.writeFileSync('/tmp/noki-parity-'+room+'-'+i+'.png',Buffer.from(a.img.split(',')[1],'base64'));}
 assert.equal(hash(snapshots[0].img),hash(snapshots[1].img),room+' pixels');
 console.log(JSON.stringify({room,state:snapshots[0].state,baseline:snapshots[0].calls,after:snapshots[1].calls,pixelExact:true}));
 }
 }finally{await browser.close()}})().catch(e=>{console.error(e.message.slice(0,2000));process.exitCode=1});
