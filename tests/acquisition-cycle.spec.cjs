const {test,expect}=require('@playwright/test');
const save=page=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
test('Cristal : achat réel, entraînement volontaire en vol, acquisition conservée',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 // Fixer l'horloge navigateur avant toute initialisation : les temps de
 // chargement sous CI ne doivent pas faire avancer le monde ou l'invitation.
 await page.clock.install({time:new Date('2026-12-29T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-29T12:00:01Z'));await page.goto('/?autoplay=1');await page.clock.runFor(450);
 // Profil fictif de reprise : la totalité du futur simple être/avoir a été
 // travaillée. Le test ne prétend pas démontrer une maîtrise scolaire.
 const trained=await page.evaluate(()=>{
  window.dispatchEvent(new Event('pagehide'));
  const state=JSON.parse(localStorage.getItem('academy-game04'));
  state.history=Object.fromEntries(AcademySchool.cards.filter(c=>['être','avoir'].includes(c.verb)&&c.id.includes('|futur simple|')).map(c=>[c.id,{ok:true,tries:1,independent:true}]));state.money=40;return state;
 });
 expect(Object.keys(trained.history).length).toBeGreaterThanOrEqual(10);
 await page.evaluate(state=>sessionStorage.setItem('test-cycle-training',JSON.stringify(state)),trained);
 await page.addInitScript(()=>{const s=sessionStorage.getItem('test-cycle-training');if(s){sessionStorage.removeItem('test-cycle-training');localStorage.setItem('academy-game04',s)}});
 await page.reload();await page.clock.runFor(550);
 const resumed=await save(page);expect(resumed.level).toBe(0);expect(resumed.world.roomId).toBe('A');expect(resumed.world.mode).toBe('play');expect(resumed.world.hero.dead).toBe(0);expect(resumed.world.hero.ground).toBe(true);
 await page.keyboard.press('b');
 await expect(page.locator('[data-buy="dash"]')).toBeEnabled();await page.locator('[data-buy="dash"]').click();
 const notice=page.locator('#dashAcquiredNotice');await expect(notice).toContainText('futur simple');await expect(notice).toContainText('ruée est maintenant renforcée');await expect(notice.locator('[data-dash-controls]')).toContainText('G');
 await page.locator('#dashPractice').click();await expect(page.locator('#store')).toBeHidden();
 const returned=await save(page);expect(returned.level).toBe(0);expect(returned.world.roomId).toBe('A');expect(returned.world.hero.x).toBe(resumed.world.hero.x);expect(returned.world.tick).toBe(resumed.world.tick);
 await page.clock.runFor(600);expect((await save(page)).world.tick).toBeGreaterThan(resumed.world.tick);
 const tip=page.locator('#keyboardHint'),msg=page.locator('#message');await expect(tip).toHaveAttribute('data-step','dash');
 await page.keyboard.down('g');await page.clock.runFor(120);await page.keyboard.up('g');await expect(tip).toHaveAttribute('data-step','dash');await expect(msg).not.toContainText('Ruée en plein vol réussie');
 await page.clock.runFor(2000);await page.keyboard.down('w');await page.clock.runFor(90);await page.keyboard.up('w');await page.keyboard.down('g');await page.clock.runFor(120);await page.keyboard.up('g');
 await expect(msg).toContainText('Ruée en plein vol réussie');await expect(tip).not.toHaveAttribute('data-step','dash');
 let state=await save(page);expect(state.money).toBe(22);expect(state.owned).toContain('dash');expect(state.history).toEqual(trained.history);
 await page.reload();await page.clock.runFor(300);await expect(tip).not.toHaveAttribute('data-step','dash');
 await page.keyboard.press('i');await page.locator('[data-grimoire-tab="powers"]').click();await expect(page.locator('#grimoireDashState')).toHaveText('Acquis ✓');
 expect((await save(page)).owned).toContain('dash');expect(errors).toEqual([]);
});

test('désert : pratique du Cristal réellement proposée dans le HUD commun, puis ruée aérienne',async({page})=>{
 test.setTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install({time:new Date('2026-12-29T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-29T12:00:01Z'));await page.goto('/?autoplay=1');await page.clock.runFor(450);
 // Reprise fictive niveau 2, pouvoir déjà acquis (pas une preuve de formation).
 const state=await save(page);state.rewards.push('cleared:0','visited:1');state.level=1;state.owned=['jump','dash'];state.money=40;delete state.world;
 await page.evaluate(f=>sessionStorage.setItem('test-dash-desert',JSON.stringify(f)),state);await page.addInitScript(()=>{const s=sessionStorage.getItem('test-dash-desert');if(s){sessionStorage.removeItem('test-dash-desert');localStorage.setItem('academy-game04',s)}});
 await page.reload();await page.clock.runFor(550);await page.keyboard.press('i');await page.locator('[data-grimoire-tab="powers"]').click();
 await expect(page.locator('#grimoireDashState')).toHaveText('Acquis ✓');await page.locator('#grimoireDash').getByRole('button',{name:'Reprendre le jeu et essayer'}).click();
 await page.clock.runFor(1000);const hint=page.locator('#keyboardHint');await expect(hint).toHaveAttribute('data-step','dash');await expect(hint).toHaveAttribute('data-context-visible','true');await expect(hint).toContainText('Cristal');
 await page.keyboard.down('w');await page.clock.runFor(90);await page.keyboard.up('w');await page.keyboard.down('g');await page.clock.runFor(120);await page.keyboard.up('g');
 await expect(page.locator('#message')).toContainText('Ruée en plein vol réussie');await expect(hint).not.toHaveAttribute('data-step','dash');
 const after=await save(page);expect(after.owned).toEqual(['jump','dash']);expect(after.money).toBe(40);expect(after.history).toEqual(state.history);expect(errors).toEqual([]);
});
