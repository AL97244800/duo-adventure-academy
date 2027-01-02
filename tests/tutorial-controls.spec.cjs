const {available}=require('./hud-test-helpers.cjs');
const {test,expect}=require('@playwright/test');
const hint='#keyboardHint';
test('Clairière interactive : actions réelles, stèle, aide facultative et reprise',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install({time:new Date(2026,11,29,12)});await page.clock.pauseAt(new Date(2026,11,29,12,0,1));await page.goto('/');await page.locator('#homePlay').click();await page.clock.runFor(300);await expect(page.locator(hint)).toHaveAttribute('data-step','move');
 // Un saut avant le déplacement ne valide pas artificiellement le déplacement.
 await page.keyboard.down('ArrowUp');await page.clock.runFor(90);await page.keyboard.up('ArrowUp');await expect(page.locator(hint)).toHaveAttribute('data-step','move');
 // Avance réellement jusqu'à la stèle, sans laisser le CPU et les attentes DOM
 // prolonger indûment l'appui et dépasser la fenêtre de proximité.
 await page.keyboard.down('ArrowRight');try{for(let i=0;i<80&&(!await page.locator('#runeInteract').isVisible()||await page.locator(hint).getAttribute('data-step')!=='attack');i++)await page.clock.runFor(35);await expect(page.locator(hint)).toHaveAttribute('data-step','attack');await expect(available(page)).toHaveCount(1)}finally{await page.keyboard.up('ArrowRight')}
 await page.keyboard.down('f');await page.clock.runFor(80);await page.keyboard.up('f');await expect(page.locator(hint)).toHaveAttribute('data-step','interact');
 await expect(page.locator('#runeInteract')).toBeVisible();await page.keyboard.press('r');await page.clock.runFor(100);await expect(page.locator('#runeChoices')).toBeVisible();await page.locator('#runeClose').click();await page.clock.runFor(100);
 await expect(page.locator(hint)).toHaveAttribute('data-step','none');
 await page.locator('#gameMenu').click();await page.locator('#homeTutorial').click();await page.locator('#homePlay').click();await page.clock.runFor(100);await expect(page.locator(hint)).toHaveAttribute('data-step','move');
 await page.locator('#gameMenu').click();await page.locator('#homeTutorial').click();await page.locator('#homePlay').click();await page.clock.runFor(100);await expect(page.locator(hint)).toHaveAttribute('data-step','none');
 await page.reload();await page.locator('#homePlay').click();await page.clock.runFor(100);await expect(page.locator(hint)).toHaveAttribute('data-step','move');
 expect(errors).toEqual([]);
});
test('tactile réel via CDP puis clavier : indices et surface stables',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 try{const page=await ctx.newPage();await page.goto('/');await page.locator('#homePlay').tap();
 await expect(page.locator(hint)).toHaveAttribute('data-device','touch');
 const cdp=await ctx.newCDPSession(page),right=await page.locator('#virtualJoystick').boundingBox();
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:right.x+right.width*.85,y:right.y+right.height/2}]});
 try{await expect(page.locator(hint)).toHaveAttribute('data-step','jump');await expect(available(page)).toHaveCount(1)}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 await page.locator('[data-k=w]').tap();await expect(page.locator(hint)).toHaveAttribute('data-step','attack');
 await page.waitForTimeout(600);const canvas=await page.locator('#duo11 > canvas').boundingBox();await page.keyboard.press('f');await expect(page.locator(hint)).toHaveAttribute('data-device','keyboard');await expect(page.locator(hint)).toHaveAttribute('data-step','interact');
 expect(await page.locator('#duo11 > canvas').boundingBox()).toEqual(canvas);
 await page.locator('#runeInteract').tap();await expect(page.locator('#runeChoices')).toBeVisible();
 }finally{await ctx.close()}
});
test('manette standard simulée : activité, pas connexion/bruit, retour clavier, mapping inconnu et retrait',async({page})=>{
 await page.addInitScript(()=>{window.simPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.simPad?[window.simPad]:[]})});
 await page.goto('/');await page.locator('#homePlay').click();
 await page.evaluate(()=>window.simPad={id:'Generic standard (simulated)',mapping:'standard',axes:[.1,0],buttons:Array.from({length:17},()=>({pressed:false}))});
 await page.waitForTimeout(150);await expect(page.locator(hint)).toHaveAttribute('data-device','keyboard');
 await page.evaluate(()=>window.simPad.axes[0]=.8);
 await expect(page.locator(hint)).toHaveAttribute('data-device','standard-gamepad');await expect(page.locator(hint)).toHaveAttribute('data-step','jump');await expect(page.locator(hint)).toContainText('Bouton du bas');
 await page.evaluate(()=>window.simPad.axes[0]=0);await page.waitForTimeout(100);
 await page.evaluate(()=>window.simPad.buttons[0].pressed=true);await expect(page.locator(hint)).toHaveAttribute('data-step','attack');
 await page.evaluate(()=>window.simPad.buttons[0].pressed=false);await page.keyboard.press('f');await expect(page.locator(hint)).toHaveAttribute('data-device','keyboard');
 await page.evaluate(()=>{window.simPad.mapping='';window.simPad.buttons[1].pressed=true});
 await expect(page.locator(hint)).toHaveAttribute('data-device','unknown-gamepad');await expect(page.locator(hint)).toContainText('Manette non reconnue');
 await page.evaluate(()=>window.simPad=null);await expect(page.locator(hint)).toHaveAttribute('data-device','keyboard');
});

