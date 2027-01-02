// Mesure native CDP en horloge réelle : deux événements tactiles en file,
// relever les taps dont pointerdown/up tombent entre deux ticks du jeu.
// ACADEMY_TAP_BASELINE=/chemin/index-avant-latch.html node docs/control-short-tap.manual.cjs
// servir le jeu sur 8099 ; ACADEMY_TAP_AFTER facultatif. Pas test matériel.
const {chromium}=require('playwright'),fs=require('fs');
if(!process.env.ACADEMY_TAP_BASELINE)throw Error('Indiquer ACADEMY_TAP_BASELINE');const before=fs.readFileSync(process.env.ACADEMY_TAP_BASELINE,'utf8'),after=fs.readFileSync(process.env.ACADEMY_TAP_AFTER||require('path').join(__dirname,'../index.html'),'utf8'),base=process.env.ACADEMY_URL||'http://127.0.0.1:8099';
const source=s=>s.replace('draw();drawPortraitDetail();if(root.isConnected)requestAnimationFrame(frame)','draw();drawPortraitDetail();window.__hero={tick,x:P[0].x,vx:P[0].vx,time:performance.now()};if(root.isConnected)requestAnimationFrame(frame)');
(async()=>{let b=await chromium.launch();try{
 for(const [label,html] of [['avant',before],['après',after]]){
  const ctx=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  try{const p=await ctx.newPage();await p.addInitScript(()=>{window.__taps=[];for(const type of ['pointerdown','pointerup'])window.addEventListener(type,e=>{if(e.target.closest?.('#virtualJoystick'))window.__taps.push({type,hero:window.__hero,time:performance.now(),trusted:e.isTrusted})},true)});
   await p.route('**/*',r=>r.request().url()===base+'/?autoplay=1'?r.fulfill({contentType:'text/html; charset=utf-8',body:source(html)}):r.request().url().startsWith(base+'/')?r.continue():r.abort());
   const cdp=await ctx.newCDPSession(p);await p.goto(base+'/?autoplay=1');await p.locator('#saveStatus').filter({hasText:'Sauvegardé'}).waitFor();await p.locator('#duo11 > canvas').first().focus();
   let data=[];
   for(let i=0;i<10;i++){await p.waitForTimeout(300);const rect=await p.locator('#virtualJoystick').boundingBox(),point={x:rect.x+rect.width*.85,y:rect.y+rect.height*.5,id:1};
    await p.evaluate(()=>{window.__taps=[]});
    // Queue two genuine CDP input events with no artificial wait.
    await Promise.all([cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]}),cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})]);
    await p.waitForTimeout(130);
    const r=await p.evaluate(()=>({events:window.__taps,after:window.__hero}));
    const d=r.events.find(e=>e.type==='pointerdown'),u=r.events.find(e=>e.type==='pointerup');
    if(d&&u&&d.hero&&u.hero&&r.after&&d.trusted&&u.trusted)data.push({duration:u.time-d.time,sameTick:d.hero.tick===u.hero.tick,dx:r.after.x-d.hero.x,elapsed:r.after.time-d.time});
   }
   const valid=data.filter(d=>d.sameTick);console.log(JSON.stringify({label,attempts:10,observed:data.length,sameTick:valid.length,moved:valid.filter(x=>x.dx>.8).length,valid,data}));
  }finally{await ctx.close()}
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
