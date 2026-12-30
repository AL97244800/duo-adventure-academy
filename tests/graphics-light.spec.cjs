const {test,expect}=require('@playwright/test');
test.setTimeout(90000);
test('Effets légers : moins de dessin décoratif, mouvement et jeu intacts, préférence locale',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.addInitScript(()=>{
  window.ornaments={ellipse:0,createRadialGradient:0,arc:0};
  for(const name of Object.keys(window.ornaments)){
   const original=CanvasRenderingContext2D.prototype[name];
   CanvasRenderingContext2D.prototype[name]=function(...args){
    if(this.canvas.closest?.('#duo11'))window.ornaments[name]++;
    return original.apply(this,args);
   };
  }
 });
 await page.clock.install({time:new Date('2026-12-30T08:00:00Z')});
 await page.clock.pauseAt(new Date('2026-12-30T08:00:01Z'));
 await page.goto('/?autoplay=1');await page.clock.runFor(950);
 const root=page.locator('#duo11'),canvas=page.locator('#duo11>canvas');
 const geometry=()=>canvas.evaluate(c=>({box:c.getBoundingClientRect().toJSON(),w:c.width,h:c.height}));
 const save=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 const scope=await geometry(),before=await save();
 expect(before.world.hero.y).toBe(388);
 await expect(root).toHaveAttribute('data-graphics','standard');
 await expect(root).toHaveAttribute('data-motion','standard');
 const measure=async()=>{
  await page.evaluate(()=>{for(const k in window.ornaments)window.ornaments[k]=0});
  await page.clock.runFor(400);
  return page.evaluate(()=>({...window.ornaments}));
 };
 const standard=await measure();
 await page.locator('#gameMenu').click();
 await page.locator('#homeGraphics').selectOption('light');
 await expect(root).toHaveAttribute('data-graphics','light');
 await expect(root).toHaveAttribute('data-motion','standard');
 await page.locator('#homePlay').click();await page.clock.runFor(50);
 const light=await measure();
 expect(standard.ellipse-light.ellipse).toBeGreaterThan(300);
 expect(standard.createRadialGradient-light.createRadialGradient).toBeGreaterThan(12);
 expect(await geometry()).toEqual(scope);
 const current=await save();
 expect(current.world.hero.x).toBe(before.world.hero.x);
 expect(current.world.hero.y).toBe(before.world.hero.y);
 expect(current.money).toEqual(before.money);expect(current.owned).toEqual(before.owned);expect(current.rewards).toEqual(before.rewards);
 expect(await page.evaluate(()=>localStorage.getItem('academy-graphics-v1'))).toBe('light');
 // Authentic controls and unique reward with lighter effects.
 await canvas.focus();await page.keyboard.down('d');await page.clock.runFor(200);await page.keyboard.up('d');await page.clock.runFor(50);
 await expect(page.locator('#runeInteract')).toBeVisible();await page.keyboard.press('r');
 await expect(page.locator('#runePanel')).toBeVisible();
 for(const name of ['lune','feuille','soleil'])await page.locator('#runeChoices').getByRole('button',{name,exact:true}).click();
 const won=await save();expect(won.money).toBe(before.money+10);expect(won.rewards.filter(x=>x==='puzzle:forest')).toEqual(['puzzle:forest']);
 await page.locator('#runeClose').click();await page.keyboard.press('w');await page.clock.runFor(100);
 expect((await save()).world.hero.y).toBeLessThan(368);
 await page.reload();await page.clock.runFor(50);
 await expect(root).toHaveAttribute('data-graphics','light');
 expect((await save()).money).toBe(won.money);
 await page.locator('#inventory').click();await page.locator('[data-grimoire-tab=settings]').click();
 await expect(page.locator('#homeGraphics')).toHaveValue('light');
 await page.locator('#homeMotion').selectOption('reduce');
 await expect(root).toHaveAttribute('data-motion','reduce');
 await page.locator('#homeGraphics').selectOption('standard');
 await expect(root).toHaveAttribute('data-graphics','standard');
 await expect(root).toHaveAttribute('data-motion','reduce');
 expect(await page.evaluate(()=>localStorage.getItem('academy-graphics-v1'))).toBe('standard');
 expect(await page.evaluate(()=>localStorage.getItem('academy-motion-v1'))).toBe('reduce');
 expect(errors).toEqual([]);
 console.log({standard,light});
});
test('Qualité graphique : valeur invalide / accès stockage refusé sans bloquer le jeu',async({browser})=>{
 const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 try{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.setItem('academy-graphics-v1','unexpected');
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){if(k==='academy-graphics-v1')throw Error('quota fictif');return set.call(this,k,v)};
 });
 await page.goto('/?autoplay=1');
 await expect(page.locator('#duo11')).toHaveAttribute('data-graphics','standard');
 await page.locator('#gameMenu').tap();
 await page.locator('#homeGraphics').selectOption('light');
 await expect(page.locator('#duo11')).toHaveAttribute('data-graphics','light');
 await expect(page.getByText('Stockage indisponible : pour cette session uniquement.',{exact:false})).toBeVisible();
 await page.locator('#homePlay').tap();
 await expect(page.locator('#virtualJoystick')).toBeVisible();
 await expect(page.locator('.touch-action-b')).toBeVisible();
 expect(errors).toEqual([]);
 }finally{await page.close()}
});