test('indications réellement dessinées et aide selon périphérique, sans commande Plume avant acquisition',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 try {
  const page=await ctx.newPage(),errors=[];page.setDefaultTimeout(5000);page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   window.simPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.simPad?[window.simPad]:[]});
   const old=CanvasRenderingContext2D.prototype.fillText;window.drawnHints=[];
   CanvasRenderingContext2D.prototype.fillText=function(t,...args){
    if(this.canvas.width===800&&this.canvas.height===460&&typeof t==='string'){
     window.drawnHints.push(t);if(window.drawnHints.length>600)window.drawnHints.shift();
    }return old.call(this,t,...args);
   };
  });
  await page.goto('/');await page.locator('#homePlay').tap();
  const cdp=await ctx.newCDPSession(page),right=await page.locator('#virtualJoystick').boundingBox();
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:right.x+right.width*.85,y:right.y+right.height/2}]});
  try{await expect(available(page)).toHaveCount(1)}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
  const drawn=phrase=>expect.poll(()=>page.evaluate(p=>window.drawnHints.includes(p)||window.drawnHints.join(' ').includes(p),phrase)).toBe(true);
  await drawn('A · Examiner');
  await page.keyboard.press('f');await drawn('R · Examiner');
  await page.evaluate(()=>window.simPad={id:'Generic standard (simulated)',mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))});
  await page.evaluate(()=>window.simPad.axes[1]=-.7);
  await expect(page.locator(hint)).toHaveAttribute('data-device','standard-gamepad');
  await drawn('Bouton droit · Examiner');
  await page.evaluate(()=>window.simPad.axes[1]=0);
  await page.waitForTimeout(250);
  // Tap the menu (tactile takes precedence). Open existing help, then use pad.
  await page.locator('#gameMenu').tap();await page.locator('#homeHelp').tap();
  const help=page.locator('#homeHelpText');
  await expect(help).toContainText('Commandes tactiles');await expect(help).toContainText('Ruée de base');
  await expect(help).not.toContainText('Double saut');
  await page.evaluate(()=>window.simPad.buttons[4].pressed=true);
  await expect(help).toContainText('Manette standard');await expect(help).toContainText('Stick / croix vers le bas');
  await page.evaluate(()=>{window.simPad.buttons[4].pressed=false;window.simPad.mapping='';window.simPad.buttons[7].pressed=true});
  await expect(help).toContainText('Manette non reconnue');
  // The selected device can change while another remains connected. A new idle
  // controller does not inherit the previous active device, even without an empty frame.
  await page.evaluate(()=>window.simPad={id:'Replacement standard (simulated)',index:1,mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))});
  await expect(help).toContainText('Commandes tactiles');
  await page.evaluate(()=>window.simPad.buttons[4].pressed=true);await expect(help).toContainText('Manette standard');
  await page.evaluate(()=>window.simPad=null);await expect(help).toContainText('Commandes tactiles');
  await page.keyboard.press('Shift'); // a modifier alone doesn't replace touch
  await expect(help).toContainText('Commandes tactiles');
  await page.keyboard.press('Tab');await expect(help).toContainText('Clavier PC');
  expect(errors).toEqual([]);
 } finally {await ctx.close()}
});
