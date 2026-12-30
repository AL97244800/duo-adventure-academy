// Test volontaire sur bundle isolé, sans donnée réelle. Servir sur loopback. ACADEMY_URL et ACADEMY_BUNDLE_NAMESPACE configurables ; config Playwright dédiée testMatch: '**/preview-cross30.manual.spec.cjs'.
const {test,expect}=require('@playwright/test');
const base=process.env.ACADEMY_URL||'http://127.0.0.1:8179',ns=process.env.ACADEMY_BUNDLE_NAMESPACE||'foret-adulte-12';
test('aperçu local: effets légers + prologue audio + second cycle NAL',async({browser})=>{
 test.setTimeout(90000);
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 const p=await ctx.newPage(),errors=[],outside=[];
 const prefix='academy-preview:'+ns+':play:',keys=['academy-game04','academy-preview:foret-adulte-11:play:academy-game04','academy-graphics-v1','academy-preview:'+ns+':dev:academy-graphics-v1'];
 p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>{if(r.request().url().startsWith(base+'/'))return r.continue();outside.push(r.request().url());return r.abort()});
 await p.addInitScript(keys=>{
  keys.forEach(k=>{if(localStorage.getItem(k)===null)localStorage.setItem(k,'FAUX')});
  window.audioProof=[];
  const connect=AudioNode.prototype.connect,disconnect=AudioNode.prototype.disconnect;
  AudioNode.prototype.connect=function(destination,...args){
   const result=connect.call(this,destination,...args);
   if(destination===this.context.destination)window.audioProof.push({node:this,stopped:false});
   return result;
  };
  AudioNode.prototype.disconnect=function(...args){
   if(!args.length)window.audioProof.forEach(e=>{if(e.node===this)e.stopped=true});
   return disconnect.apply(this,args);
  };
 },keys);
 try{
 await p.goto(base+'/');
 const active=()=>p.evaluate(()=>window.audioProof.filter(e=>!e.stopped).length);
 await p.locator('#homeGraphics').selectOption('light');await p.locator('#homeMotion').selectOption('reduce');
 await expect(p.locator('#duo11')).toHaveAttribute('data-motion','reduce');await p.locator('#homeAudio').tap();
 await p.locator('#homePrologue').tap();await expect.poll(active).toBe(1);await expect(p.locator('.prCamera')).toHaveCSS('animation-name','none');
 await p.locator('#prPlay').tap();await expect.poll(active).toBe(0);
 await p.locator('#prNext').tap();await expect.poll(active).toBe(0);
 await p.locator('#prPlay').tap();await expect.poll(active).toBe(1);
 await p.locator('#prSkip').tap();await expect.poll(active).toBe(0);
 await p.locator('#homeAudio').tap();await p.locator('#homePrologue').tap();await expect.poll(active).toBe(0);await p.locator('#prSkip').tap();
 await p.locator('#nalParentButton').tap();await p.locator('#nalExampleEt').tap();await p.locator('#nalReviewButton').tap();await p.locator('#nalConfirm').check();await p.locator('#nalApprove').tap();
 await p.locator('#nalDemoClose').tap();await p.locator('#homePlay').tap();await p.locator('#noki').tap();await p.locator('#nalMissionButton').tap();
 for(let i=0;i<2;i++){let q=await p.locator('#nalQuestion').innerText();await p.locator(q.includes('lanterne')?'#nalChoiceEst':'#nalChoiceEt').tap();await expect(p.locator('#nalMissionFeedback')).toContainText('Bien joué');await p.locator('#nalNext').tap()}
 await p.locator('#nalDemoClose').tap();await p.locator('#schoolClose').tap();await p.locator('#gameMenu').tap();await p.locator('#nalParentButton').tap();await expect(p.locator('#nalEvidence')).toContainText('et / est · Exercices joués : 2 réussite(s) autonome(s)');
 const state=await p.evaluate(({prefix,keys})=>({sentinels:keys.every(k=>localStorage.getItem(k)==='FAUX'),save:JSON.parse(localStorage.getItem(prefix+'academy-game04')),graphics:localStorage.getItem(prefix+'academy-graphics-v1'),nal:Object.keys(localStorage).some(k=>k.includes('nal-fiction'))}),{prefix,keys});
 expect(state.sentinels).toBe(true);expect(state.graphics).toBe('light');expect(state.save.money).toBe(10);expect(state.save.owned).toEqual([]);expect(state.nal).toBe(false);expect(errors).toEqual([]);expect(outside).toEqual([]);
 } finally {await ctx.close()}
});
