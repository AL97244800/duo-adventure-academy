const {tapExamine}=require('./hud-test-helpers.cjs');
const {test, expect}=require('@playwright/test');
for(const [width,height] of [[667,375],[568,320]]){
 test('Écho : inscription et retour en '+width+'x'+height,async({browser})=>{
  test.setTimeout(90000);
  const c=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  try{
   await p.clock.install({time:new Date('2026-12-25T08:00:00Z')});
   await p.clock.pauseAt(new Date('2026-12-25T08:00:01Z'));
   await p.goto('/?autoplay=1');await p.clock.runFor(2000);await p.locator('canvas').first().focus();
   const hold=async(k,ms)=>{await p.keyboard.down(k);await p.clock.runFor(ms);await p.keyboard.up(k)};
   const read=()=>p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
   await hold('d',2000);await p.keyboard.down('d');await p.keyboard.press('w');await p.clock.runFor(1020);await p.keyboard.up('d');await hold('s',100);expect((await read()).world.roomId).toBe('G');
   await hold('d',1600);await p.clock.runFor(900);await hold('a',1600);await p.clock.runFor(700);
   for(let i=0;i<40;i++){const s=await read();if(Math.abs(s.world.hero.x+13-8110)<45&&Math.abs(s.world.hero.y+32-875)<28)break;await hold(s.world.hero.x+13<8110?'d':'a',100);await p.clock.runFor(80)}
   await expect(p.locator('#runeInteract')).toContainText('Écho des racines');
   const start=await read();
   await tapExamine(p);
   const panel=p.locator('#zonePanel'), feedback=p.locator('#zoneFeedback'),section=panel.locator('section');
   const mesure=async(label)=>console.log(width,label,await section.evaluate(s=>({top:s.scrollTop,height:s.clientHeight,scroll:s.scrollHeight,question:document.querySelector('#zoneQuestion').getBoundingClientRect().toJSON(),feedback:document.querySelector('#zoneFeedback').getBoundingClientRect().toJSON(),close:document.querySelector('#zoneClose').getBoundingClientRect().toJSON()})));
   const visible=(sel)=>p.locator(sel).evaluate(e=>{const r=e.getBoundingClientRect(),s=e.closest('section').getBoundingClientRect();return r.top>=Math.max(s.top,0)-1&&r.bottom<=Math.min(s.bottom,innerHeight)+1});
   const checkVisible=async()=>{expect(await visible('#zoneQuestion')).toBe(true);expect(await visible('#zoneFeedback')).toBe(true);expect(await visible('#zoneClose')).toBe(true)};
   const button=(name)=>panel.getByRole('button',{name,exact:true});
   const tap=async(name)=>{const b=button(name);await b.scrollIntoViewIfNeeded();const box=await b.boundingBox();expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);expect(await b.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);await b.tap()};
   await mesure('start');await checkVisible();
   await panel.getByRole('button',{name:/Pluie/}).tap();
   await tap('Restaurer les mots (facultatif)');await expect(p.locator('#zoneQuestion')).toContainText('La pluie');
   await mesure('word');await checkVisible();
   await tap('descendent');await expect(feedback).toContainText('Réessaie');await tap('Indice de Noki');await expect(feedback).toContainText('singulier');
   await mesure('hint');await checkVisible();
   await tap('descend');
   if(width===568){await p.setViewportSize({width:320,height:568});await p.clock.runFor(100);await expect(p.locator('#zoneQuestion')).toContainText('Les racines');await p.setViewportSize({width,height});await p.clock.runFor(100);await checkVisible()}
   await tap('boivent');await tap('grandissent');await expect(panel.getByLabel('3 inscriptions restaurées sur 3')).toBeVisible();
   await mesure('done');await checkVisible();
   await tap('Revenir aux trois signes');await expect(feedback).toContainText('1/3');await checkVisible();
   const middle=await read();for(const k of ['money','rewards','history','owned'])expect(middle[k]).toEqual(start[k]);
   for(const name of [/Racines/,/Feuilles/])await panel.getByRole('button',{name}).tap();
   await expect(feedback).toContainText('+12 pièces');await checkVisible();const won=await read();expect(won.money).toBe(start.money+12);
   await button('Retour').tap();await expect(panel).toBeHidden();await p.clock.runFor(30);
   await tapExamine(p);await tap('Restaurer les mots (facultatif)');await tap('descend');await tap('Revenir aux trois signes');await expect(feedback).toContainText('déjà');
   expect((await read()).money).toBe(won.money);
   await button('Retour').tap();await expect(panel).toBeHidden();expect(errors).toEqual([]);
  }finally{await c.close()}
 });
}
