const {test,expect}=require('@playwright/test');
test('prologue : musique facultative réelle WebAudio, pause, navigation, fin et sortie sans résidu',async({page})=>{
 test.setTimeout(60000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  window.prAudio={buses:[],voices:0};
  const createOscillator=AudioContext.prototype.createOscillator;
  AudioContext.prototype.createOscillator=function(){window.prAudio.voices++;return createOscillator.call(this)};
  const connect=AudioNode.prototype.connect,disconnect=AudioNode.prototype.disconnect;
  AudioNode.prototype.connect=function(destination,...args){
   const result=connect.call(this,destination,...args);
   if(destination===this.context.destination){
    const analyser=this.context.createAnalyser();analyser.fftSize=1024;
    connect.call(this,analyser);window.prAudio.buses.push({node:this,analyser,stopped:false});
   }
   return result;
  };
  AudioNode.prototype.disconnect=function(...args){
   if(!args.length)for(const b of window.prAudio.buses)if(b.node===this)b.stopped=true;
   return disconnect.apply(this,args);
  };
  window.prAudioState=()=>{
   const all=window.prAudio.buses,b=all.at(-1),samples=new Float32Array(1024);
   if(b)b.analyser.getFloatTimeDomainData(samples);
   return {buses:all.length,active:all.filter(b=>!b.stopped).length,voices:window.prAudio.voices,peak:Math.max(...samples.map(Math.abs))};
  }
 });
 await page.goto('/');const panel=page.locator('#prologuePanel'),state=()=>page.evaluate(()=>window.prAudioState());
 await page.locator('#homePrologue').click();await page.waitForTimeout(300);
 expect(await state()).toMatchObject({buses:0,voices:0,active:0});
 await panel.locator('#prSkip').click();
 await page.locator('#homeAudio').click();await page.locator('#homePrologue').click();
 await expect.poll(async()=>(await state()).peak).toBeGreaterThan(.001);
 let a=await state();expect(a.active).toBe(1);expect(a.voices).toBe(8);expect(a.peak).toBeLessThan(.08);
 await panel.locator('#prPlay').click();await expect.poll(async()=>(await state()).active).toBe(0);
 await expect.poll(async()=>(await state()).peak).toBeLessThan(.0001);
 await panel.locator('#prNext').click();expect((await state()).buses).toBe(a.buses);
 await panel.locator('#prPlay').click();await expect.poll(async()=>(await state()).active).toBe(1);
 await expect.poll(async()=>(await state()).peak).toBeGreaterThan(.001);
 a=await state();
 await panel.locator('#prNext').click();await expect.poll(async()=>(await state()).buses).toBe(a.buses+1);
 expect((await state()).active).toBe(1);
 // Simule l'onglet masqué sans déplacer le focus de l'exécuteur CI.
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden});
 await expect(panel.locator('#prPlay')).toHaveText('Reprendre');expect((await state()).active).toBe(0);
 await panel.locator('#prPlay').click();await expect.poll(async()=>(await state()).active).toBe(1);
 await page.keyboard.press('Escape');await expect(panel).toBeHidden();expect((await state()).active).toBe(0);
 await expect.poll(async()=>(await state()).peak).toBeLessThan(.0001);
 // Fin et replay : horloge visuelle contrôlée, AudioContext réel.
 await page.clock.install();await page.locator('#homePrologue').click();
 await expect.poll(async()=>(await state()).active).toBe(1);
 for(let i=0;i<5;i++)await panel.locator('#prNext').click();
 await page.clock.fastForward(11000);
 await expect(panel.locator('#prPlay')).toHaveText('Revoir depuis le début');expect((await state()).active).toBe(0);
 await panel.locator('#prPlay').click();await expect.poll(async()=>(await state()).active).toBe(1);
 await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));expect((await state()).active).toBe(0);
 await panel.locator('#prSkip').click();await page.locator('#homeAudio').click();a=await state();
 await page.locator('#homePrologue').click();expect(await state()).toMatchObject({active:0,buses:a.buses,voices:a.voices});expect(errors).toEqual([]);
});
test('prologue : une reprise audio retardée ne ressuscite pas les notes après fermeture',async({page})=>{
 await page.addInitScript(()=>{
  const realResume=AudioContext.prototype.resume,realOsc=AudioContext.prototype.createOscillator;
  window.audioRace={defer:false,voices:0,pending:false};
  AudioContext.prototype.resume=function(){
   window.audioRace.context=this;
   if(!window.audioRace.defer)return realResume.call(this);
   window.audioRace.pending=true;
   return new Promise(resolve=>{window.audioRace.release=()=>realResume.call(this).then(resolve)});
  };
  AudioContext.prototype.createOscillator=function(){window.audioRace.voices++;return realOsc.call(this)};
 });
 await page.goto('/');await page.locator('#homeAudio').click();
 await expect.poll(()=>page.evaluate(()=>window.audioRace.context.state)).toBe('running');
 await page.evaluate(async()=>{await window.audioRace.context.suspend();window.audioRace.defer=true});
 const panel=page.locator('#prologuePanel');
 await page.locator('#homePrologue').click();
 await expect.poll(()=>page.evaluate(()=>window.audioRace.pending)).toBe(true);
 await panel.locator('#prSkip').click();
 await page.evaluate(()=>window.audioRace.release());
 await expect.poll(()=>page.evaluate(()=>window.audioRace.context.state)).toBe('running');
 expect(await page.evaluate(()=>window.audioRace.voices)).toBe(0);
});
