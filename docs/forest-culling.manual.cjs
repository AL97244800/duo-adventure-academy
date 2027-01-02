// Comparatif de culling par horloge contrôlée, comptage des appels Canvas
// et empreinte de l'image logique à phase Noki120/tick identique. Pas benchmark.
// Servir le jeu sur 8098, puis ACADEMY_CULL_BASELINE=/chemin/index-avant.html
// node docs/forest-culling.manual.cjs (ACADEMY_CULL_AFTER facultatif).
const {chromium}=require('playwright');const fs=require('fs');const crypto=require('crypto');
const base=process.env.ACADEMY_URL||'http://127.0.0.1:8098';if(!process.env.ACADEMY_CULL_BASELINE)throw Error('Indiquer ACADEMY_CULL_BASELINE');const before=fs.readFileSync(process.env.ACADEMY_CULL_BASELINE,'utf8'),after=fs.readFileSync(process.env.ACADEMY_CULL_AFTER||require('path').join(__dirname,'../index.html'),'utf8');
(async()=>{let b=await chromium.launch();try{
 for(const [width,height,touch] of [[1366,768,false],[844,390,true],[390,844,true]]){
  const outputs=[];
  for(const [label,html] of [['avant',before],['après',after]]){
   const ctx=await b.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch});
   try{
    const p=await ctx.newPage();await p.addInitScript(()=>{window.countDraw={fill:0,stroke:0,translate:0};for(const k of Object.keys(window.countDraw)){const old=CanvasRenderingContext2D.prototype[k];CanvasRenderingContext2D.prototype[k]=function(...args){window.countDraw[k]++;return old.apply(this,args)}}});
    await p.route('**/*',r=>r.request().url()===base+'/?autoplay=1'?r.fulfill({contentType:'text/html; charset=utf-8',body:html.replace('draw();drawPortraitDetail();if(root.isConnected)requestAnimationFrame(frame)','draw();drawPortraitDetail();if(noki.phase===60)window.countDraw={fill:0,stroke:0,translate:0};if(noki.phase===120)window.cullSample={calls:{...window.countDraw},canvas:c.toDataURL(),world:{x:P[0].x,y:P[0].y,tick},phase:noki.phase,cam};if(root.isConnected)requestAnimationFrame(frame)')}):r.request().url().startsWith(base+'/')?r.continue():r.abort());
    await p.clock.install({time:new Date('2026-12-29T15:00:00')});await p.clock.pauseAt(new Date('2026-12-29T15:00:01'));
    await p.goto(base+'/?autoplay=1');await p.clock.runFor(2300);
    const a=await p.evaluate(()=>window.cullSample);if(!a)throw Error('capture phase 120 absente');
    outputs.push({label,calls:a.calls,sha:crypto.createHash('sha256').update(a.canvas).digest('hex'),x:a.world.x,y:a.world.y,tick:a.world.tick,phase:a.phase,cam:a.cam})
   }finally{await ctx.close()}
  }
  console.log(JSON.stringify({width,height,outputs,pixelsEqual:outputs[0].sha===outputs[1].sha,positionsEqual:outputs[0].x===outputs[1].x&&outputs[0].y===outputs[1].y}));
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
