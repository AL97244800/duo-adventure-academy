// Mesure exploratoire de cadence réelle, pas d'horloge virtuelle ni de score iPhone.
// Servir le dépôt sur 8091, puis node docs/forest-performance.manual.cjs.
const { chromium } = require('playwright');
(async()=>{
 const browser=await chromium.launch();
 try {
  for(const [width,height,touch,slow] of [[1280,720,false,1],[390,844,true,1],[844,390,true,1],[390,844,true,4]]){
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:touch?3:1,isMobile:touch,hasTouch:touch});
   const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:slow});
   await page.goto((process.env.ACADEMY_URL||'http://127.0.0.1:8091')+'/?autoplay=1');
   await page.locator('#saveStatus').filter({hasText:'Sauvegardé'}).waitFor();await page.waitForTimeout(1000);
   const result=await page.evaluate(()=>new Promise(resolve=>{
    const intervals=[];const begin=performance.now();let last=null;
    function frame(t){if(last!==null)intervals.push(t-last);last=t;if(t-begin<5000)requestAnimationFrame(frame);else{
     const sorted=[...intervals].sort((a,b)=>a-b),q=x=>Math.round(sorted[Math.min(sorted.length-1,Math.floor(sorted.length*x))]*10)/10;
     resolve({frames:intervals.length,fps:Math.round(1000*intervals.length/intervals.reduce((a,b)=>a+b,0)*10)/10,p50ms:q(.5),p95ms:q(.95),over33ms:intervals.filter(x=>x>33.4).length});
    }}requestAnimationFrame(frame);
   }));
   console.log(JSON.stringify({width,height,touch,slow,...result,errors}));if(errors.length)process.exitCode=1;
   await context.close();
  }
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
