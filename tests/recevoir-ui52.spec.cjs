const {test,expect}=require('@playwright/test');const {renderHost,renderGame}=require('../tools/build-lab52-recevoir.cjs');
const url='http://127.0.0.1:8080/forge52/',host=renderHost(),marker='requestAnimationFrame(frame);\nconst lab43Scenario=';
const raw=renderGame();if(raw.split(marker).length!==2)throw Error('Ancre audit Forge absente');
const game=raw.replace(marker,()=>`const realSaveForge=saveAcademy;window.__forgeTest={read:()=>JSON.parse(JSON.stringify({money:team.money,events:janEvents,history:schoolHistory,seen:janSeen,study:study35State,owned:[...accounts[0].owned],card:schoolCard?.id,program:janProgram})),fail:on=>{saveAcademy=on?()=>false:realSaveForge},reopen:id=>{const card=AcademySchool.cards.find(x=>x.id===id);if(!card||!schoolOpen||janExam)throw Error('Fixture interdite : '+JSON.stringify({schoolOpen,janExam:!!janExam}));activeSection=sections[0];schoolKind='verb';study35Mode='practice';janShowCard(card)}};`+marker);
async function setup(browser,width,height,touch,initialAcademy=false,fixtureGame=game){
 const cx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1}),page=await cx.newPage(),errors=[],network=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{const u=r.request().url();if(u===url)return r.fulfill({contentType:'text/html; charset=utf-8',body:host});if(u===url+'jeu-test.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:fixtureGame});network.push(u);return r.abort()});
 await page.goto(url);await page.evaluate(()=>localStorage.setItem('academy-game04','SENTINELLE REELLE FICTIVE'));const frame=page.frameLocator('#laboratoire');
 if(initialAcademy)await frame.locator('#homeAcademy').click();else{await frame.locator('#homePlay').click();await frame.locator('#noki').click();}await expect(frame.locator('#workspace49Back:visible, #recevoir52FromPractice:visible, #recevoir52FromAcademy:visible').first()).toBeVisible();
 expect(await frame.locator('#duo11').evaluate(()=>self.origin)).toBe('null');await expect(page.locator('#laboratoire')).toHaveAttribute('sandbox','allow-scripts allow-forms');await expect(page.locator('header strong')).toContainText('TESTEUR');
 return {cx,page,frame,errors,network};
}
const read=frame=>frame.locator('#duo11').evaluate(()=>window.__forgeTest.read());
const phase=(frame,p)=>expect(frame.locator('#recevoir52View')).toHaveAttribute('data-phase',p);
async function hit(frame,id){
 const el=frame.locator(id);await expect(el).toBeVisible();const result=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {w:r.width,h:r.height,y:r.y,bottom:r.bottom,viewport:[innerWidth,innerHeight],hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),overflow:document.documentElement.scrollWidth>innerWidth+1}});console.log('FORGE HIT',id,JSON.stringify(result));expect(result.h).toBeGreaterThanOrEqual(44);expect(result.y).toBeGreaterThanOrEqual(-1);expect(result.bottom).toBeLessThanOrEqual(result.viewport[1]+1);expect(result.hit).toBe(true);expect(result.overflow).toBe(false)
}
async function prove(p){expect(p.errors).toEqual([]);expect(p.network.filter(x=>!x.endsWith('/favicon.ico'))).toEqual([]);expect(await p.page.evaluate(()=>localStorage.getItem('academy-game04'))).toBe('SENTINELLE REELLE FICTIVE')}
async function forgeEntry(f){if(!await f.locator('#recevoir52FromPractice').isVisible()&&!await f.locator('#recevoir52FromAcademy').isVisible())await f.locator('#workspace49Back').click();return f.locator('#recevoir52FromPractice:visible, #recevoir52FromAcademy:visible').first();}
async function enterForge(f){await (await forgeEntry(f)).click();await phase(f,'lesson')}
for(const [width,height,touch] of [[1365,632,false],[320,568,true],[390,844,true],[844,390,true]])test('Forge recevoir vraie iframe '+width+'×'+height,async({browser},info)=>{
 const p=await setup(browser,width,height,touch),f=p.frame,initial=await read(f);await enterForge(f);
 await expect(f.locator('#recevoir52RuleGrid')).toBeVisible();await expect(f.locator('#recevoir52Person-0')).toHaveAttribute('aria-pressed','true');await expect(f.locator('#recevoir52Word')).toHaveText('je recevrai');await expect(f.locator('.recevoir52-radical strong')).toHaveText('recevr');await expect(f.locator('.recevoir52-ending strong')).toHaveText('ai');
 const exposed=await read(f);expect(exposed.seen).toContain('recevoir|futur simple|0');expect(exposed.seen).toContain('recevoir|futur simple|3');expect(exposed.study.cards['recevoir|futur simple|0'].observedAt).toBeGreaterThan(0);expect(exposed.events).toEqual(initial.events);expect(exposed.money).toBe(initial.money);
 await hit(f,'#recevoir52Next');await p.page.screenshot({path:info.outputPath('1-lecon.png')});await f.locator('#recevoir52Next').click();await phase(f,'forge');await expect(f.locator('#recevoir52RuleGrid')).toHaveCount(0);await expect(f.locator('#recevoir52Word')).toHaveCount(0);await expect(f.locator('.recevoir52-ending')).toHaveCount(0);await hit(f,'#recevoir52Ending-0');await p.page.screenshot({path:info.outputPath('2-forge.png')});
 if(width===844){await f.locator('#recevoir52Ending-1').click();await phase(f,'alternative');await expect(f.locator('#recevoir52Word')).toHaveText('je recevrai');}else{await f.locator('#recevoir52Ending-0').click();await phase(f,'joined');await expect(f.locator('#recevoir52View')).toContainText('je recevrai');}
 await hit(f,'#recevoir52Next');await f.locator('#recevoir52Next').click();await phase(f,'written');await expect(f.locator('#recevoir52View')).not.toContainText('je recevrai');await expect(f.locator('#recevoir52View')).toContainText('Sujet : je');await expect(f.locator('.recevoir52-block')).toHaveCount(0);await expect(f.locator('#recevoir52RuleGrid')).toHaveCount(0);await expect(f.locator('#recevoir52Word')).toHaveCount(0);await expect(f.locator('#recevoir52Answer')).toHaveValue('');await hit(f,'#recevoir52Answer');await hit(f,'#recevoir52Validate');if(width<=390){const field=await f.locator('#recevoir52Answer').boundingBox();const btn=await f.locator('#recevoir52Validate').boundingBox();expect(field.width).toBeGreaterThanOrEqual(260);expect(btn.y).toBeGreaterThanOrEqual(field.y+field.height);}
 await f.locator('#recevoir52Answer').focus();await expect(f.locator('#recevoir52Answer')).toBeFocused();await hit(f,'#recevoir52Answer');await p.page.screenshot({path:info.outputPath('3-ecriture.png')});await f.locator('#recevoir52Answer').fill('je recevrai');await f.locator('#recevoir52Validate').click();await phase(f,'result');await expect(f.locator('#recevoir52View')).toContainText('Forme retrouvée après apprentissage');await expect(f.locator('#recevoir52View')).toContainText('pas une preuve de maîtrise durable');await expect(f.locator('#recevoir52View')).toContainText('1/6 formes différentes retrouvées après apprentissage');await p.page.screenshot({path:info.outputPath('4-bilan.png')});
 const after=await read(f);expect(after.events).toEqual(initial.events);expect(after.money).toBe(initial.money);expect(after.owned).toEqual(initial.owned);expect(after.history['recevoir|futur simple|0']?.jan15Autonomous).not.toBe(true);
 await f.locator('#recevoir52View summary').filter({hasText:'Choisir une autre personne'}).click();await f.locator('#recevoir52Person-3').click();await phase(f,'lesson');await expect(f.locator('#recevoir52Word')).toHaveText('nous recevrons');await hit(f,'#recevoir52Exit');await f.locator('#recevoir52Exit').click();await expect(f.locator('#schoolPanel')).toBeHidden();
 await f.locator('#noki').click();await enterForge(f);await expect(f.locator('#recevoir52Word')).toHaveText('nous recevrons');await f.locator('#recevoir52Exit').click();await prove(p);await p.cx.close();
});
async function setTarget(f){
 if(await f.locator('#workspace49Back').isVisible())await f.locator('#workspace49Back').click();
 await f.locator('[data-study35="program"]').click();
 for(const [id,value] of [['janProgramVerbs','recevoir'],['janProgramTenses','futur simple']]){
  const group=f.locator('#'+id);const fold=group.locator('xpath=..');if(await fold.getAttribute('open')===null)await fold.locator('summary').click();
  const inputs=group.locator('input');for(let i=0;i<await inputs.count();i++){const input=inputs.nth(i),want=await input.getAttribute('value')===value;if(await input.isChecked()!==want)await input.setChecked(want)}
 }
 await f.locator('#janProgramSave').click();await f.locator('#study39DirectPractice').click();await expect(f.locator('#schoolQuestion')).toHaveAttribute('data-card-id',/^recevoir\|futur simple\|/);
}
test('Forge remplace aide réelle recevoir futur, aucune fausse preuve après retour',async({browser})=>{
 const p=await setup(browser,1365,632,false),f=p.frame;await setTarget(f);const before=await read(f),id=before.card;await f.locator('#reward34Hint').click();await phase(f,'lesson');
 const state=await read(f);expect(state.seen).toContain(id);expect(state.events).toEqual(before.events);expect(state.history[id].reward34).toBeTruthy();expect(state.money).toBe(before.money);
 await f.locator('#recevoir52Exit').click();await expect(f.locator('#schoolPanel')).toBeHidden();await f.locator('#noki').click();await expect(f.locator('#schoolPanel')).toBeVisible();await f.locator('#duo11').evaluate((_,id)=>window.__forgeTest.reopen(id),id);const answer=await f.locator('#duo11').evaluate((_,id)=>AcademySchool.cards.find(x=>x.id===id).a,id);await f.locator('#schoolAnswer').fill(answer);await f.locator('#schoolValidate').click();await expect(f.locator('#schoolFeedback')).toContainText('Réussite accompagnée');const after=await read(f);expect(after.events.at(-1)).toMatchObject({cardId:id,outcome:'assisted'});expect(after.history[id].jan15Autonomous).not.toBe(true);await prove(p);await p.cx.close();
});
test('Forge garde-fou refus save avant affichage, aucun modèle ni crédit',async({browser})=>{
 const p=await setup(browser,390,844,true),f=p.frame,before=await read(f);const entry=await forgeEntry(f);await f.locator('#duo11').evaluate(()=>window.__forgeTest.fail(true));await entry.click();await phase(f,'blocked');await expect(f.locator('#recevoir52View')).toContainText('Aucun modèle n’est affiché');await expect(f.locator('.recevoir52-block')).toHaveCount(0);const after=await read(f);expect(after.events).toEqual(before.events);expect(after.money).toBe(before.money);expect(after.history).toEqual(before.history);expect(after.seen).toEqual(before.seen);await f.locator('#recevoir52Exit').click();await prove(p);await p.cx.close();
});
test('Forge accessible depuis accueil Académie et retour jeu en une action',async({browser})=>{const p=await setup(browser,390,844,true,true),f=p.frame;await expect(f.locator('#recevoir52FromAcademy')).toBeVisible();await enterForge(f);await f.locator('#recevoir52Exit').click();await expect(f.locator('#schoolPanel')).toBeHidden();await expect(f.locator('#academyHome')).toBeHidden();await expect(f.locator('#duo11>canvas')).toBeVisible();await f.locator('#noki').click();await expect(f.locator('#schoolPanel')).toBeVisible();await prove(p);await p.cx.close()});
const endings=['-ai','-as','-a','-ons','-ez','-ont'],pronouns=['je','tu','il / elle / on','nous','vous','ils / elles'],forms=['je recevrai','tu recevras','il recevra','nous recevrons','vous recevrez','ils recevront'];
async function gridProof(f){
 const grid=f.locator('#recevoir52RuleGrid');await expect(grid).toBeVisible();await expect(grid.locator('button')).toHaveCount(6);
 for(let i=0;i<6;i++){
  const cell=f.locator('#recevoir52Person-'+i);await expect(cell.locator('.recevoir52-rule-pronoun')).toHaveText(pronouns[i]);await expect(cell.locator('.recevoir52-rule-ending')).toHaveText(endings[i]);await hit(f,'#recevoir52Person-'+i);
  await cell.click();await expect(grid.locator('button[aria-pressed=true]')).toHaveCount(1);await expect(cell).toHaveAttribute('aria-pressed','true');await expect(cell).toBeFocused();
  await expect(f.locator('#recevoir52Word')).toHaveText(forms[i]);await expect(f.locator('#recevoir52Word')).toHaveAttribute('aria-label',forms[i]);
  await expect(f.locator('#recevoir52Word .recevoir52-radical')).toHaveText('recevr');await expect(f.locator('#recevoir52Word .recevoir52-ending')).toHaveText(endings[i].slice(1));
  const colors=await f.locator('#recevoir52Word').evaluate(w=>{const style=e=>getComputedStyle(e);const b=document.querySelector('#recevoir52RuleGrid button[aria-pressed=true]');const left=w.querySelector('.recevoir52-radical'),right=w.querySelector('.recevoir52-ending');return {cell:style(b).backgroundColor,ending:style(right).backgroundColor,radical:style(left).backgroundColor,gap:right.getBoundingClientRect().left-left.getBoundingClientRect().right,pressed:style(b).boxShadow}});
  expect(colors.cell).toBe(colors.ending);expect(colors.radical).not.toBe(colors.ending);expect(Math.abs(colors.gap)).toBeLessThan(1);expect(colors.pressed).not.toBe('none')
 }
}
for(const [w,h,touch] of [[1365,632,false],[320,568,true],[390,844,true],[844,390,true]])test('Grille D52 six personnes et modèle contigu '+w+'×'+h,async({browser},info)=>{
 const p=await setup(browser,w,h,touch),f=p.frame,before=await read(f);await enterForge(f);await gridProof(f);await p.page.screenshot({path:info.outputPath('apres-grille.png')});
 const exposed=await read(f);for(let i=0;i<6;i++){const id='recevoir|futur simple|'+i;expect(exposed.seen).toContain(id);expect(exposed.study.cards[id].observedAt).toBeGreaterThan(0);}
 await hit(f,'#recevoir52Next');await f.locator('#recevoir52Next').click();await phase(f,'forge');await expect(f.locator('#recevoir52RuleGrid,#recevoir52Word')).toHaveCount(0);
 await expect(f.locator('#recevoir52View')).not.toContainText('ils recevront');await f.locator('#recevoir52Ending-5').click();await phase(f,'joined');await expect(f.locator('#recevoir52Word')).toHaveText('ils recevront');await expect(f.locator('#recevoir52RuleGrid')).toHaveCount(0);
 await f.locator('#recevoir52Next').click();await phase(f,'written');await expect(f.locator('#recevoir52View')).not.toContainText('ils recevront');await expect(f.locator('#recevoir52RuleGrid,#recevoir52Word,[aria-label="ils recevront"],[title="ils recevront"],.recevoir52-block')).toHaveCount(0);
 await f.locator('#recevoir52Answer').fill('ils recevront');await f.locator('#recevoir52Validate').click();await phase(f,'result');const after=await read(f);expect(after.events).toEqual(before.events);expect(after.money).toBe(before.money);expect(after.owned).toEqual(before.owned);await prove(p);await p.cx.close();
});
test('Captures comparatives ancien/nouveau au même format',async({browser},info)=>{
 const fs=require('node:fs');const path=process.env.FORGE52_BASELINE_SOURCE;
 test.skip(!path,'CI fournit le module historique exact');
 const previous=fs.readFileSync(path,'utf8'),now=fs.readFileSync(require.resolve('../modules/ui/recevoir52.js'),'utf8');expect(raw.split(now).length).toBe(2);
 const previousGame=game.replace(now,()=>previous);
 for(const [w,h,touch] of [[1365,632,false],[390,844,true],[844,390,true]]){
  const before=await setup(browser,w,h,touch,false,previousGame);await enterForge(before.frame);await expect(before.frame.locator('#recevoir52View')).toContainText('Terminaisons du futur : -ai');await before.page.screenshot({path:info.outputPath(w+'x'+h+'-avant.png')});await before.cx.close();
  const after=await setup(browser,w,h,touch);await enterForge(after.frame);await expect(after.frame.locator('#recevoir52RuleGrid')).toBeVisible();await after.page.screenshot({path:info.outputPath(w+'x'+h+'-apres.png')});await after.cx.close()
 }
});
async function keyboardProof(browser,info){
 for(const [w,h,hh] of [[390,844,450],[844,390,270]]){
  const p=await setup(browser,w,h,true),f=p.frame;await enterForge(f);await gridProof(f);await f.locator('#recevoir52Next').click();await f.locator('#recevoir52Ending-5').click();await f.locator('#recevoir52Next').click();await phase(f,'written');
  await p.page.setViewportSize({width:w,height:hh});await f.locator('#recevoir52Answer').focus();
  await expect(f.locator('#recevoir52View')).toHaveAttribute('data-short','true');
  // Wait for the scheduled visual-viewport/layout RAF to commit; then require
  // the actual form and cue to be on-screen together, not merely CSS flags.
  await expect.poll(()=>f.locator('#recevoir52Answer').evaluate(el=>{const r=el.getBoundingClientRect(),v=el.closest('#recevoir52View').getBoundingClientRect(),q=el.closest('form').getBoundingClientRect();return r.top>=Math.max(0,v.top)-1&&q.bottom<=Math.min(v.bottom,innerHeight)+1&&el===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)}),{timeout:5000}).toBe(true);
  await hit(f,'#recevoir52Answer');await hit(f,'#recevoir52Validate');
  const cue=await f.locator('#recevoir52View .recevoir52-card p').first().evaluate(e=>{const r=e.getBoundingClientRect(),scroll=e.closest('#recevoir52View').getBoundingClientRect();return {shown:r.top>=scroll.top-1&&r.bottom<=Math.min(scroll.bottom,innerHeight)+1,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}});expect(cue.shown).toBe(true);expect(cue.hit).toBe(true);
  await p.page.screenshot({path:info.outputPath('clavier-'+w+'x'+hh+'.png')});await f.locator('#recevoir52Answer').fill('ils recevront');await f.locator('#recevoir52Validate').click();await phase(f,'result');await prove(p);await p.cx.close();
 }
}
test('Clavier réduit simulé Chromium, question et validation simultanées',async({browser},info)=>keyboardProof(browser,info));
test('Grille puis clavier réduit simulé WebKit Linux, aucun modèle final',async({},info)=>{test.setTimeout(60000);const browser=await require('@playwright/test').webkit.launch();try{await keyboardProof(browser,info)}finally{await browser.close()}});
