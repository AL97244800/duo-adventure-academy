const {test,expect}=require('@playwright/test');
const shot=async(page,name)=>{if(process.env.CANOPY_CAPTURE)await page.locator('canvas').first().screenshot({path:process.env.CANOPY_CAPTURE+'-'+name+'.png'})};
// Fresh profile, ordinary keyboard/UI path; clock simulates frames, not human playtime.
test('canopée : trois balises facultatives, récompense unique et reprise',async({page})=>{
 test.setTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage,text=CanvasRenderingContext2D.prototype.fillText,seen=new WeakSet();window.beaconTiles=[];window.guardianNames=[];
  CanvasRenderingContext2D.prototype.drawImage=function(tile,...args){if(tile instanceof HTMLCanvasElement&&tile.width===64&&tile.height===76&&!seen.has(tile)){seen.add(tile);window.beaconTiles.push(tile.toDataURL())}return draw.call(this,tile,...args)};
  CanvasRenderingContext2D.prototype.fillText=function(t,...args){if(t==='Veilleur de la Canopée'||t==='Gardien des racines')window.guardianNames.push(t);return text.call(this,t,...args)};
 });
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


 const b=page.locator('#runeInteract');
 const sprites=()=>page.evaluate(()=>window.beaconTiles);
 const unlit=await sprites();expect(unlit).toHaveLength(3);expect(new Set(unlit).size).toBe(3);expect(await page.evaluate(()=>window.guardianNames)).toContain('Veilleur de la Canopée');expect(await page.evaluate(()=>window.guardianNames)).not.toContain('Gardien des racines');
 await jump(400);await run(600);await expect(b).toContainText('Aube');const initial=await state();await shot(page,'initial');
 await tap('r');expect((await state()).rewards).toContain('forest:beacon:aube');expect((await state()).money).toBe(initial.money);
 await tap('r');expect((await state()).money).toBe(initial.money);
 await jump(490);await run(600);await expect(b).toContainText('Vent');await tap('r');expect((await state()).rewards).toContain('forest:beacon:vent');
 const partial=await state();await shot(page,'partial');const partialArt=await sprites();expect(partialArt).toHaveLength(5);expect(new Set(partialArt).size).toBe(5);expect(partial.rewards.filter(k=>k.startsWith('forest:beacon:'))).toHaveLength(2);expect(partial.rewards).not.toContain('puzzle:forest:beacons');
 await page.reload();await run(250);await page.locator('canvas').first().focus();await expect(b).toContainText('Vent');
 const resumed=await state();expect(resumed.rewards).toContain('forest:beacon:aube');expect(resumed.rewards).toContain('forest:beacon:vent');expect(resumed.money).toBe(partial.money);expect(resumed.rewards).not.toContain('puzzle:forest:beacons');
 await jump(560);await run(600);await jump(200);await run(600);await expect(b).toContainText('Ciel');
 // Mobile portrait viewport with CDP touch enabled, using the same contextual button.
 const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});await page.setViewportSize({width:390,height:844});await run(60);
 const rect=await b.boundingBox();expect(rect.height).toBeGreaterThanOrEqual(44);expect(rect.x+rect.width).toBeLessThanOrEqual(391);
 const before=await state();expect(before.rewards).not.toContain('puzzle:forest:beacons');
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height/2}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await run(60);const won=await state();await shot(page,'restored');
 await page.locator('canvas').first().focus();
 expect(won.rewards.filter(k=>k==='puzzle:forest:beacons')).toHaveLength(1);expect(won.money).toBe(before.money+10);expect(won.owned).toEqual(['jump']);
 await tap('r');expect((await state()).money).toBe(won.money);
 await page.reload();await run(250);await page.locator('canvas').first().focus();await expect(b).toContainText('Ciel');
 await tap('r');const restored=await state();const restoredArt=await sprites();expect(restoredArt).toHaveLength(3);expect(new Set(restoredArt).size).toBe(3);expect(restored.money).toBe(won.money);expect(restored.rewards.filter(k=>k.startsWith('forest:beacon:'))).toHaveLength(3);expect(errors).toEqual([]);
});
