const {test,expect}=require('@playwright/test');
test.setTimeout(90000);
const seed={schema:2,level:0,money:41,history:{},ore:{},art:{},forged:[],owned:['jump'],credited:[],rewards:['visited:0','cleared:0']};
async function save(page){return page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))})}
async function start(page){await page.addInitScript(seed=>{if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04',JSON.stringify(seed))},seed);await page.clock.install({time:new Date('2026-12-29T15:00:00')});await page.clock.pauseAt(new Date('2026-12-29T15:00:01'));await page.goto('/');await expect(page.locator('#homeLevel option[value="2"]')).toBeDisabled();await page.locator('#homeLevel').selectOption('1');await page.clock.runFor(250);await expect(page.locator('#level')).toHaveValue('1');await expect(page.locator('#academyHome')).toBeHidden();await expect(page.locator('#duo11')).toHaveAttribute('data-solo-adventure','true')}
for(const viewport of [{width:844,height:390},{width:390,height:844}])test(`Désert : HUD tactile commun, PNJ, Miroirs, sauvegarde ${viewport.width}×${viewport.height}`,async({browser})=>{
 const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});try{
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await start(p);const cdp=await ctx.newCDPSession(p);
 await expect(p.locator('#duo11')).toHaveAttribute('data-compact-controls','true');expect(await p.locator('#gameToolbar button:visible').evaluateAll(nodes=>nodes.map(el=>el.id).sort())).toEqual(['gameMenu','inventory','noki']);
 const rect=await p.locator('#duo11 > canvas').boundingBox();const coord=async()=>{const b=await p.locator('#virtualJoystick').boundingBox();return {x:b.x+b.width*.85,y:b.y+b.height*.5,id:1}};
 const down=async()=>cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[await coord()]});const up=async()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const initial=(await save(p)).world.hero;await down();await up();await p.clock.runFor(34);expect((await save(p)).world.hero.x).toBeGreaterThan(initial.x+1);await p.clock.runFor(500);
 const stationary=(await save(p)).world.hero;await down();await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await p.clock.runFor(34);expect(Math.abs((await save(p)).world.hero.x-stationary.x)).toBeLessThan(.01);
 await down();for(let i=0;i<50&&(await save(p)).world.hero.x<60;i++)await p.clock.runFor(34);await up();await p.clock.runFor(70);
 await p.locator('.touch-action-a').tap();await p.clock.runFor(50);expect((await save(p)).rewards).toContain('quest:1:started');await expect(p.locator('#message')).toHaveAttribute('data-context-visible','true');
 await down();for(let i=0;i<85&&await p.locator('#runeInteract').getAttribute('hidden')!==null;i++)await p.clock.runFor(34);await up();await p.clock.runFor(50);
 await expect(p.locator('.touch-action-a')).toHaveAttribute('data-context-ready','true');await p.locator('.touch-action-a').tap();await expect(p.locator('#mirrorA')).toBeVisible();const before=(await save(p)).money;
 await p.locator('#mirrorA').tap();await p.locator('#mirrorB').tap();await expect(p.locator('#mirrorFeedback')).toContainText('+12');expect((await save(p)).money).toBe(before+12);
 await p.locator('#mirrorClose').tap();await p.clock.runFor(100);expect(await p.locator('#duo11 > canvas').boundingBox()).toEqual(rect);
 await p.locator('.touch-action-a').tap();await expect(p.locator('#mirrorA')).toBeVisible();await p.locator('#mirrorA').tap();await p.locator('#mirrorA').tap();expect((await save(p)).money).toBe(before+12);await p.locator('#mirrorClose').tap();
 await p.locator('#inventory').tap();await p.locator('[data-grimoire-tab=journal]').tap();await expect(p.locator('#questText')).toBeVisible();await p.locator('#collectionClose').tap();
 await p.locator('#gameMenu').tap();await expect(p.locator('#homeParentGroup')).toBeVisible();await p.locator('#homePlay').tap();await p.clock.runFor(34);
 await p.keyboard.press('f');await p.clock.runFor(34);await expect(p.locator('#duo11')).toHaveAttribute('data-compact-controls','false');await expect(p.locator('#journal')).toBeVisible();await expect(p.locator('#runeInteract')).toBeVisible();await p.locator('#runeInteract').click();await expect(p.locator('#mirrorA')).toBeVisible();await p.locator('#mirrorClose').click();
 const progress=await save(p);expect(progress.owned).toContain('jump');expect(progress.rewards).toEqual(expect.arrayContaining(['visited:0','cleared:0','visited:1','puzzle:desert','quest:1:started']));await p.reload();await p.clock.runFor(100);const loaded=await save(p);expect(loaded.rewards).toEqual(expect.arrayContaining(progress.rewards));expect(loaded.money).toBe(progress.money);expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
test('Désert clavier : messages temporaires, HUD de secours, menu commun',async({page})=>{
 await start(page);await expect(page.locator('#duo11')).toHaveAttribute('data-compact-controls','false');await expect(page.locator('#worldMap')).toBeVisible();await page.clock.runFor(7100);await expect(page.locator('#message')).toHaveAttribute('data-context-visible','false');await expect(page.locator('#keyboardHint')).toHaveAttribute('data-context-visible','false');
 const before=(await save(page)).world.hero;await page.keyboard.down('d');await page.keyboard.up('d');await page.clock.runFor(34);expect((await save(page)).world.hero.x).toBeGreaterThan(before.x+1);
 await page.locator('#inventory').click();await page.locator('[data-grimoire-tab=map]').click();await expect(page.locator('#collectionTitle')).toBeVisible();await page.locator('#collectionClose').click();
});

test('Désert tactile : Examiner et Bas suivent la permutation B/A',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});try{
 const p=await ctx.newPage();await start(p);await p.locator('#gameMenu').tap();await p.locator('#touchAction-A').selectOption('w');await expect(p.locator('#touchAction-B')).toHaveValue('r');await p.locator('#homePlay').tap();await p.clock.runFor(250);
 const cdp=await ctx.newCDPSession(p),r=await p.locator('#virtualJoystick').boundingBox();const down=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width*.85,y:r.y+r.height*.5,id:1}]});const up=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await down();for(let i=0;i<30&&(await save(p)).world.hero.x<60;i++)await p.clock.runFor(34);await up();await p.clock.runFor(70);await p.locator('.touch-action-b').tap();await p.clock.runFor(50);expect((await save(p)).rewards).toContain('quest:1:started');
 await down();for(let i=0;i<85&&await p.locator('#runeInteract').getAttribute('hidden')!==null;i++)await p.clock.runFor(34);await up();await p.clock.runFor(50);await expect(p.locator('.touch-action-b')).toHaveAttribute('data-context-ready','true');await expect(p.locator('.touch-action-a')).not.toHaveAttribute('data-context-ready','true');await p.locator('.touch-action-b').tap();await expect(p.locator('#mirrorA')).toBeVisible();await p.locator('#mirrorClose').tap();
 }finally{await ctx.close()}
});
