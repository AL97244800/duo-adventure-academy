const {test,expect}=require('@playwright/test');
// Normal browser controls, fresh profile, no mode dev or save injection.
test('grottes : énigme de la goutte facultative, indices et gain unique',async({page})=>{
 test.setTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{Object.defineProperty(window,'AcademyForestArt',{configurable:true,set(api){Object.defineProperty(window,'AcademyForestArt',{configurable:true,value:{...api,draw(...args){window.lastForestArt={room:args[1],restored:args[3]};return api.draw(...args)}}})}})});
 await page.clock.install({time:new Date('2026-12-25T08:00:00Z')});await page.clock.pauseAt(new Date('2026-12-25T08:00:01Z'));await page.goto('/?autoplay=1');await page.clock.runFor(2000);await page.locator('canvas').first().focus();
 const hold=async(k,ms)=>{await page.keyboard.down(k);await page.clock.runFor(ms);await page.keyboard.up(k)};
 const observe=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 await hold('d',2000);await page.keyboard.down('d');await page.keyboard.press('w');await page.clock.runFor(1020);await page.keyboard.up('d');await hold('s',100);expect((await observe()).world.roomId).toBe('G');
 await hold('d',1600);await page.clock.runFor(900);let s=await observe();console.log('grottes arrivée',s.world.hero.x,s.world.hero.y);await hold('a',1600);await page.clock.runFor(700);s=await observe();console.log('fond',s.world.hero.x,s.world.hero.y);
 // The terminal is on the bottom floor, with unobstructed ground access.
 for(let i=0;i<40;i++){s=await observe();if(Math.abs(s.world.hero.x+13-8110)<45&&Math.abs(s.world.hero.y+32-875)<28)break;await hold(s.world.hero.x+13<8110?'d':'a',100);await page.clock.runFor(80)}
 await expect(page.locator('#runeInteract')).toContainText('Écho des racines');await expect(page.locator('#runeInteract')).toBeVisible();const before=await observe();expect(before.owned).toEqual([]);expect(await page.evaluate(()=>window.lastForestArt)).toEqual({room:'G',restored:false});expect(before.rewards).not.toContain('puzzle:forest:water');
 await page.keyboard.press('r');await expect(page.locator('#zoneTitle')).toHaveText('Écho des racines');const panel=page.locator('#zonePanel'),feedback=page.locator('#zoneFeedback');
 await panel.getByRole('button',{name:'Indice',exact:true}).click();await expect(feedback).toContainText('Indice 1');await panel.getByRole('button',{name:'Indice',exact:true}).click();await expect(feedback).toContainText('Indice 2');
 await panel.getByRole('button',{name:/Feuilles/}).click();await expect(feedback).toContainText('aucun objet ni pièce perdu');expect((await observe()).money).toBe(before.money);
 const solve=async()=>{for(const title of [/Pluie/,/Racines/,/Feuilles/])await panel.getByRole('button',{name:title}).click()};
 await solve();await expect(feedback).toContainText('+12 pièces');let won=await observe();expect(won.money).toBe(before.money+12);expect(won.rewards.filter(k=>k==='puzzle:forest:water')).toHaveLength(1);
 await panel.getByRole('button',{name:'Recommencer'}).click();await solve();await expect(feedback).toContainText('Déjà récompensé');expect((await observe()).money).toBe(won.money);
 await panel.getByRole('button',{name:'Retour',exact:true}).click();await page.clock.runFor(40);expect(await page.evaluate(()=>window.lastForestArt)).toEqual({room:'G',restored:true});await page.reload();await page.clock.runFor(250);expect(await page.evaluate(()=>window.lastForestArt)).toEqual({room:'G',restored:true});await page.locator('canvas').first().focus();await page.keyboard.press('r');await expect(panel).toBeVisible();await solve();await expect(feedback).toContainText('Déjà récompensé');expect((await observe()).money).toBe(won.money);await panel.getByRole('button',{name:'Retour',exact:true}).click();
 for(let i=0;i<60;i++){const h=(await observe()).world.hero;if(Math.abs(h.x+13-7588)<22&&Math.abs(h.y+32-875)<18)break;await hold(h.x+13>7588?'a':'d',100);await page.clock.runFor(40)}await hold('s',130);expect((await observe()).world.roomId).toBe('R');expect(errors).toEqual([]);
});
