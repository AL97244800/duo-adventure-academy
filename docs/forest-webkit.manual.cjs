// Contrôle WebKit Linux simulé (ni Safari iOS ni appareil physique).
// Servir le jeu ou le bundle intact sur 8091. Variables ACADEMY_URL,
// ACADEMY_BUNDLE_NAMESPACE, PLAYWRIGHT_BROWSERS_PATH. Avec namespace,
// isolation/QR/réseau externe sont contrôlés. Les appuis prolongés joystick
// sont des événements souris natifs du navigateur (Playwright WebKit ne
// fournit pas d'API de maintien tactile) ; A et B sont de vrais taps simulés.
const {webkit}=require('playwright');
const {expect}=require('@playwright/test');
const base=process.env.ACADEMY_URL||'http://127.0.0.1:8091';
const ns=process.env.ACADEMY_BUNDLE_NAMESPACE||'';
const storagePrefix=ns?'academy-preview:'+ns+':play:':'';
const saveKey=storagePrefix+'academy-game04';
const prefKey=storagePrefix+'academy-touch-preferences-v1:legacy';
const sentinels=ns?['academy-game04','academy-touch-preferences-v1:legacy','academy-preview:foret-adulte-07:play:academy-game04','academy-preview:foret-adulte-08:play:academy-game04','academy-preview:foret-adulte-09:play:academy-game04','academy-preview:foret-adulte-10:play:academy-game04',...(ns==='foret-adulte-11'?[]:['academy-preview:foret-adulte-11:play:academy-game04']),...(ns==='foret-adulte-12'?[]:['academy-preview:foret-adulte-12:play:academy-game04']),...(ns==='foret-adulte-13'?[]:['academy-preview:foret-adulte-13:play:academy-game04']),...(ns==='foret-adulte-14'?[]:['academy-preview:foret-adulte-14:play:academy-game04']),'academy-preview:'+ns+':dev:academy-game04','academy-preview:'+ns+':dev:academy-touch-preferences-v1:legacy','academy-nal-fiction-v1:legacy']:[];
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.ACADEMY_WEBKIT_EXECUTABLE});
 try{
  for(const viewport of [{width:390,height:844},{width:844,height:390}]){
   const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});
   try{
    const p=await ctx.newPage(),errors=[],external=[];
    p.on('pageerror',e=>errors.push(e.message));
    if(ns){
     await p.route('**/*',r=>{if(new URL(r.request().url()).origin===new URL(base).origin)return r.continue();external.push(r.request().url());return r.abort()});
     await p.addInitScript(keys=>{for(const key of keys)if(localStorage.getItem(key)===null)localStorage.setItem(key,'FAUX')},sentinels);
    }
    await p.clock.install({time:new Date(2026,11,29,12)});
    await p.clock.pauseAt(new Date(2026,11,29,12,0,1));
    await p.goto(base+'/');
    await p.locator('#homePrologue').tap();await expect(p.locator('#prologuePanel')).toBeVisible();await expect(p.locator('#prTitle')).toHaveText('La Bibliothèque des anciens');await p.locator('#prNext').tap();await expect(p.locator('#prTitle')).toHaveText('La nuit de l’encre');await p.locator('#prSkip').tap();await expect(p.locator('#prologuePanel')).toBeHidden();await expect(p.locator('#academyHome')).toBeVisible();
    await p.locator('#homePlay').tap();await p.clock.runFor(300);
    const compact=await p.locator('#duo11').getAttribute('data-compact-controls')==='true';
    const available=p.locator('#runeInteract:not([hidden])');
    const openJournal=async()=>{if(await p.locator('#journal').isVisible()){await p.locator('#journal').tap();return p.locator('#journalClose')}await p.locator('#inventory').tap();await p.locator('[data-grimoire-tab=journal]').tap();return p.locator('#collectionClose')};
    const snap=()=>p.evaluate(key=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(key))},saveKey);
    const items=await p.evaluate(()=>[...document.querySelectorAll('#gameToolbar button,#controls button')].filter(el=>el.getClientRects().length&&!el.hidden).map(el=>{
     const r=el.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
     return {id:el.id||el.dataset.k,width:r.width,height:r.height,within:r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:at===el||el.contains(at)};
    }));
    expect(items.filter(i=>['virtualJoystick','r','g','w','f'].includes(i.id))).toHaveLength(5);expect(items).toHaveLength(compact?8:10);
    for(const i of items){expect(i.width,i.id).toBeGreaterThanOrEqual(44);expect(i.height,i.id).toBeGreaterThanOrEqual(44);expect(i.within,i.id).toBe(true);expect(i.hit,i.id).toBe(true)}
    const stick=p.locator('#virtualJoystick'),a=p.locator('.touch-action-a'),b=p.locator('.touch-action-b');
    await expect(stick).toBeVisible();await expect(p.locator('#touchDpad')).toBeHidden();
    const rect=await stick.boundingBox(),before=(await snap()).world.hero;
    await p.mouse.move(rect.x+rect.width*.85,rect.y+rect.height*.5);await p.mouse.down();
    await expect(stick).toHaveClass(/held/);
    for(let i=0;i<30&&(await available.count())===0;i++)await p.clock.runFor(50);
    await p.mouse.up();await expect(stick).not.toHaveClass(/held/);
    const moved=(await snap()).world.hero;
    expect(moved.x).toBeGreaterThan(before.x+10);
    await expect(available).toHaveCount(1);if(compact){await expect(p.locator('#runeInteract')).toBeHidden();await expect(a).toHaveAttribute('data-context-ready','true')}else await expect(p.locator('#runeInteract')).toBeVisible();
    await a.tap();await expect(p.locator('#runeChoices')).toBeVisible();
    await p.locator('#runeClose').tap();await p.clock.runFor(200);
    const preJump=(await snap()).world.hero;
    await p.evaluate(()=>{window.pointerTrace=[];for(const e of ['pointerdown','pointerup','pointercancel','lostpointercapture','blur','touchstart','touchend','touchcancel'])window.addEventListener(e,v=>window.pointerTrace.push([v.type,v.pointerType,v.pointerId,v.isTrusted,v.target.id||v.target.className,document.activeElement?.id]),true)});
    console.log('PREJUMP',preJump.x,preJump.y,preJump.ground,await b.boundingBox());
    await b.tap();await p.clock.runFor(100);
    const jumped=(await snap()).world.hero;console.log('POSTJUMP',jumped.x,jumped.y,jumped.ground,await p.evaluate(()=>window.pointerTrace));expect(jumped.y).toBeLessThan(preJump.y-20);
    await p.clock.runFor(1200);
    await p.locator('#gameMenu').tap();
    const preferences=p.locator('#touchPreferences');
    await preferences.getByRole('button',{name:'Très visible'}).tap();
    await expect(preferences.locator('#touchPref-joystickOpacity')).toHaveValue('90');
    await preferences.locator('#touchPref-actionsOpacity').fill('40');
    await preferences.locator('#touchLayout').selectOption('dpad');
    await preferences.locator('#touchAction-A').selectOption('w');await expect(preferences.locator('#touchAction-B')).toHaveValue('r');
    await p.locator('#homePlay').tap();
    await expect(p.locator('#touchDpad')).toBeVisible();await expect(stick).toBeHidden();
    await expect(a).toHaveAttribute('data-k','w');await expect(b).toHaveAttribute('data-k','r');
    await p.clock.runFor(250);await expect(available).toHaveCount(1);if(compact)await expect(b).toHaveAttribute('data-context-ready','true');
    await b.tap();await expect(p.locator('#runeChoices')).toBeVisible();await p.locator('#runeClose').tap();await p.clock.runFor(400);
    const floor=(await snap()).world.hero;expect(floor.ground).toBe(true);await a.tap();await p.clock.runFor(120);expect((await snap()).world.hero.y).toBeLessThan(floor.y-20);
    await p.clock.runFor(1200);console.log('REMAP OK',viewport);
    const prefs=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),prefKey);
    expect(prefs.joystickOpacity).toBe(90);expect(prefs.actionsOpacity).toBe(40);expect(prefs.layout).toBe('dpad');expect(prefs.actionMap.A).toBe('w');expect(prefs.actionMap.B).toBe('r');
    await p.reload();await expect(preferences.locator('#touchPref-joystickOpacity')).toHaveValue('90');
    await expect(preferences.locator('#touchPref-actionsOpacity')).toHaveValue('40');
    await expect(preferences.locator('#touchLayout')).toHaveValue('dpad');await expect(preferences.locator('#touchAction-B')).toHaveValue('r');
    await preferences.locator('#touchPreferencesReset').tap();
    await p.locator('#homePlay').tap();await expect(stick).toBeVisible();
    let closeJournal=await openJournal();await expect(p.locator('#questText')).toContainText('20 pièces');await closeJournal.tap();
    await p.locator('#noki').tap();await p.locator('#schoolPlume').tap();
    const answer=await p.evaluate(()=>{
     const v=document.querySelector('#schoolQuestion .cueVerb strong')?.textContent,t=document.querySelector('#schoolQuestion .cueTense strong')?.textContent,person=document.querySelector('#schoolQuestion .cuePerson strong')?.textContent;
     return AcademySchool.cards.find(c=>{const [a,b,d]=c.prompt.split(' · ');return a===v&&b===t&&d?.replace(/\s*\(.*\)$/,'')===person})?.a;
    });
    expect(answer).toBeTruthy();await p.locator('#schoolAnswer').fill(answer);await p.locator('#schoolValidate').tap();
    await expect(p.locator('#masteryPoints')).toContainText('2/16');await p.locator('#schoolClose').tap();
    const afterSchool=(await snap()).money;
    await p.reload();await p.locator('#homePlay').tap();closeJournal=await openJournal();
    await expect(p.locator('#questText')).toContainText('2/16');await expect(p.locator('#questText')).toContainText('Portefeuille : '+afterSchool+' pièces');await closeJournal.tap();
    if(viewport.width>viewport.height){
      for(let i=0;i<30;i++){const h=(await snap()).world.hero;if(Math.abs(h.x+13-540)<30)break;const rect=await stick.boundingBox();await p.mouse.move(rect.x+rect.width*(h.x+13<540?.85:.15),rect.y+rect.height*.5);await p.mouse.down();await p.clock.runFor(220);await p.mouse.up();await p.clock.runFor(120)}
      await expect(p.locator('#runeInteract')).toContainText('Atelier de Merlin');const beforeShop=await snap();expect(beforeShop.rewards).not.toContain('shop:merlin:seen:0');
      await a.tap();await expect(p.locator('#merlinBanner')).toBeVisible();const shop=await snap();expect(shop.rewards).toContain('shop:merlin:seen:0');expect(shop.money).toBe(beforeShop.money);expect(shop.world.hero.x).toBe(beforeShop.world.hero.x);
      await p.locator('#leave').tap();expect((await snap()).world.hero.x).toBe(shop.world.hero.x);console.log('SHOP real visit/return PASS',viewport);
    }
    await p.locator('#inventory').tap();await p.locator('[data-grimoire-tab=powers]').tap();
    await expect(p.locator('#grimoirePlume')).toBeVisible();
    await p.locator('[data-grimoire-tab="map"]').tap();await expect(p.locator('[data-room="A"]')).toBeVisible();
    await p.locator('[data-grimoire-tab="school"]').tap();await expect(p.locator('#collectionContent #schoolTree')).toBeVisible();
    await p.locator('[data-grimoire-tab="settings"]').tap();await expect(p.locator('#collectionContent #touchPreferences')).toBeVisible();
    await p.locator('#collectionContent').getByRole('button',{name:'Espace Parent · démonstration'}).tap();await expect(p.locator('#nalDemoPanel')).toBeVisible();await p.locator('#nalDemoClose').tap();await expect(p.locator('#academyHome')).toBeVisible();await p.locator('#homePlay').tap();await p.clock.runFor(100);await expect(stick).toBeVisible();await p.locator('#gameMenu').tap();await p.locator('#homeProfiles').tap();
    if(ns){await expect(p.locator('#qrSend')).toBeDisabled();await expect(p.locator('#qrReceive')).toBeDisabled();
     expect(await p.evaluate(keys=>keys.every(k=>localStorage.getItem(k)==='FAUX'),sentinels)).toBe(true);expect(external).toEqual([])}
    expect(errors).toEqual([]);
    console.log(JSON.stringify({viewport,controls:items.length,minimum:Math.min(...items.flatMap(i=>[i.width,i.height])),joystickMouseHoldPx:moved.x-before.x,aTap:true,bTapJumpPx:preJump.y-jumped.y,prologueSkip:true,shopVisit:viewport.width>viewport.height,preferencesReload:true,remappedBA:true,plumePartial:true,grimoireParentReturn:true,compact,sentinels:sentinels.length,external,errors}));
   }finally{await ctx.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
