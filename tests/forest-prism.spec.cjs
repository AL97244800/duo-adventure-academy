const {test,expect}=require('@playwright/test');
// Fresh profile, ordinary keyboard/UI path; clock simulates frames, not human playtime.
test('sanctuaire : prisme logique facultatif, récompense unique et retour libre',async({page})=>{
 test.setTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install({time:new Date('2026-12-24T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-24T12:00:01Z'));await page.goto('/?autoplay=1');await page.clock.runFor(2000);await page.locator('canvas').first().focus();
 const run=ms=>page.clock.runFor(ms),hold=async(k,ms)=>{await page.keyboard.down(k);await run(ms);await page.keyboard.up(k)},tap=async(k)=>{await page.keyboard.press(k);await run(20)};
 const state=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 const jump=async(ms,k='d')=>{await page.keyboard.down(k);await tap('w');await run(ms);await page.keyboard.up(k)};
 await hold('d',2000);await jump(1000);await hold('s',100);
 await hold('d',1600);await run(900);await hold('a',1600);await run(700);await hold('s',130);
 await page.clock.resume();await page.locator('#journal').click();await page.locator('#questAction').click();
 let count=0;for(;count<12;count++){const card=await page.evaluate(()=>{const v=document.querySelector('#schoolQuestion .cueVerb strong')?.textContent,t=document.querySelector('#schoolQuestion .cueTense strong')?.textContent,p=document.querySelector('#schoolQuestion .cuePerson strong')?.textContent;return AcademySchool.cards.find(c=>{const [a,b,d]=c.prompt.split(' · ');return a===v&&b===t&&d?.replace(/\s*\(.*\)$/,'')===p})});await page.locator('#schoolAnswer').fill(card.a);await page.locator('#schoolValidate').click();if((await page.locator('#masteryStatus').innerText()).includes('Objectif d’entraînement atteint'))break;await page.locator('#schoolValidate').click();}
 await page.locator('#schoolClose').click();await page.locator('#journal').click();await page.locator('#questAction').click();await page.locator('[data-buy="jump"]').click();await page.locator('#leave').click();
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+100));
 await jump(850);await jump(950);await hold('d',600);await jump(900);await hold('d',800);await hold('d',1300);await run(500);
 await page.keyboard.down('d');await tap('w');await run(390);await tap('w');await run(1150);await page.keyboard.up('d');
 await page.keyboard.down('d');await tap('w');await run(220);await page.keyboard.up('d');await run(1000);await hold('s',100);expect((await state()).world.roomId).toBe('H');


 await hold('d',350);await run(900);await hold('a',350);await run(300);await hold('s',100);expect((await state()).world.roomId).toBe('C');
 await hold('d',2400);await run(700);await hold('a',400);await run(100);await hold('s',100);expect((await state()).world.roomId).toBe('S');
 // Walk under the platforms via ordinary inputs; no puzzle/key reward fabricated.
 await hold('d',1050);let st=await state();expect(st.rewards).not.toContain('forest:gate:opened');
 for(let i=0;i<30;i++){st=await state();if(Math.abs(st.world.hero.x+13-9600)<25)break;await hold(st.world.hero.x+13<9600?'d':'a',100);await run(80)}
 await expect(page.locator('#runeInteract')).toContainText('Prisme');let before=await state();expect(before.rewards).not.toContain('puzzle:forest:prism');
 await tap('r');await expect(page.locator('#zoneTitle')).toHaveText('Prisme du souvenir');const panel=page.locator('#zonePanel'),feedback=page.locator('#zoneFeedback');
 await panel.getByRole('button',{name:'Vérifier le chemin'}).click();await expect(feedback).toContainText('aucun objet ni pièce perdu');expect((await state()).money).toBe(before.money);
 await panel.getByRole('button',{name:'Indice',exact:true}).click();await expect(feedback).toContainText('Indice 1');await panel.getByRole('button',{name:'Indice',exact:true}).click();await expect(feedback).toContainText('Indice 2');
 const solve=async()=>{for(const [i,t] of [[1,1],[2,3],[3,0],[4,1]])for(let j=0;j<t;j++)await panel.getByRole('button',{name:new RegExp('^Dalle '+i+' :')}).click();await panel.getByRole('button',{name:'Vérifier le chemin'}).click()};
 await solve();await expect(feedback).toContainText('+12 pièces');expect(await panel.locator('svg path[stroke="#f5cc65"]').count()).toBe(9);const won=await state();expect(won.money).toBe(before.money+12);expect(won.rewards.filter(k=>k==='puzzle:forest:prism')).toHaveLength(1);expect(won.rewards).not.toContain('forest:gate:opened');
 await page.setViewportSize({width:390,height:844});await run(60);const tiles=panel.getByRole('button',{name:/^Dalle /});for(let i=0;i<4;i++){const box=await tiles.nth(i).boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x+box.width).toBeLessThanOrEqual(391)}await panel.getByRole('button',{name:'Recommencer'}).click();await solve();await expect(feedback).toContainText('Déjà récompensé');expect((await state()).money).toBe(won.money);
 await panel.getByRole('button',{name:'Retour',exact:true}).click();await page.reload();await run(250);await page.locator('canvas').first().focus();await tap('r');await expect(panel).toBeVisible();await solve();await expect(feedback).toContainText('Déjà récompensé');expect((await state()).money).toBe(won.money);await panel.getByRole('button',{name:'Retour',exact:true}).click();
 for(let i=0;i<45;i++){const h=(await state()).world.hero;if(Math.abs(h.x+13-9188)<22&&Math.abs(h.y+32-420)<18)break;await hold(h.x+13>9188?'a':'d',100);await run(80)}await hold('s',130);expect((await state()).world.roomId).toBe('C');expect(errors).toEqual([]);
});
