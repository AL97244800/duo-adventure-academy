const {test,expect}=require('@playwright/test');
if(process.env.D50_CHROME_STABLE==='1')test.use({channel:'chrome'});
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-03',key='academy-preview:'+ns+':play:academy-game04',sentinel='academy-game04',html=renderPreview({namespace:ns});
const boot=async page=>{
 await page.route('**/*',r=>r.request().url().endsWith('/d50.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.abort());
 await page.addInitScript(({key,sentinel})=>{
  if(!localStorage.getItem(sentinel))localStorage.setItem(sentinel,'FICTIVE SOURCE INTACTE');
  const raw=sessionStorage.getItem('d50-fictif-setup');if(raw){sessionStorage.removeItem('d50-fictif-setup');localStorage.setItem(key,raw)}
  window.d50DeathLabels=[];const old=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(text,...rest){if(/LE HÉROS EST ÉLIMINÉ|Retour dans \d+ secondes/u.test(text))window.d50DeathLabels.push(text);return old.call(this,text,...rest)};
 },{key,sentinel});
 await page.clock.install({time:new Date('2027-01-01T14:00:00Z')});
 await page.goto('/d50.html');await page.locator('#homePlay').click();await page.clock.runFor(500);
};
const observe=page=>page.evaluate(k=>{
 window.dispatchEvent(new Event('pagehide'));
 return JSON.parse(localStorage.getItem(k));
},key);
const fields=s=>Object.fromEntries(['money','owned','ore','art','forged','credited','rewards','history','jan15State','study35State','context42State','diagnostic42State'].map(k=>[k,s[k]]));
const phase=async page=>({status:await page.locator('#message').getAttribute('data-context-kind'),visible:await page.locator('#message').getAttribute('data-context-visible'),text:await page.locator('#message').textContent(),hud:await page.locator('#h0').textContent()});
async function verifyAlive(page,expected){
 let s=await observe(page);expect(s.world.hero.hp).toBe(100);expect(s.world.hero.dead).toBe(0);
 let p=await phase(page);expect(p.status).toBe(null);expect(p.hud).toContain('100 / 100 PV');expect(p.text).not.toMatch(/éliminé|reprise dans|retour dans \d+ s\.|Courage, on recommence/u);
 if(expected)expect(fields(s)).toEqual(expected);
 await page.evaluate(()=>window.d50DeathLabels=[]);await page.clock.runFor(200);expect(await page.evaluate(()=>window.d50DeathLabels)).toEqual([]);
 return s;
}
async function waitDeath(page){
 for(let i=0;i<30;i++){const s=await observe(page);if(s.world.hero.dead>0){const p=await phase(page);expect(s.world.hero.hp).toBe(0);expect(p.status).toBe('death');expect(p.visible).toBe('true');expect(p.text).toContain('éliminé');expect(p.hud).toContain('Retour');return s;}await page.clock.runFor(100);}
 throw Error('Aucun décès par simulation.');
}
async function waitRespawn(page,expected){
 for(let i=0;i<45;i++){const s=await observe(page);if(s.world.hero.dead===0)return verifyAlive(page,expected);await page.clock.runFor(100);}
 throw Error('Réapparition non observée.');
}
async function seedGap(page,health=1,checkpoint=[570,388]){
 // Fictive synthetic low health/position, using the actual world snapshot;
 // death, countdown, repeated falls and recovery use the real simulation.
 const seed=await page.evaluate(({key,health,checkpoint})=>{
  const s=JSON.parse(localStorage.getItem(key));Object.assign(s.world.hero,{x:619,y:440,checkpoint,vx:0,vy:0,ground:false,onIndex:-1,safe:0,hp:health,dead:0});
  s.owned=['jump'];s.ore={Fer:4};s.forged=['iron'];sessionStorage.setItem('d50-fictif-setup',JSON.stringify(s));return s;
 },{key,health,checkpoint});
 await page.reload();await page.locator('#homePlay').click();await page.clock.runFor(300);return seed;
}
async function fall(page){
 // Walk from the saved cliff-edge checkpoint across the small gap and
 // release before the next platform; real gravity and force-damage.
 await page.locator('canvas').first().focus();
 await page.keyboard.down('d');await page.clock.runFor(250);await page.keyboard.up('d');await page.clock.runFor(1300);
 return observe(page);
}
test('D50 : décès réel, pause/reload pendant compte à rebours, deux décès consécutifs sans injection, sauvegarde pédagogique intacte',async({page},info)=>{
 test.setTimeout(120000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:1365,height:632});await boot(page);
 // Record a genuine fictive academic success through the game.
 await page.locator('#noki').click();await page.locator('#study35Activities [data-study35=practice]').click();
 const answer=await page.evaluate(()=>AcademySchool.cards.find(c=>c.id===document.querySelector('#schoolQuestion').dataset.cardId).a);
 await page.locator('#schoolAnswer').fill(answer);await page.locator('#schoolValidate').click();await expect(page.locator('#schoolFeedback')).toContainText('Bravo');
 await page.locator('#schoolClose').click();await page.clock.runFor(100);
 const seed=await seedGap(page),expected=fields(seed);expect(Object.keys(seed.history).length).toBeGreaterThan(0);
 let dead=await waitDeath(page);await page.screenshot({path:info.outputPath('mort.png')});
 // While paused, actual simulation ticks and dead counter must not progress.
 await page.locator('#gameMenu').click();const paused=await observe(page);await page.clock.runFor(5000);const still=await observe(page);
 expect(still.world.hero.dead).toBe(paused.world.hero.dead);expect(still.world.hero.hp).toBe(0);
 await page.locator('#homePlay').click();await page.clock.runFor(200);dead=await observe(page);expect(dead.world.hero.dead).toBeGreaterThan(0);
 // Reload a genuine in-progress death snapshot. Timer must resume and message
 // must still match dead state, not the old wall-clock expiry.
 await page.reload();await page.locator('#homePlay').click();await page.clock.runFor(100);await waitDeath(page);
 await waitRespawn(page,expected);await page.screenshot({path:info.outputPath('repris.png')});
 // Four real falls from the checkpoint drain the restored HP; repeat on the
 // same browser page (no writes of HP or world geometry after initial seed).
 let deaths=0,falls=0;
 while(deaths<2&&falls<14){
  const before=await observe(page);const s=await fall(page);falls++;
  if(s.world.hero.dead){await waitDeath(page);await waitRespawn(page,expected);deaths++;}
  else {expect(s.world.hero.hp).toBeLessThan(before.world.hero.hp);expect((await phase(page)).status).toBe(null);}
 }
 expect(deaths).toBe(2);expect(falls).toBeGreaterThanOrEqual(8);
 const after=await verifyAlive(page,expected);expect(after.world.mode).toBe('play');
 expect(await page.evaluate(k=>localStorage.getItem(k),sentinel)).toBe('FICTIVE SOURCE INTACTE');expect(errors).toEqual([]);
 console.log('D50 '+info.project.name+' : 3 décès réels dont 2 consécutifs sans injection après fixture ; '+falls+' chutes ; pause/reload ; acquis et sentinelle inchangés.');
});
test('D50 : reprendre le niveau pendant un décès ne transporte pas son statut à la nouvelle partie du monde',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await boot(page);const seed=await seedGap(page),expected=fields(seed);await waitDeath(page);
 // The existing explicit restart confirmation is required. This only uses a
 // fictitious profile. Programmatically activate the normal handler because
 // the legacy desktop toolbar may hide the restart control.
 page.once('dialog',d=>d.accept());await page.locator('#reset').evaluate(el=>el.click());await page.clock.runFor(100);
 await verifyAlive(page,expected);expect(await page.evaluate(k=>localStorage.getItem(k),sentinel)).toBe('FICTIVE SOURCE INTACTE');expect(errors).toEqual([]);
});
