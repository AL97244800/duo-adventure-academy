const {test,expect}=require('@playwright/test');
const state=page=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world});
for(const reducedMotion of ['no-preference','reduce'])test('caméra continue clairière/ruines aller-retour '+reducedMotion,async({page})=>{
 await page.emulateMedia({reducedMotion});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install({time:new Date('2026-12-24T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-24T12:00:01Z'));
 await page.goto('/?autoplay=1');await page.clock.runFor(2100);
 // Fixture near the real gap; all subsequent movement by game controls.
 await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('academy-game04'));Object.assign(s.world.hero,{x:555,y:388,checkpoint:[555,388],vx:0,vy:0,ground:false,onIndex:-1,safe:120});sessionStorage.setItem('test-camera',JSON.stringify(s));});
 await page.addInitScript(()=>{const s=sessionStorage.getItem('test-camera');if(s){sessionStorage.removeItem('test-camera');localStorage.setItem('academy-game04',s)}});
 await page.reload();await page.clock.runFor(300);await page.locator('canvas').first().focus();
 const samples=[await state(page)];
 await page.keyboard.down('d');await page.keyboard.press('w');
 for(let i=0;i<38;i++){await page.clock.runFor(17);samples.push(await state(page))}
 await page.keyboard.up('d');await page.clock.runFor(500);samples.push(await state(page));
 expect(samples.some(s=>s.roomId==='R')).toBe(true);
 await page.keyboard.down('a');await page.keyboard.press('w');
 for(let i=0;i<38;i++){await page.clock.runFor(17);samples.push(await state(page))}
 await page.keyboard.up('a');
 expect(samples.at(-1).roomId).toBe('A');
 for(let i=1;i<samples.length;i++){
  const p=samples[i],q=samples[i-1];
  if(i===39)continue; // pause to land
  expect(Math.abs(p.cam-q.cam)).toBeLessThan(30);
  expect(p.hero.x-p.cam).toBeGreaterThanOrEqual(-1);expect(p.hero.x+26-p.cam).toBeLessThanOrEqual(801);
 }
 expect(errors).toEqual([]);
});
test('caméra falaise et donjon : continuité, fond simultané et déplacement sans téléportation',async({page})=>{
 await page.clock.install({time:new Date('2026-12-24T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-24T12:00:01Z'));await page.goto('/?autoplay=1');await page.clock.runFor(2100);
 const reset=async(x,y)=>{await page.evaluate(([x,y])=>{const s=JSON.parse(localStorage.getItem('academy-game04'));s.owned=['jump'];s.rewards=[...s.rewards,'forest:gate:opened'];Object.assign(s.world.hero,{x,y,checkpoint:[x,y],vx:0,vy:0,ground:false,onIndex:-1,safe:120});sessionStorage.setItem('test-camera',JSON.stringify(s));},[x,y]);await page.reload();await page.clock.runFor(300);await page.locator('canvas').first().focus()};
 await page.addInitScript(()=>{const s=sessionStorage.getItem('test-camera');if(s){sessionStorage.removeItem('test-camera');localStorage.setItem('academy-game04',s)}});
 const trace=async(key,frames)=>{const a=[await state(page)];await page.keyboard.down(key);for(let i=0;i<frames;i++){await page.clock.runFor(17);a.push(await state(page))}await page.keyboard.up(key);for(let i=1;i<a.length;i++){expect(Math.abs(a[i].cam-a[i-1].cam)).toBeLessThan(30);expect(Math.abs(a[i].hero.x-a[i-1].hero.x)).toBeLessThan(30)}return a};
 await reset(2255,93);const cliff=await trace('a',32);expect(cliff[0].roomId).toBe('C');expect(cliff.at(-1).roomId).toBe('R');
 await reset(3815,278);
 // Inspect draw calls: both world-anchored panels are simultaneously visible before the threshold.
 const draws=await page.evaluate(()=>{const a=[];const original=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(...args){if(args.length===9&&args[3]===800&&args[4]===460)a.push([args[5],args[7]]);return original.apply(this,args)};window.restoreDraw=()=>CanvasRenderingContext2D.prototype.drawImage=original;window.draws=a;return a});
 await page.clock.runFor(17);
 const panels=await page.evaluate(()=>{window.restoreDraw();return window.draws});
 expect(panels.some(([,w])=>w===1640)).toBe(true);expect(panels.some(([,w])=>w===1300)).toBe(true);
 const east=await trace('d',20);expect(east[0].roomId).toBe('C');expect(east.at(-1).roomId).toBe('D');
 const west=await trace('a',24);expect(west.at(-1).roomId).toBe('C');
});
test('grotte : suivi vertical après porte réelle, pas de défilement dans le vide',async({page})=>{
 await page.clock.install({time:new Date('2026-12-24T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-24T12:00:01Z'));await page.goto('/?autoplay=1');await page.clock.runFor(2100);
 await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('academy-game04'));Object.assign(s.world.hero,{x:797,y:298,checkpoint:[797,298],vx:0,vy:0,ground:false,onIndex:-1,safe:120});sessionStorage.setItem('test-camera',JSON.stringify(s));});
 await page.addInitScript(()=>{const s=sessionStorage.getItem('test-camera');if(s){sessionStorage.removeItem('test-camera');localStorage.setItem('academy-game04',s)}});
 await page.reload();await page.clock.runFor(300);await page.locator('canvas').first().focus();await page.keyboard.press('s');await page.clock.runFor(100);
 expect((await state(page)).roomId).toBe('G');
 await page.evaluate(()=>{const original=CanvasRenderingContext2D.prototype.drawImage;window.cameraYs=[];CanvasRenderingContext2D.prototype.drawImage=function(...args){if(args.length===9&&args[1]===0&&args[3]===800&&args[4]===460&&args[5]===0&&args[7]===800&&this.canvas===document.querySelector('canvas'))window.cameraYs.push(args[2]);return original.apply(this,args)};});
 await page.keyboard.down('d');await page.clock.runFor(1600);await page.keyboard.up('d');await page.clock.runFor(900);
 const ys=await page.evaluate(()=>window.cameraYs);
 expect(ys.length).toBeGreaterThan(30);expect(Math.max(...ys)).toBeGreaterThan(150);
 expect(ys.every(v=>v>=0&&v<=460)).toBe(true);
 expect(Math.max(...ys.slice(1).map((v,i)=>Math.abs(v-ys[i])))).toBeLessThan(80);
 const p=await state(page);expect(p.roomId).toBe('G');expect(p.cam).toBe(7540);
});
