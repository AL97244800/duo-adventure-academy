const {test,expect}=require('@playwright/test');
// Art-only regression: collision edge and world snapshot are historical.
test('Clairière de référence : cache borné, contact au sol et atmosphère réduisible',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 const result=await page.evaluate(()=>{
  const art=AcademyForestArt,canvas=document.createElement('canvas');canvas.width=800;canvas.height=460;const g=canvas.getContext('2d');
  const same=()=>canvas.toDataURL();const make=document.createElement;let builds=0;document.createElement=function(...args){if(args[0]==='canvas')builds++;return make.apply(this,args)};
  try{
   const cases=[[0,420,620,40],[180,335,140,18],[400,285,150,18],[445,95,80,10]],drawn=[];
   for(const [x,y,w,h] of cases){g.clearRect(0,0,800,460);const p=Object.freeze({x,y,w,h});drawn.push({valid:art.terrain(g,p),edge:[...g.getImageData(x,y,w,1).data].filter((v,i)=>i%4===3&&v===255).length,above:g.getImageData(x,y-1,w,1).data.every(v=>v===0),below:y+h<460?g.getImageData(x,y+h,w,1).data.every(v=>v===0):true});}
   for(let repeat=0;repeat<3;repeat++)for(const [x,y,w,h] of cases)art.terrain(g,{x,y,w,h});
   const cache=builds,other=art.terrain(g,{x:680,y:420,w:620,h:40}),moving=art.terrain(g,{x:180,y:335,w:140,h:18,moving:true});
   g.clearRect(0,0,800,460);art.draw(g,'A');const raster=same();art.clearingAtmosphere(g,0,680,80,true);const reduced=same()===raster;
   art.clearingAtmosphere(g,0,680,80,false);const animated=same()!==raster;
   return {drawn,cache,other,moving,reduced,animated};
  }finally{document.createElement=make;}
 });
 expect(result.drawn.map(d=>d.valid)).toEqual([true,true,true,true]);expect(result.drawn.map(d=>d.edge)).toEqual([620,140,150,80]);expect(result.drawn.every(d=>d.above&&d.below)).toBe(true);
 expect(result.cache).toBe(0);expect(result.other).toBe(false);expect(result.moving).toBe(false);expect(result.reduced).toBe(true);expect(result.animated).toBe(true);expect(errors).toEqual([]);
});
test('Clairière jouable : déplacement, accès stèle et gain unique sans géométrie nouvelle',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.clock.install({time:new Date('2026-12-29T13:00:00Z')});await page.clock.pauseAt(new Date('2026-12-29T13:00:01Z'));await page.goto('/?autoplay=1');await page.clock.runFor(950);
 const save=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});const initial=await save();expect(initial.world.hero.y).toBe(388);expect(initial.world.hero.ground).toBe(true);
 await page.locator('canvas').first().focus();await page.keyboard.down('d');await page.clock.runFor(200);await page.keyboard.up('d');await page.clock.runFor(50);
 const advanced=await save();expect(advanced.world.hero.x).toBeGreaterThan(initial.world.hero.x+10);expect(advanced.world.hero.y).toBe(388);
 await expect(page.locator('#runeInteract')).toBeVisible();await page.keyboard.press('r');await expect(page.locator('#runePanel')).toBeVisible();
 for(const name of ['lune','feuille','soleil'])await page.locator('#runeChoices').getByRole('button',{name,exact:true}).click();
 const won=await save();expect(won.money).toBe(initial.money+10);expect(won.rewards.filter(x=>x==='puzzle:forest')).toEqual(['puzzle:forest']);expect(won.owned).toEqual(initial.owned);
 await page.locator('#runeClose').click();await page.keyboard.press('w');await page.clock.runFor(100);expect((await save()).world.hero.y).toBeLessThan(388-20);expect(errors).toEqual([]);
});
