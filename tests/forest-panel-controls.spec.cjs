const {available,tapStandaloneJournal,tapMap}=require('./hud-test-helpers.cjs');
const {test,expect}=require('@playwright/test');

test('Journal et Carte : commandes actives, indices/focus préservés, repli manette inconnue',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 try{
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.simPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.simPad?[window.simPad]:[]})});
 await page.goto('/');await page.locator('#homePlay').tap();
 const cdp=await ctx.newCDPSession(page),right=await page.locator('#virtualJoystick').boundingBox();
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:right.x+right.width*.85,y:right.y+right.height/2}]});
 try{await expect(available(page)).toHaveCount(1)}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 await tapStandaloneJournal(page);
 const quest=page.locator('#questText'), hint=page.locator('#questHintText'), button=page.locator('#questHint');
 await expect(quest).toContainText('Carte : Grimoire → Carte');await expect(quest).toContainText('Joystick vers le bas');
 await button.tap();await expect(hint).toContainText('B · Saut');await expect(button).toContainText('plus précis');
 // Focus the existing hint control without generating a new command input.
 await button.focus();await page.keyboard.press('f');await expect(quest).toContainText('Carte : M');await expect(hint).toContainText('↑ ou Z (W)');await expect(button).toBeFocused();
 await page.evaluate(()=>window.simPad={id:'Generic standard (simulated)',index:0,mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))});
 // Trigger (ignored while in the menu) changes input without moving focus.
 await page.evaluate(()=>window.simPad.buttons[7].pressed=true);
 await expect(quest).toContainText('Menu → Carte');await expect(hint).toContainText('Bouton du bas');await expect(button).toBeFocused();await expect(button).toContainText('plus précis');
 await page.evaluate(()=>{window.simPad.mapping='';window.simPad.buttons[7].pressed=false;window.simPad.buttons[5].pressed=true});
 await expect(quest).toContainText('Manette non reconnue · M');await expect(hint).toContainText('Manette non reconnue');await expect(button).toBeFocused();
 await page.evaluate(()=>window.simPad=null);await expect(quest).toContainText('Carte : M');await expect(quest).not.toContainText('Manette non reconnue');await expect(hint).toContainText('↑ ou Z (W)');
 await button.tap();await expect(hint).toContainText('bibliothèque');await expect(button).toBeDisabled();
 await page.locator('#journalClose').tap();await tapMap(page);
 const chart=page.locator('#forestChart'),points=page.locator('#forestPoints'),stele=points.locator('[data-point="stele"]');
 await expect(chart).toContainText('porte (Joystick vers le bas)');await expect(points).toContainText('Noki à l’écran');await expect(stele).toContainText('Interagir / Examiner');
 const close=chart.getByRole('button',{name:'Fermer la carte'});await close.focus();await page.keyboard.press('f');await expect(chart).toContainText('porte (↓ ou S)');await expect(stele).toContainText('examiner (R)');await expect(close).toBeFocused();
 await page.evaluate(()=>window.simPad={id:'Generic standard (simulated)',index:0,mapping:'standard',axes:[0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===7}))});
 await expect(chart).toContainText('porte (Stick / croix vers le bas)');await expect(stele).toContainText('Bouton de droite');await expect(points).toContainText('Clic du stick gauche');await expect(close).toBeFocused();
 await page.evaluate(()=>window.simPad=null);await expect(stele).toContainText('examiner (R)');await expect(close).toBeFocused();await close.tap();expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
