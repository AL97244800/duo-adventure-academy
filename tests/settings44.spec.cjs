const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-03',prefix='academy-preview:'+ns+':play:';
const html=renderPreview({namespace:ns});
const ids=['audio','display','controller','touch','accessibility','difficulty'];
async function boot(page){await page.addInitScript(()=>{window.__ACADEMY_MENU44__=true});await page.route('**/d44-settings',r=>r.fulfill({contentType:'text/html',body:html}));await page.goto('/d44-settings')}
const cat=(page,id)=>page.locator('[data-settings44-category="'+id+'"]');
const panel=(page,id)=>page.locator('#settings44-'+id);
async function open(page,id){if(!(await cat(page,id).isVisible())&&await page.locator('#homeSettings').isVisible())await page.locator('#homeSettings').click();await cat(page,id).click();await expect(panel(page,id)).toBeVisible();await expect(page.locator('#settings44List')).toBeHidden();await expect(panel(page,id).locator('[data-settings44-back]')).toBeFocused()}
async function back(page,id){await panel(page,id).locator('[data-settings44-back]').click();await expect(page.locator('#settings44List')).toBeVisible();await expect(cat(page,id)).toBeFocused()}
for(const size of [[1365,632],[844,390],[390,844],[768,1024],[320,568]]){
 test('Six catégories et retour sans débordement : '+size.join('×'),async({browser})=>{
  const ctx=await browser.newContext({viewport:{width:size[0],height:size[1]},hasTouch:size[0]<1000,isMobile:size[0]<1000});try{
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await boot(page);
   await expect(page.locator('#settings44List button')).toHaveCount(6);
   for(const id of ids){await open(page,id);
    for(const other of ids.filter(v=>v!==id))await expect(panel(page,other)).toBeHidden();
    const dims=await panel(page,id).evaluate(n=>({client:n.clientWidth,scroll:n.scrollWidth,width:n.getBoundingClientRect().width,buttons:[...n.querySelectorAll('button,select,input')].filter(el=>el.getClientRects().length).map(el=>el.getBoundingClientRect().height)}));
    expect(dims.client).toBeGreaterThan(0);expect(dims.scroll).toBeLessThanOrEqual(dims.client+1);expect(dims.width).toBeLessThanOrEqual(size[0]);expect(dims.buttons.every(v=>v>=44)).toBe(true);
    await back(page,id);
   }
   expect(errors).toEqual([]);
  }finally{await ctx.close()}
 });
}
test('Réglages réels, mémoire des préférences, Aucune perte de progression et source historique intacte',async({page})=>{
 await page.addInitScript(({prefix})=>{
  const old=window.localStorage;
  if(!old.getItem('d44-old-sentinel')){old.setItem('d44-old-sentinel','inchangé');old.setItem('academy-preview:conjugaison-defis-academie-02:play:academy-game04','source historique fictive');old.setItem(prefix+'academy-motion-v1','reduce');old.setItem(prefix+'academy-graphics-v1','light');old.setItem(prefix+'academy-game04',JSON.stringify({schema:2,world:null,level:0,money:15,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program:{verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'}}}))}
 },{prefix});const errors=[];page.on('pageerror',e=>errors.push(e.message));await boot(page);
 const root=page.locator('#duo11'),save=()=>page.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(window.localStorage.getItem(k))},prefix+'academy-game04');
 // Enregistrer une vraie tentative erronée puis corrigée, avec le moteur du jeu.
 await page.locator('#homePlay').click();await page.locator('#noki').click();await page.locator('#study35Activities [data-study35=practice]').click();
 await expect(page.locator('#schoolQuestion')).toHaveAttribute('data-card-id','tenir|infinitif passé|0');await page.locator('#schoolAnswer').fill('être tenu');await page.locator('#schoolValidate').click();await page.locator('#schoolAnswer').fill('avoir tenu');await page.locator('#schoolValidate').click();
 await expect(page.locator('#schoolFeedback')).toContainText('+6 points');await page.locator('#schoolClose').click();await page.locator('#gameMenu').click();
 const before=await save();expect(before.owned).toContain('jump');expect(before.jan15State.events.at(-1).outcome).toBe('assisted');expect(before.history['tenir|infinitif passé|0']).toBeTruthy();
 await open(page,'audio');await expect(panel(page,'audio').locator('#homeAudio')).toContainText('désactivée');await back(page,'audio');
 await open(page,'display');await expect(page.locator('#homeGraphics')).toHaveValue('light');await page.locator('#homeGraphics').selectOption('standard');await expect(root).toHaveAttribute('data-graphics','standard');await back(page,'display');
 await open(page,'controller');await page.locator('#homeRumble').click();await back(page,'controller');
 await open(page,'touch');await page.locator('#touchLayout').selectOption('dpad');await page.locator('#touchPref-joystickOpacity').fill('65');await page.locator('#touchAction-A').selectOption('w');
 await expect(root).toHaveAttribute('data-touch-layout','dpad');await expect(page.locator('#touchPreferencesPreview > span')).toHaveCSS('opacity','0.65');await expect(page.locator('#touchAction-B')).toHaveValue('r');await back(page,'touch');
 await open(page,'accessibility');await expect(page.locator('#homeMotion')).toHaveValue('reduce');await page.locator('#homeMotion').selectOption('standard');await expect(root).toHaveAttribute('data-motion','standard');await back(page,'accessibility');
 await open(page,'difficulty');await page.locator('#homeDifficulty').selectOption('expert');await expect(page.locator('#homeDifficultyHint')).toContainText('plus résistants');await back(page,'difficulty');
 const after=await save();
 for(const key of ['money','owned','rewards','history','jan15State','credited','study35State','context42State','diagnostic42State'])expect(after[key]).toEqual(before[key]);
 await page.reload();await open(page,'touch');await expect(page.locator('#touchLayout')).toHaveValue('dpad');await expect(page.locator('#touchPref-joystickOpacity')).toHaveValue('65');await expect(page.locator('#touchAction-B')).toHaveValue('r');await back(page,'touch');
 await open(page,'difficulty');await expect(page.locator('#homeDifficulty')).toHaveValue('expert');await back(page,'difficulty');
 const preserved=await page.evaluate(()=>[window.localStorage.getItem('d44-old-sentinel'),window.localStorage.getItem('academy-preview:conjugaison-defis-academie-02:play:academy-game04')]);expect(preserved).toEqual(['inchangé','source historique fictive']);expect(errors).toEqual([])
});
test('Grimoire : mêmes widgets, une seule marche arrière par Échap, pas de danger pendant les réglages',async({page})=>{
 await boot(page);await page.locator('#homePlay').click();await page.keyboard.press('i');await page.locator('[data-grimoire-tab="settings"]').click();
 const group=page.locator('#collectionContent #homeSettingsGroup');await expect(group).toBeVisible();await open(page,'accessibility');await page.locator('#homeMotion').selectOption('reduce');
 await page.keyboard.press('Escape');await expect(page.locator('#collectionPanel')).toBeVisible();await expect(cat(page,'accessibility')).toBeFocused();
 await page.keyboard.press('Escape');await expect(page.locator('#collectionPanel')).toBeHidden();
 await page.locator('#gameMenu').click();await open(page,'accessibility');await expect(page.locator('#homeMotion')).toHaveValue('reduce');await back(page,'accessibility');
 expect(await page.locator('#homeMotion').count()).toBe(1)
});
test('Manette standard simulée : ouvrir et revenir par les boutons de navigation',async({page})=>{
 await page.addInitScript(()=>{window.pad=Array.from({length:17},()=>({pressed:false}));Object.defineProperty(navigator,'getGamepads',{value:()=>[{id:'Manette fictive',mapping:'standard',buttons:window.pad,axes:[0,0]}]})});await boot(page);await page.bringToFront();
 const press=async i=>{await page.evaluate(i=>window.pad[i].pressed=true,i);await page.waitForTimeout(140);await page.evaluate(i=>window.pad[i].pressed=false,i);await page.waitForTimeout(120)};
 await page.locator('#homeSettings').focus();await press(1);await expect(page.locator('#settings44List')).toBeVisible();await cat(page,'audio').focus();
 await expect(cat(page,'audio')).toBeFocused();await press(1);await expect(panel(page,'audio')).toBeVisible();await expect(panel(page,'audio').locator('[data-settings44-back]')).toBeFocused();await press(1);await expect(cat(page,'audio')).toBeFocused();await expect(panel(page,'audio')).toBeHidden()
});
