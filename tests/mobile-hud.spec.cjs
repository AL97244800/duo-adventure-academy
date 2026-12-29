const {available,tapMap,tapExamine}=require('./hud-test-helpers.cjs');
const {test,expect}=require('@playwright/test');
async function measure(page){
 return page.evaluate(()=>[...document.querySelectorAll('#gameToolbar button,#controls button')].filter(el=>el.getClientRects().length&&!el.hidden).map(el=>{const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {id:el.id||el.dataset.k,width:r.width,height:r.height,within:r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:hit===el||el.contains(hit)}}));
}
function verify(items){for(const i of items){expect(i.width,i.id).toBeGreaterThanOrEqual(44);expect(i.height,i.id).toBeGreaterThanOrEqual(44);expect(i.within,i.id).toBe(true);expect(i.hit,i.id).toBe(true)}}
for(const viewport of [{width:320,height:568},{width:390,height:844},{width:667,height:375},{width:844,height:390},{width:1024,height:768}]) test(`HUD tactile accessible ${viewport.width}×${viewport.height}`,async({browser})=>{
 const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});try{
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await page.locator('#homePlay').tap();
 const items=await measure(page);expect(items).toHaveLength(8);verify(items);console.log(viewport,items);
 await page.locator('#noki').tap();await expect(page.locator('#schoolQuestion')).toBeVisible();await page.locator('#schoolClose').tap();
 await page.locator('#inventory').tap();await page.locator('[data-grimoire-tab=journal]').tap();await expect(page.locator('#questText')).toBeVisible();await page.locator('#collectionClose').tap();
 await tapMap(page);await expect(page.locator('#collectionTitle')).toBeVisible();await page.locator('#collectionClose').tap();
 await page.locator('#inventory').tap();await expect(page.locator('#collectionTitle')).toContainText('Inventaire');await page.locator('#collectionClose').tap();
 await page.locator('#gameMenu').tap();await expect(page.locator('#homeProfile')).toBeVisible();await page.locator('#homeProfiles').tap();await expect(page.locator('#profilePanel')).toBeVisible();await page.locator('#profileClose').tap();await expect(page.locator('#academyHome')).toBeVisible();await page.locator('#homePlay').tap();
 await page.locator('#gameMenu').tap();await page.locator('#shop').tap();await expect(page.locator('#store')).toBeVisible();await page.locator('#leave').tap();
 const cdp=await ctx.newCDPSession(page),right=await page.locator('#virtualJoystick').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:right.x+right.width*.85,y:right.y+right.height/2}]});try{await expect(available(page)).toHaveCount(1)}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}verify(await measure(page));
 await tapExamine(page);await expect(page.locator('#runeProgress')).toBeVisible();expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
test('HUD bureau : cinq accès et réglages dans le menu',async({page})=>{
 await page.goto('/?autoplay=1');
 const ids=await page.locator('#gameToolbar button:visible').evaluateAll(nodes=>nodes.map(el=>el.id));
 expect(ids.sort()).toEqual(['gameMenu','inventory','journal','noki','worldMap']);
 await expect(page.locator('#level')).toBeHidden();await expect(page.locator('#profiles')).toBeHidden();await expect(page.locator('#audio')).toBeHidden();
 await page.locator('#gameMenu').click();await expect(page.locator('#homeMobileActions')).toBeVisible();await expect(page.locator('#homeProfiles')).toBeVisible();await expect(page.locator('#reset')).toBeVisible();await expect(page.locator('#homeAudio')).toBeVisible();
 for(const group of ['Adventure','Learning','Parent','Settings','Saves'])await expect(page.locator('#home'+group+'Group')).toBeVisible();
 await page.locator('#homePlay').click();await expect(page.locator('#academyHome')).toBeHidden();
});

test('mobile : région déverrouillée non visitée accessible depuis Menu, verrou conservé',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});try{
 const page=await ctx.newPage();await page.addInitScript(()=>{if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04',JSON.stringify({schema:2,level:0,money:41,history:{},ore:{},art:{},forged:[],owned:['jump'],credited:[],rewards:['visited:0','cleared:0']}))});await page.goto('/');
 await expect(page.locator('#homeLevel option[value="1"]')).toBeEnabled();await expect(page.locator('#homeLevel option[value="2"]')).toBeDisabled();await page.locator('#homeLevel').selectOption('1');await expect(page.locator('#academyHome')).toBeHidden();await expect(page.locator('#level')).toHaveValue('1');
 }finally{await ctx.close()}
});
