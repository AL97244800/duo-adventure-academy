const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-03',prefix='academy-preview:'+ns+':play:',key=prefix+'academy-game04';
const oldId='0f89d636-198c-41d8-9d5a-83643e37e13c',oldKey=key+'-'+oldId;
const save={schema:2,world:null,level:0,money:43,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:['forest:gate:opened'],history:{},jan15State:{events:[],seen:[],program:{verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'}}};
async function setup(page,{gate=true,seed=true}={}){
 const html=renderPreview({namespace:ns}),errors=[],network=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().endsWith('/menu44.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):(network.push(r.request().url()),r.abort()));
 await page.addInitScript(({prefix,key,oldId,oldKey,save,gate,seed})=>{window.__ACADEMY_MENU44__=gate;if(seed&&!localStorage.getItem(prefix+'academy-profiles-v1')){localStorage.setItem(prefix+'academy-profiles-v1',JSON.stringify([{id:'legacy',name:'Aventure fictive',avatar:'⚔️'},{id:oldId,name:'Autre profil',avatar:'🌿'}]));localStorage.setItem(key,JSON.stringify(save));localStorage.setItem(oldKey,JSON.stringify({...save,money:77}));}if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04','SENTINELLE STABLE');},{prefix,key,oldId,oldKey,save,gate,seed});
 await page.goto('/menu44.html');return {errors,network};
}
async function fitActions(page){
 const vp=page.viewportSize();
 const boxes=await page.locator('#home44Primary button').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return {id:el.id,x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}}));
 expect(boxes).toHaveLength(4);
 for(const b of boxes){expect(b.x).toBeGreaterThanOrEqual(0);expect(b.y).toBeGreaterThanOrEqual(0);expect(b.right).toBeLessThanOrEqual(vp.width+.5);expect(b.bottom).toBeLessThanOrEqual(vp.height+.5);expect(b.height).toBeGreaterThanOrEqual(44);expect(b.width).toBeGreaterThanOrEqual(44)}
 expect(await page.locator('#academyHome').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 console.log('D44 primary '+vp.width+'x'+vp.height+' '+JSON.stringify(boxes));
}
for(const [width,height,touch] of [[1365,632,false],[1920,1080,false],[390,844,true],[844,390,true],[768,1024,true],[844,300,true],[667,290,true]]){
 test('D44 : quatre actions sans défilement '+width+'×'+height,async({browser})=>{
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});const page=await ctx.newPage();const trace=await setup(page);
  await expect(page.locator('#home44Main')).toBeVisible();await fitActions(page);
  await expect(page.locator('#homeSettingsGroup')).toBeHidden();
  await page.locator('#homeSettings').click();await expect(page.locator('#homeSettingsGroup')).toBeVisible();await expect(page.locator('#home44Primary')).toBeHidden();
  await page.locator('#home44Back').click();await expect(page.locator('#home44Primary')).toBeVisible();
  expect(trace.errors).toEqual([]);expect(trace.network).toEqual([]);await ctx.close();
 });
}
test('D44 : Nouvelle partie distincte, annulation et retour clavier, Académie depuis menu et ancienne partie intacte',async({page})=>{
 const trace=await setup(page);
 await expect(page.locator('#homeProfile')).toContainText('Aventure fictive');
 await expect(page.locator('#home44Progress')).toContainText('43 pièces');
 await page.locator('#homeAcademy').click();await expect(page.locator('#schoolPanel')).toBeVisible();await expect(page.locator('#schoolClose')).toContainText('Retour au menu');await page.locator('#study35Activities [data-study35=practice]').click();
 await expect(page.locator('#schoolQuestion')).toHaveAttribute('data-card-id','tenir|infinitif passé|0');await page.locator('#schoolAnswer').fill('avoir tenu');await page.locator('#schoolValidate').click();await expect(page.locator('#schoolFeedback')).toContainText('+10 points');
 await page.locator('#schoolClose').click();await expect(page.locator('#home44Main')).toBeVisible();await expect(page.locator('#homePlay')).toBeFocused();
 const before=await page.evaluate(({key,oldKey})=>({save:JSON.parse(localStorage.getItem(key)),other:localStorage.getItem(oldKey),stable:localStorage.getItem('academy-game04')}),{key,oldKey});
 expect(before.save.money).toBe(46);expect(before.save.jan15State.events.at(-1).outcome).toBe('autonomous');
 await page.locator('#homeNewGame').click();await expect(page.locator('#profile44Title')).toHaveText('Nouvelle partie');await expect(page.locator('#profileCreate')).toBeVisible();await expect(page.locator('#profileList')).toBeHidden();await expect(page.locator('#profileName')).toBeFocused();
 await page.locator('#profileName').fill('Annulation fictive');await page.keyboard.press('Escape');await expect(page.locator('#homeNewGame')).toBeFocused();
 expect(await page.evaluate(p=>JSON.parse(localStorage.getItem(p+'academy-profiles-v1')).length,prefix)).toBe(2);
 await page.locator('#homeNewGame').click();await page.locator('#profileName').fill('Nouvelle fictive');await page.locator('#profileCreate [type=submit]').click();
 await expect(page.locator('#homeProfile')).toContainText('Nouvelle fictive');
 const after=await page.evaluate(({prefix,key,oldKey})=>({active:localStorage.getItem(prefix+'academy-active-v1'),index:JSON.parse(localStorage.getItem(prefix+'academy-profiles-v1')),legacy:JSON.parse(localStorage.getItem(key)),other:localStorage.getItem(oldKey),stable:localStorage.getItem('academy-game04')}),{prefix,key,oldKey});
 expect(after.active).not.toBe('legacy');expect(after.index).toHaveLength(3);expect(after.legacy.money).toBe(before.save.money);expect(after.legacy.owned).toEqual(before.save.owned);expect(after.legacy.history).toEqual(before.save.history);expect(after.legacy.jan15State).toEqual(before.save.jan15State);expect(after.other).toBe(before.other);expect(after.stable).toBe(before.stable);
 await page.locator('#homePlay').click();await expect(page.locator('#academyHome')).toBeHidden();await page.locator('#gameMenu').click();await expect(page.locator('#homePauseActions')).toBeVisible();await page.locator('#homeProfiles').click();await expect(page.locator('#profile44Title')).toHaveText('Choisir un profil');await expect(page.locator('#profileCreate')).toBeHidden();await expect(page.locator('#profileList button').first()).toBeVisible();await expect(page.getByRole('button',{name:'Supprimer',exact:true}).first()).toBeHidden();
 await page.getByRole('button',{name:/Aventure fictive · Reprendre/}).click();await expect(page.locator('#homeProfile')).toContainText('Aventure fictive');await expect(page.locator('#home44Progress')).toContainText('46 pièces');
 expect(trace.errors).toEqual([]);expect(trace.network).toEqual([]);
});
test('D44 : ancien chemin Académie 03 sans drapeau inchangé',async({page})=>{
 const trace=await setup(page,{gate:false});await expect(page.locator('#homePlay')).toHaveText('▶ Jouer / Continuer');await expect(page.locator('#homeNewGame')).toHaveCount(0);await page.locator('#homeProfiles').click();await expect(page.locator('#profileCreate')).toBeVisible();expect(trace.errors).toEqual([]);
});

test('D44 : manette standard simulée, déplacement spatial, confirmation et retour, changement de focus clavier',async({page})=>{
 await page.addInitScript(()=>{window.pad44=Array.from({length:17},()=>({pressed:false}));Object.defineProperty(navigator,'getGamepads',{value:()=>[{id:'Manette fictive',mapping:'standard',buttons:window.pad44,axes:[0,0]}]})});
 const trace=await setup(page);await page.bringToFront();
 async function press(i){await page.evaluate(i=>window.pad44[i].pressed=true,i);await page.waitForTimeout(130);await page.evaluate(i=>window.pad44[i].pressed=false,i);await page.waitForTimeout(130)}
 await expect(page.locator('#homePlay')).toBeFocused();
 await press(15);await expect(page.locator('#homeNewGame')).toBeFocused();
 await press(1);await expect(page.locator('#profile44Title')).toHaveText('Nouvelle partie');await expect(page.locator('#profileCreate [type=submit]')).toBeFocused();await expect(page.locator('#profileName')).toHaveValue(/^Aventurier /);
 await press(0);await expect(page.locator('#homeNewGame')).toBeFocused();
 // Mixed device focus: current visible control must win over the previous pad focus.
 await page.locator('#homePlay').focus();await press(13);await expect(page.locator('#homeAcademy')).toBeFocused();
 await press(1);await expect(page.locator('#schoolPanel')).toBeVisible();await press(0);await expect(page.locator('#home44Main')).toBeVisible();
 await page.locator('#homeSettings').focus();await press(1);await expect(page.locator('#home44SettingsView')).toBeVisible();await press(0);await expect(page.locator('#home44Main')).toBeVisible();
 expect(trace.errors).toEqual([]);expect(trace.network).toEqual([]);
});

test('D44 : date-heure réelle de sauvegarde courante, échec quota visible sans masquer la sauvegarde précédente',async({page})=>{
 const trace=await setup(page);await page.locator('#homePlay').click();await page.locator('#gameMenu').click();
 await expect(page.locator('#home44Save')).toContainText('Dernière sauvegarde de cette session :');
 const before=await page.evaluate(k=>localStorage.getItem(k),key);
 await page.evaluate(k=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(name,value){if(name===k)throw new DOMException('Quota fictif','QuotaExceededError');return original.call(this,name,value)}},key);
 await expect(page.locator('#home44Save')).toHaveText('⚠ Sauvegarde impossible',{timeout:5000});
 await expect(page.locator('#home44Save')).toHaveAttribute('data-warning','true');
 expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(before);
 expect(trace.errors).toEqual([]);expect(trace.network).toEqual([]);
});
