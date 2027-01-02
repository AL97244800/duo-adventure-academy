const {test,expect}=require('@playwright/test');
// Inspect only the visible game canvas (not private engine state or debug mode).
// Deep blue tunic palette is purposefully unique; restrict to the ground segment.
async function tunic(page,central=false){
 return page.locator('canvas').first().evaluate((c,central)=>{
  const {data}=c.getContext('2d').getImageData(0,0,c.width,c.height);let pixels=[];
  for(let y=28;y<430;y++)for(let x=central?160:0;x<(central?640:420);x++){
   const k=(y*c.width+x)*4;
   if(Math.abs(data[k]-37)<10&&Math.abs(data[k+1]-74)<10&&Math.abs(data[k+2]-113)<10)pixels.push([x,y]);
  }
  if(!pixels.length)return null;
  let x=Math.min(...pixels.map(p=>p[0])),y=Math.min(...pixels.map(p=>p[1]));
  return {x,y,n:pixels.length,shape:pixels.map(p=>[p[0]-x,p[1]-y].join(',')).join(';')};
 },central);
}
const snapshot=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')));
test('apprenti visible dans le jeu, déplacements, saut, attaque et dash sur profil neuf',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 await page.locator('#homePlay').click();await page.waitForTimeout(1700);
 const start=await tunic(page);expect(start?.n).toBeGreaterThan(8);
 // The home button saves immediately, before the first physics update.
 // Require a genuine post-update autosave, otherwise existing lazily created
 // fields (climbing, forestBossHP/Clock) can appear to be new render state.
 await expect.poll(async()=>{
  const h=(await snapshot(page))?.world?.hero;
  return !!h?.ground&&['climbing','forestBossHP','forestBossClock'].every(k=>Object.hasOwn(h,k));
 },{timeout:10000}).toBe(true);
 const initial=await snapshot(page);
 await page.keyboard.down('d');await page.waitForTimeout(380);await page.keyboard.up('d');
 await page.waitForTimeout(180);const walk=await tunic(page);expect(walk.x).toBeGreaterThan(start.x+35);
 await page.keyboard.press('w');await page.waitForTimeout(125);const jump=await tunic(page);expect(jump.y).toBeLessThan(walk.y-30);
 await page.waitForTimeout(950);
 const beforeAttack=await page.locator('canvas').first().evaluate(c=>c.toDataURL());
 await page.keyboard.press('f');await page.waitForTimeout(50);
 const attack=await page.locator('canvas').first().evaluate(c=>c.toDataURL());expect(attack).not.toBe(beforeAttack);
 await page.waitForTimeout(400);
 const preDash=await tunic(page);await page.keyboard.press('g');await page.waitForTimeout(100);
 const dash=await tunic(page);expect(dash.x).toBeGreaterThan(preDash.x+25);
 await page.waitForTimeout(2100);const final=await snapshot(page);
 expect(final.owned).toEqual(initial.owned);expect(final.history).toEqual(initial.history);
 expect(Object.keys(final.world.hero).filter(k=>!Object.hasOwn(initial.world.hero,k)&&!['bossHit','duelHit','magicStrike'].includes(k))).toEqual([]);
 expect(final.world.hero.x).toBeGreaterThan(initial.world.hero.x+100);
 expect(errors).toEqual([]);
});
test('Plume visible sur profil fictif et double saut; loupe tactile sans changement de caméra',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'reduce'});
 try{const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  // Fixture fictive, aucune donnée réelle. Le test d'acquisition normale est dans forest-plume-experience.
  await p.addInitScript(()=>{if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04',JSON.stringify({schema:2,level:0,money:41,history:{},ore:{},art:{},forged:[],owned:['jump'],credited:[],rewards:[]}))});
  await p.clock.install();await p.goto('/?autoplay=1');await p.clock.runFor(1700);
  const c=p.locator('canvas').first(),box=await c.boundingBox();
  await p.locator('#portraitDetailToggle').tap();await expect(p.locator('#portraitDetailCanvas')).toBeVisible();expect(await c.boundingBox()).toEqual(box);
  const worldHero=()=>p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04')).world.hero});
  const start=await tunic(p,true),worldStart=await worldHero();expect(start?.n).toBeGreaterThan(8);
  // Jouer d'abord un déplacement, puis vérifier les deux sauts en tactile.
  // Auto mode hides the touch controls after a keyboard action. This is a
  // touch test: move with a real captured finger gesture instead.
  const cdp=await ctx.newCDPSession(p),right=await p.locator('#virtualJoystick').boundingBox();
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:right.x+right.width*.85,y:right.y+right.height/2}]});
  await p.clock.runFor(450);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.clock.runFor(250);
  const onGround=await tunic(p,true);expect(onGround?.n).toBeGreaterThan(8);expect((await worldHero()).x).toBeGreaterThan(worldStart.x+40);
  await p.locator('[data-k="w"]').tap();await p.clock.runFor(120);const first=await tunic(p,true);expect(first?.n).toBeGreaterThan(8);expect(first?.y).toBeLessThan(onGround.y-25);
  await p.locator('[data-k="w"]').tap();await p.clock.runFor(120);const double=await tunic(p,true);expect(double?.n).toBeGreaterThan(8);expect(double?.y).toBeLessThan(first.y-30);
  await p.clock.runFor(2200);const s=await snapshot(p);expect(s.owned).toEqual(['jump']);expect(s.money).toBeGreaterThanOrEqual(41);expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
