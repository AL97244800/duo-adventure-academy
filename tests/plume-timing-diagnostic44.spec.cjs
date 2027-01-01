const {test,expect}=require('@playwright/test');
test.setTimeout(90000);
test('Essai volontaire Plume : changement de périphérique et abandon sans bloquer',async({browser})=>{
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 try {
  const page=await context.newPage();
  const fs=require('node:fs');let source=fs.readFileSync('index.html','utf8');
  function once(from,to){if(source.split(from).length!==2)throw Error('Ancre diagnostic ambiguë '+from.slice(0,60));source=source.replace(from,()=>to)}
  once('let plumePractice=null;',`let plumePractice=null;
window.__plumeTrace=[];
function plumeSnapshot(){const p=P?.[0];return {n,shop:L?.shop??false,mode,p:p?{x:p.x,y:p.y,hp:p.hp,dead:p.dead,ground:p.ground}:null,room:p?practiceRoom(p):null,has:has(0,'jump'),practice:plumePractice?{id:plumePractice.id,room:plumePractice.room,until:plumePractice.until,sameHero:p===plumePractice.hero}:null,now:performance.now(),tick,step:document.querySelector('#keyboardHint')?.dataset.step,visibility:document.visibilityState,focus:document.activeElement?.id}}
window.__plumeSnapshot=plumeSnapshot;
for(const type of ['pointerdown','pointerup','click'])document.addEventListener(type,e=>{if(window.__plumeTrace.length<100)window.__plumeTrace.push({type,target:e.target?.id||e.target?.tagName,parent:e.target?.parentElement?.id,x:e.clientX,y:e.clientY,shop:L?.shop??false,now:performance.now()})},true);
`);
  once("function startPowerPractice(id){\n const p=P[0],room=practiceRoom(p);","function startPowerPractice(id){\n const p=P[0],room=practiceRoom(p);window.__plumeTrace.push({type:'start-attempt',...plumeSnapshot()});");
  once("plumePractice={id,hero:p,level:n,room,until:performance.now()+20000,first:false};","plumePractice={id,hero:p,level:n,room,until:performance.now()+20000,first:false};window.__plumeTrace.push({type:'start-result',...plumeSnapshot()});");
  once("practiceRoom(p)!==plumePractice.room||performance.now()>=plumePractice.until))plumePractice=null;","practiceRoom(p)!==plumePractice.room||performance.now()>=plumePractice.until)){window.__plumeTrace.push({type:'cancel',...plumeSnapshot()});plumePractice=null;}");
  await page.route('**/*',route=>new URL(route.request().url()).pathname==='/'?route.fulfill({contentType:'text/html; charset=utf-8',body:source}):route.continue());
  async function trace(stage){const proof=await page.evaluate(()=>({state:window.__plumeSnapshot(),trace:window.__plumeTrace.slice(-18)}));console.log('PLUME44 '+test.info().repeatEachIndex+' '+stage+' '+JSON.stringify(proof))}
  await page.clock.install();await page.goto('/?autoplay=1');
  // Un ancien entraînement fictif déjà terminé; achat réel via Merlin.
  const trained=await page.evaluate(()=>{
   window.dispatchEvent(new Event('pagehide'));
   const state=JSON.parse(localStorage.getItem('academy-game04'));
   state.history=Object.fromEntries(AcademySchool.cards.filter(c=>['être','avoir'].includes(c.verb)&&c.id.includes('|indicatif présent|')).map(c=>[c.id,{ok:true,tries:1,independent:true}]));state.money=40;return state;
  });
  await page.evaluate(state=>sessionStorage.setItem('test-plume-training',JSON.stringify(state)),trained);
  await page.addInitScript(()=>{const s=sessionStorage.getItem('test-plume-training');if(s){sessionStorage.removeItem('test-plume-training');localStorage.setItem('academy-game04',s)}});
  await page.reload();await page.keyboard.press('b');await expect(page.locator('[data-buy="jump"]')).toBeEnabled();await page.locator('[data-buy="jump"]').tap();
  await trace('purchase');await page.clock.pauseAt(new Date(Date.now()+1500));await trace('paused');await page.locator('#plumePractice').tap();await trace('tap');await page.clock.runFor(600);await trace('600ms');
  const tip=page.locator('#keyboardHint');await expect(tip).toHaveAttribute('data-step','plume');
 }finally{await context.close()}
});
