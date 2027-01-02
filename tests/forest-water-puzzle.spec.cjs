const {tapExamine}=require('./hud-test-helpers.cjs');
const {test,expect}=require('@playwright/test');
// Normal browser controls, fresh profile, no mode dev or save injection.
test('grottes : énigme de la goutte facultative, indices et gain unique',async({page})=>{
 test.setTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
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
 // Lecture facultative de l'inscription par navigation clavier réelle. Ne doit pas
 // changer la récompense, les acquis scolaires, ni effacer les signes déjà choisis.
 await panel.getByRole('button',{name:/Pluie/}).click();await expect(feedback).toContainText('1/3 signes');
 await panel.getByRole('button',{name:'Restaurer les mots (facultatif)'}).focus();await page.keyboard.press('Enter');
 await expect(page.locator('#zoneQuestion')).toHaveText('La pluie ___.');await expect(panel.getByRole('button',{name:'descendent',exact:true})).toBeFocused();
 await page.keyboard.press('Enter');await expect(feedback).toContainText('Réessaie');await expect(page.locator('#zoneQuestion')).toHaveText('La pluie ___.');
 await page.keyboard.press('Tab');await expect(panel.getByRole('button',{name:'descend',exact:true})).toBeFocused();await page.keyboard.press('Enter');await expect(feedback).toContainText('Elle descend');
 await panel.getByRole('button',{name:'Indice de Noki'}).click();await expect(feedback).toContainText('elles');await panel.getByRole('button',{name:'boivent',exact:true}).click();await expect(feedback).toContainText('Elles boivent');
 await panel.getByRole('button',{name:'grandissent',exact:true}).click();await expect(feedback).toContainText('Le verbe s’accorde');await expect(panel.getByLabel('3 inscriptions restaurées sur 3')).toBeVisible();
 await expect(panel).toContainText('La pluie descend. Les racines boivent l’eau. Les feuilles grandissent.');
 await panel.getByRole('button',{name:'Revenir aux trois signes'}).click();await expect(feedback).toContainText('1/3 signes');
 let afterWords=await observe();expect(afterWords.money).toBe(before.money);expect(afterWords.history).toEqual(before.history);expect(afterWords.owned).toEqual(before.owned);expect(afterWords.rewards).toEqual(before.rewards);
 await panel.getByRole('button',{name:'Recommencer'}).click();
 await panel.getByRole('button',{name:'Indice',exact:true}).click();await expect(feedback).toContainText('Indice 1');await panel.getByRole('button',{name:'Indice',exact:true}).click();await expect(feedback).toContainText('Indice 2');
 await panel.getByRole('button',{name:/Feuilles/}).click();await expect(feedback).toContainText('aucun objet ni pièce perdu');expect((await observe()).money).toBe(before.money);
 const solve=async()=>{for(const title of [/Pluie/,/Racines/,/Feuilles/])await panel.getByRole('button',{name:title}).click()};
 await solve();await expect(feedback).toContainText('+12 pièces');let won=await observe();expect(won.money).toBe(before.money+12);expect(won.rewards.filter(k=>k==='puzzle:forest:water')).toHaveLength(1);
 await panel.getByRole('button',{name:'Recommencer'}).click();await solve();await expect(feedback).toContainText('Déjà récompensé');expect((await observe()).money).toBe(won.money);
 await panel.getByRole('button',{name:'Retour',exact:true}).click();await page.clock.runFor(40);expect(await page.evaluate(()=>window.lastForestArt)).toEqual({room:'G',restored:true});await page.reload();await page.clock.runFor(250);expect(await page.evaluate(()=>window.lastForestArt)).toEqual({room:'G',restored:true});await page.locator('canvas').first().focus();await page.keyboard.press('r');await expect(panel).toBeVisible();await expect(panel.getByRole('button',{name:'Restaurer les mots (facultatif)'})).toBeVisible();await solve();await expect(feedback).toContainText('Déjà récompensé');expect((await observe()).money).toBe(won.money);await panel.getByRole('button',{name:'Retour',exact:true}).click();
 for(let i=0;i<60;i++){const h=(await observe()).world.hero;if(Math.abs(h.x+13-7588)<22&&Math.abs(h.y+32-875)<18)break;await hold(h.x+13>7588?'a':'d',100);await page.clock.runFor(40)}await hold('s',130);expect((await observe()).world.roomId).toBe('R');expect(errors).toEqual([]);
});

// Device emulation only: movement via supported keyboard, touch for terminal and
// every modal action. No fixture or dev state is used for the room.
test('grottes : inscription facultative sur mobile paysage puis portrait',async({browser})=>{
 test.setTimeout(90000);const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 try{
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.clock.install({time:new Date('2026-12-25T08:00:00Z')});await page.clock.pauseAt(new Date('2026-12-25T08:00:01Z'));await page.goto('/?autoplay=1');await page.clock.runFor(2000);await page.locator('canvas').first().focus();
 const hold=async(k,ms)=>{await page.keyboard.down(k);await page.clock.runFor(ms);await page.keyboard.up(k)};
 const observe=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 await hold('d',2000);await page.keyboard.down('d');await page.keyboard.press('w');await page.clock.runFor(1020);await page.keyboard.up('d');await hold('s',100);expect((await observe()).world.roomId).toBe('G');
 await hold('d',1600);await page.clock.runFor(900);await hold('a',1600);await page.clock.runFor(700);
 for(let i=0;i<40;i++){const s=await observe();if(Math.abs(s.world.hero.x+13-8110)<45&&Math.abs(s.world.hero.y+32-875)<28)break;await hold(s.world.hero.x+13<8110?'d':'a',100);await page.clock.runFor(80)}
 await expect(page.locator('#runeInteract')).toContainText('Écho des racines');const before=await observe();
 await tapExamine(page);const panel=page.locator('#zonePanel'),feedback=page.locator('#zoneFeedback');await expect(panel).toBeVisible();
 await panel.getByRole('button',{name:'Restaurer les mots (facultatif)'}).tap();const option=panel.getByRole('button',{name:'descend',exact:true});
 const size=await option.boundingBox();expect(size.height).toBeGreaterThanOrEqual(44);expect(size.width).toBeGreaterThanOrEqual(44);
 await panel.getByRole('button',{name:'descendent',exact:true}).tap();await expect(feedback).toContainText('Réessaie');await option.tap();
 await page.setViewportSize({width:390,height:844});await page.clock.runFor(100);await panel.getByRole('button',{name:'boivent',exact:true}).tap();
 await panel.getByRole('button',{name:'grandissent',exact:true}).tap();await expect(panel.getByLabel('3 inscriptions restaurées sur 3')).toBeVisible();
 await panel.getByRole('button',{name:'Revenir aux trois signes'}).tap();await expect(feedback).toContainText('0/3 signes');const after=await observe();expect(after.money).toBe(before.money);expect(after.rewards).toEqual(before.rewards);expect(after.history).toEqual(before.history);
 await expect(panel.getByRole('button',{name:'Restaurer les mots (facultatif)'})).toHaveCount(0);
 await panel.getByRole('button',{name:'Rejouer les mots restaurés'}).tap();await panel.getByRole('button',{name:'Retour',exact:true}).tap();await expect(panel).toBeHidden();
 await page.clock.runFor(40);await tapExamine(page);for(const title of [/Pluie/,/Racines/,/Feuilles/])await panel.getByRole('button',{name:title}).tap();
 await expect(feedback).toContainText('+12 pièces');const won=await observe();expect(won.money).toBe(before.money+12);expect(won.rewards.filter(k=>k==='puzzle:forest:water')).toHaveLength(1);expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
