const { test, expect } = require('@playwright/test');
const {renderHost,renderGame}=require('../tools/build-lab44.cjs');
// Audit D48: expectations describe the exact historical defects, not acceptance
// criteria for the repair. No runtime edits, no real data, actual opaque Lab.
const base='http://127.0.0.1:8080/audit48/',sentinel='academy-game04',fake='TEMOIN_ADULTE_FICTIF';
const host=renderHost(),game=renderGame();
async function open(page,{pad=false,withoutVoice=false}={}){
 const errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{const url=r.request().url();if(url===base)return r.fulfill({contentType:'text/html; charset=utf-8',body:host});if(url===base+'jeu-test.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:game});network.push(url);return r.abort()});
 await page.addInitScript(({pad,withoutVoice,sentinel,fake})=>{
  if(window.top===window)localStorage.setItem(sentinel,fake);
  if(pad){window.pad48=Array.from({length:17},()=>({pressed:false}));Object.defineProperty(navigator,'getGamepads',{value:()=>[{id:'Manette fictive D48',mapping:'standard',buttons:window.pad48,axes:[0,0]}]})}
  if(withoutVoice)Object.defineProperty(window,'speechSynthesis',{value:undefined,configurable:true});
 },{pad,withoutVoice,sentinel,fake});
 await page.goto(base);const loc=page.frameLocator('#laboratoire');
 await expect(loc.locator('#homeAcademy')).toBeVisible();
 const child=page.frames().find(f=>f.url()===base+'jeu-test.html');expect(child).toBeTruthy();expect(await child.evaluate(()=>self.origin)).toBe('null');
 await loc.locator('#homeAcademy').click();await expect(loc.locator('#schoolPanel')).toBeVisible();
 return {loc,child,errors,network};
}
async function check(page,p){expect(p.errors).toEqual([]);expect(p.network).toEqual([]);expect(await page.evaluate(k=>localStorage.getItem(k),sentinel)).toBe(fake);expect(await p.child.evaluate(()=>{try{window.localStorage.getItem('academy-game04');return false}catch(e){return e.name==='SecurityError'}})).toBe(true)}
async function chooseOnly(p,verb,tense){
 const l=p.loc;
 await l.locator('#study35Activities [data-study35=program]').click();await l.locator('#janProgramDetails > details').nth(0).locator('summary').click();await l.locator('#janProgramDetails > details').nth(1).locator('summary').click();
 for(const x of await l.locator('#janProgramVerbs input').all()){const value=await x.getAttribute('value');if(value===verb)await x.check();else if(await x.isChecked())await x.uncheck()}
 for(const x of await l.locator('#janProgramTenses input').all()){const value=await x.getAttribute('value');if(value===tense)await x.check();else if(await x.isChecked())await x.uncheck()}
 await l.locator('#janProgramSave').click();
 await l.locator('#study35Activities [data-study35=practice]').click();
}
for(const [width,height] of [[390,844],[844,390]])test('D48 audit page de grimoire : forme exacte et exemple absents '+width+'×'+height,async({page})=>{
 await page.setViewportSize({width,height});const p=await open(page),l=p.loc;
 await chooseOnly(p,'tenir','infinitif passé');await expect(l.locator('#schoolQuestion')).toHaveAttribute('data-card-id','tenir|infinitif passé|0');
 await l.locator('#plumeLessonButton').click();
 const lesson=l.locator('#plumeLesson');await expect(lesson).toBeVisible();const text=await lesson.innerText();expect(text).toContain('tenir — infinitif passé');expect(text).toContain('auxiliaire');expect(text).not.toContain('tenu');expect(text).not.toContain('Après avoir tenu');
 console.log('HELP48 lesson '+width+'x'+height+' '+JSON.stringify(await p.child.evaluate(()=>{const section=document.querySelector('#schoolPanel section'),lesson=document.querySelector('#plumeLesson'),r=lesson.getBoundingClientRect(),s=section.getBoundingClientRect();return {height:Math.round(r.height),visibleHeight:Math.round(Math.max(0,Math.min(r.bottom,s.bottom,innerHeight)-Math.max(r.top,s.top,0))),sectionHeight:section.clientHeight,scrollTop:section.scrollTop}})));
 // Actual alternative via discovery exists, but the per-question help does not
 // connect to the row/application. This reveals exact verified form and example.
 await l.locator('#study35Activities [data-study35=discover]').click();await l.locator('#study35Verb').selectOption('tenir');await l.locator('#study35Tense').selectOption('infinitif passé');await l.locator('#study35OpenTable').click();
 await expect(l.locator('#study35Table')).toContainText('avoir tenu');await expect(l.locator('#study35Table')).toContainText('Après avoir tenu');
 await check(page,p);
});
test('D48 audit manette : choix du programme ne bascule pas au bouton A, clavier oui',async({page})=>{
 const p=await open(page,{pad:true}),l=p.loc;
 await l.locator('#study35Activities [data-study35=program]').click();await l.locator('#janProgramDetails > details').nth(0).locator('summary').click();const field=l.locator('#janProgramVerbs input[value=tenir]');
 await expect(field).toBeChecked();await page.bringToFront();await field.focus();
 async function press(i){await p.child.evaluate(i=>window.pad48[i].pressed=true,i);await page.waitForTimeout(160);await p.child.evaluate(i=>window.pad48[i].pressed=false,i);await page.waitForTimeout(160)}
 await press(1);await expect(field).toBeFocused();await expect(field).toBeChecked();
 await page.keyboard.press('Space');await expect(field).not.toBeChecked();
 await field.focus();await press(1);await expect(field).not.toBeChecked();
 // Prove the same synthetic standard-gamepad activation actually works on a button.
 await l.locator('#study35Activities [data-study35=discover]').focus();await press(1);await expect(l.locator('#study35Verb')).toBeVisible();
 await check(page,p);
});
test('D48 audit remédiation : règle générique conserve mais application existante ignorée',async({page})=>{
 const p=await open(page),l=p.loc;
 await l.locator('#schoolBackGrimoire').click();await l.locator('#schoolRem').click();await l.locator('#remTopic').selectOption('homophones');
 const id=await l.locator('#schoolQuestion').getAttribute('data-card-id');expect(id).toMatch(/^rem\|homophones\|/);
 const row=await p.child.evaluate(id=>{const c=AcademyRemediation.cards.find(c=>c.id===id);return {answer:c.a,...AcademyRemediation.explain(c)}},id);
 expect(row.application.length).toBeGreaterThan(8);
 await l.locator('#schoolAnswer').fill('réponse fictive fausse');await l.locator('#schoolValidate').click();
 await l.locator('#reward34Hint').click();await expect(l.locator('#schoolFeedback')).toContainText(row.rule);
 await expect(l.locator('#schoolFeedback')).not.toContainText(row.application);
 await l.locator('#reward34Correction').click();await expect(l.locator('#schoolFeedback')).toContainText(row.answer);await expect(l.locator('#schoolFeedback')).not.toContainText(row.application);
 console.log('HELP48 remédiation '+id+' application absente : '+row.application);
 await check(page,p);
});
test('D48 audit résultat contextualisé : correction après contrôle, mais pas de règle explicative',async({page})=>{
 const p=await open(page),l=p.loc;await chooseOnly(p,'tenir','infinitif passé');
 await l.locator('#study35Activities [data-study35=exam]').click();await l.locator('#context42Start').click();
 await l.locator('#context42Answer').fill('réponse fictive fausse');await l.locator('#context42Validate').click();
 await expect(l.locator('#context42Panel')).toContainText('Contrôle terminé');await expect(l.locator('#context42Panel')).toContainText('avoir tenu');
 await expect(l.locator('#context42Panel')).not.toContainText('auxiliaire');await expect(l.locator('#context42Panel')).not.toContainText('participe passé');
 await check(page,p);
});
test('D48 audit dictée : absence synthèse vocale simulée, aucune alerte ou alternative',async({page})=>{
 const p=await open(page,{withoutVoice:true}),l=p.loc;
 await l.locator('#schoolBackGrimoire').click();await l.locator('#schoolDict').click();
 await expect(l.locator('#schoolQuestion')).toContainText('Écris le mot entendu');await expect(l.locator('#schoolListen')).toBeEnabled();
 expect(await p.child.evaluate(()=>window.speechSynthesis===undefined)).toBe(true);
 const before=await l.locator('#schoolFeedback').textContent();await l.locator('#schoolListen').click();await expect(l.locator('#schoolFeedback')).toHaveText(before);
 await expect(l.locator('#schoolQuestion')).not.toContainText('indisponible');await check(page,p);
});