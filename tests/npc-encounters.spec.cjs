const {test,expect}=require('@playwright/test');
async function observe(page){return page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))})}
async function start(page,fixture){
 if(fixture)await page.addInitScript(f=>{if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04',JSON.stringify(f))},fixture);
 await page.clock.install({time:new Date('2026-12-28T15:00:00Z')});await page.goto('/?autoplay=1');await page.clock.runFor(1900);await page.locator('canvas').first().focus();
}
async function hold(page,key,ms){await page.keyboard.down(key);await page.clock.runFor(ms);await page.keyboard.up(key);await page.clock.runFor(20)}
async function walkToLys(page){for(let i=0;i<60;i++){let p=(await observe(page)).world.hero;if(Math.abs(p.x+13-240)<15)return;await hold(page,p.x+13<240?'d':'a',40)}throw Error('Lys non atteinte')}
test('Lys facultative : départ par commandes normales, indice journal, pas de prime sans relique',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await start(page);
 await hold(page,'d',230);await hold(page,'s',60);expect((await observe(page)).rewards).not.toContain('quest:0:started');
 await walkToLys(page);const before=await observe(page);await hold(page,'s',60);let s=await observe(page);expect(s.rewards).toContain('quest:0:started');expect(s.rewards).not.toContain('quest:0:done');expect(s.money).toBe(before.money);
 await hold(page,'s',60);expect((await observe(page)).money).toBe(before.money);
 await page.locator('#journal').click();await expect(page.locator('#questText')).toContainText('Lys');await expect(page.locator('#questText')).toContainText('30 pièces');await page.locator('#journalClose').click();
 await page.reload();await page.clock.runFor(300);expect((await observe(page)).rewards).toContain('quest:0:started');expect(errors).toEqual([]);
});
test('retour ancien de Canopée : 30 pièces uniques, preuve de récompense conservée après reload',async({page})=>{
 const fixture={schema:2,level:0,money:41,difficulty:'expert',history:{},ore:{},art:{},forged:[],owned:['jump'],credited:[],rewards:['quest:0:started','branch:0:0:relic']};
 await start(page,fixture);await walkToLys(page);const before=await observe(page);await hold(page,'s',60);const s=await observe(page);expect(s.rewards).toContain('quest:0:done');expect(s.rewards).toContain('branch:0:0:relic');expect(s.money).toBe(before.money+30);await hold(page,'s',60);expect((await observe(page)).money).toBe(s.money);
 await page.reload();await page.clock.runFor(300);await walkToLys(page);await hold(page,'s',60);const reloaded=await observe(page);expect(reloaded.money).toBe(s.money);expect(reloaded.rewards).toContain('quest:0:done');expect(reloaded.owned).toEqual(['jump']);
});
test('Lys : aucune étiquette au départ, une interaction textuelle proche, disparaît en repartant',async({page})=>{
 await page.addInitScript(()=>{window.lysLabels=[];const prior=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,...a){if(this.canvas.width===800&&this.canvas.height===460&&typeof t==='string'&&t.includes('Lys'))window.lysLabels.push(t);return prior.call(this,t,...a)}});
 await start(page);expect(await page.evaluate(()=>window.lysLabels)).toEqual([]);
 await walkToLys(page);await page.clock.runFor(100);expect(await page.evaluate(()=>window.lysLabels)).toContain('Bas · Parler à Lys');
 await hold(page,'d',310);await page.evaluate(()=>window.lysLabels=[]);await page.clock.runFor(120);expect(await page.evaluate(()=>window.lysLabels)).toEqual([]);
});
