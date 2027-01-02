'use strict';
const {test,expect,chromium,webkit}=require('@playwright/test');
const {renderHost,renderGame}=require('../tools/build-lab53-forge.cjs');
const oracle=require('./fixtures/conjugaison-reference-38.json').forms;
const root='http://127.0.0.1:8084/audit53/',host=renderHost(),production=renderGame();
const marker='requestAnimationFrame(frame);\nconst lab43Scenario=';
if(production.split(marker).length!==2)throw Error('Ancre indépendante absente');
const fixture=production.replace(marker,()=>`const realAuditSave53=saveAcademy,AuditDate53=Date;let shiftAudit53=0;
window.__auditForge53={
 state:()=>JSON.parse(JSON.stringify({money:team.money,events:janEvents,goal:janObjective(),owned:[...accounts[0].owned],study:study35State,history:schoolHistory,seen:janSeen,saved:JSON.parse(localStorage.getItem(profileSaveKey())||'null')})),
 current:id=>{const c=AcademySchool.cards.find(x=>x.id===id);if(!c||!schoolOpen||janExam)throw Error('audit not in practice');activeSection=sections[0];schoolKind='verb';study35Mode='practice';janShowCard(c)},
 shift:ms=>{shiftAudit53+=ms;window.Date=class extends AuditDate53{constructor(...a){super(...(a.length?a:[AuditDate53.now()+shiftAudit53]))}static now(){return AuditDate53.now()+shiftAudit53}}},
 fail:yes=>{saveAcademy=yes?()=>false:realAuditSave53}
};`+marker);
const call=(f,fn,p)=>f.locator('#duo11').evaluate(fn,p);
const state=f=>call(f,()=>__auditForge53.state());
const phase=(f,p)=>expect(f.locator('#recevoir52View')).toHaveAttribute('data-phase',p);
async function setup(engine,w,h,touch){
 const b=await engine.launch({headless:true}),cx=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,deviceScaleFactor:1}),page=await cx.newPage(),errors=[],network=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{const u=r.request().url();if(u===root)return r.fulfill({contentType:'text/html; charset=utf-8',body:host});if(u===root+'jeu-test.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:fixture});if(!u.endsWith('/favicon.ico'))network.push(u);return r.abort()});
 await page.goto(root);await page.evaluate(()=>{localStorage.setItem('academy-game04','ROOT SENTINEL');localStorage.setItem('academy-preview:conjugaison-defis-academie-03:play:academy-game04','A03 SENTINEL')});
 const f=page.frameLocator('#laboratoire');await expect(page.locator('#laboratoire')).toHaveAttribute('sandbox','allow-scripts allow-forms');expect(await call(f,()=>self.origin)).toBe('null');await f.locator('#homeAcademy').click();await expect(f.locator('#recevoir52FromAcademy')).toHaveText('Apprendre · Forge');await expect(f.locator('#study35Activities nav button')).toHaveCount(6);return {b,cx,page,f,errors,network};
}
async function overview(f){if(await f.locator('#workspace49Back').isVisible())await f.locator('#workspace49Back').click();await expect(f.locator('#recevoir52FromAcademy')).toBeVisible();}
async function choose(f,v,t,expected='lesson'){await overview(f);await f.locator('#recevoir52FromAcademy').click();await expect(f.locator('#study35Activities')).toBeHidden();await expect(f.locator('#workspace49Back')).toBeVisible();await f.locator('#forge53Verb').selectOption(v);await f.locator('#forge53Tense').selectOption(t);await f.locator('#forge53Start').click();await phase(f,expected);}
async function exit(f){await f.locator('#recevoir52Exit').click();await expect(f.locator('#schoolPanel')).toBeHidden();await f.locator('#noki').click();await expect(f.locator('#schoolPanel')).toBeVisible();}
async function program(f,verbs,tenses){await overview(f);await f.locator('[data-study35="program"]').click();for(const [id,values] of [['janProgramVerbs',verbs],['janProgramTenses',tenses]]){const g=f.locator('#'+id),fold=g.locator('xpath=..');if(await fold.getAttribute('open')===null)await fold.locator('summary').click();const a=g.locator('input');for(let i=0;i<await a.count();i++){const el=a.nth(i),want=values.includes(await el.getAttribute('value'));if(await el.isChecked()!==want)await el.setChecked(want)}}await f.locator('#janProgramSave').click();}
async function practice(f,id){await overview(f);await f.locator('#study39DirectPractice').click();await call(f,(_,id)=>__auditForge53.current(id),id);await expect(f.locator('#schoolQuestion')).toHaveAttribute('data-card-id',id)}
async function hit(f,sel){const x=await f.locator(sel).evaluate(e=>{const r=e.getBoundingClientRect(),v=visualViewport;return {w:r.width,h:r.height,top:r.top,bottom:r.bottom,view:[v?.offsetTop||0,Math.min(innerHeight,(v?.offsetTop||0)+(v?.height||innerHeight))],inside:r.left>=-1&&r.right<=innerWidth+1,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}});expect(x.w).toBeGreaterThanOrEqual(44);expect(x.h).toBeGreaterThanOrEqual(44);expect(x.top).toBeGreaterThanOrEqual(x.view[0]-1);expect(x.bottom).toBeLessThanOrEqual(x.view[1]+1);expect(x.inside&&x.hit).toBe(true);return x;}
async function finish(p){expect(p.errors).toEqual([]);expect(p.network).toEqual([]);expect(await p.page.evaluate(()=>[localStorage.getItem('academy-game04'),localStorage.getItem('academy-preview:conjugaison-defis-academie-03:play:academy-game04')])).toEqual(['ROOT SENTINEL','A03 SENTINEL']);}
async function exposed(f,ids){const s=await state(f);for(const id of ids){expect(s.seen,id).toContain(id);expect(s.study.cards[id]?.observedAt,id).toBeGreaterThan(0);expect(s.saved.study35State.cards[id],id).toEqual(s.study.cards[id]);expect(['hint','explanation'],id).toContain(s.history[id]?.reward34?.help);}return s;}
async function answerPractice(f,id){await practice(f,id);await f.locator('#schoolAnswer').fill(oracle[id]);await f.locator('#schoolValidate').click();let s=await state(f);expect(s.events.at(-1)).toMatchObject({cardId:id,outcome:'assisted'});expect(s.goal.count).toBe(0);return s;}
async function selectText(f,selector,text){const options=f.locator(selector);for(let i=0;i<await options.count();i++){if((await options.nth(i).textContent())===text){await options.nth(i).click();return}}throw Error('Option absente : '+text);}
async function startWritten(f,parts,target){await f.locator('#recevoir52Next').click();let p=await f.locator('#recevoir52View').getAttribute('data-phase');if(p==='forge'){await selectText(f,'#recevoir52View .recevoir52-choice',target);p=await f.locator('#recevoir52View').getAttribute('data-phase');}
 if(p==='assembly'){for(const text of parts)await selectText(f,'#recevoir52View .recevoir52-assembly-choice:enabled',text);}
 await phase(f,'joined');await f.locator('#recevoir52Next').click();await phase(f,'written');await expect(f.locator('#recevoir52RuleGrid,#recevoir52Word,.recevoir52-assembly-line,.recevoir52-choices')).toHaveCount(0);await expect(f.locator('#recevoir52Answer')).toHaveValue('');}
function verifyNoCredit(a,b){expect(a.money).toBe(b.money);expect(a.events).toEqual(b.events);expect(a.goal).toEqual(b.goal);expect(a.owned).toEqual(b.owned)}
test('D53 independent real UI: compound exposures survive a program change and later same-day practice',async()=>{
 const p=await setup(chromium,1365,632,false),f=p.f;try{
 const before=await state(f);await choose(f,'cueillir','passé composé');await expect(f.locator('#recevoir52RuleGrid button')).toHaveCount(6);
 // Independent expected complete spelling and segment distinction, not model oracle.
 await expect(f.locator('#recevoir52Word')).toHaveAttribute('aria-label','j’ai cueilli');await expect(f.locator('#recevoir52Word .recevoir52-auxiliary')).toHaveText('ai');await expect(f.locator('#recevoir52Word .recevoir52-participle')).toHaveText('cueilli');const elision=await f.locator('#recevoir52Word .recevoir52-token-run').first().evaluate(run=>{const [a,b]=run.children,ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();return {text:run.textContent,gap:rb.left-ra.right}});expect(elision.text).toBe('j’ai');expect(Math.abs(elision.gap)).toBeLessThan(1.1);
 await exposed(f,['cueillir|passé composé|0','cueillir|participe passé|0','avoir|indicatif présent|0']);
 await startWritten(f,['j’','ai','cueilli'],'ai');await f.locator('#recevoir52Answer').fill('j’ai cueilli');await f.locator('#recevoir52Validate').click();await phase(f,'result');
 const after=await state(f);verifyNoCredit(after,before);expect(after.study.cards['cueillir|passé composé|0'].memoryCorrect).toBe(1);
 await exit(f);await program(f,['cueillir','avoir'],['indicatif présent','participe passé','passé composé','impératif présent']);
 // More than the old five-minute exposure window; still assisted in same day.
 await call(f,()=>__auditForge53.shift(360000));
 const a=await answerPractice(f,'avoir|indicatif présent|0');expect(a.money-before.money).toBeLessThanOrEqual(1);
 // Return to overview, exercise exact independent PP after the compound.
 const b=await answerPractice(f,'cueillir|participe passé|0');expect(b.money-a.money).toBeLessThanOrEqual(1);
 await overview(f);await choose(f,'cueillir','indicatif présent');await exposed(f,['cueillir|impératif présent|0']);await exit(f);const c=await answerPractice(f,'cueillir|impératif présent|0');expect(c.goal.count).toBe(0);
 await finish(p);
 }finally{await p.b.close()}
});
test('D53 independent mobile WebKit: grammatical case counts, no leaked lemma, keyboard reduced',async({},info)=>{
 const p=await setup(webkit,844,390,true),f=p.f;try{
 const before=await state(f);
 await choose(f,'voir','impératif présent');await expect(f.locator('#recevoir52RuleGrid button')).toHaveCount(3);await expect(f.locator('#recevoir52Word')).toHaveAttribute('aria-label','vois');
 await f.locator('#recevoir52Person-2').tap();await expect(f.locator('#recevoir52Word')).toHaveAttribute('aria-label','voyez');
 for(let i=0;i<3;i++)await hit(f,'#recevoir52Person-'+i);
 await p.page.screenshot({path:info.outputPath('imperatif.png')});await exit(f);
 await choose(f,'cueillir','infinitif présent');await expect(f.locator('#recevoir52RuleGrid button')).toHaveCount(1);await expect(f.locator('#recevoir52Word')).toHaveAttribute('aria-label','cueillir');
 await startWritten(f,['cueill','ir'],'ir');
 const html=(await f.locator('#recevoir52View').innerHTML()).normalize('NFC').toLowerCase();expect(html).not.toMatch(/\bcueillir\b/u);await expect(f.locator('#recevoir52View')).toContainText('je cueille');await exposed(f,['cueillir|indicatif présent|0','cueillir|impératif présent|0']);
 await f.locator('#recevoir52Answer').focus();await p.page.setViewportSize({width:844,height:270});
 const metrics=()=>f.locator('#recevoir52View').evaluate(e=>{const list=[e.querySelector('#recevoir52Answer'),e.querySelector('#recevoir52Validate'),...e.querySelectorAll('.recevoir52-card p')];const h=Math.min(innerHeight,visualViewport?.height||innerHeight),top=visualViewport?.offsetTop||0;return list.map(x=>{const r=x.getBoundingClientRect();return {top:r.top,bottom:r.bottom,h,inside:r.top>=top-1&&r.bottom<=top+h+1,hit:x.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}})});
 await expect.poll(async()=>{let m=await metrics();return m.every(x=>x.inside&&x.hit)},{timeout:5000}).toBe(true);await hit(f,'#recevoir52Answer');await hit(f,'#recevoir52Validate');await p.page.screenshot({path:info.outputPath('infinitif-clavier.png')});
 await f.locator('#recevoir52Answer').fill('cueillir');await f.locator('#recevoir52Validate').click();await phase(f,'result');
 const after=await state(f);verifyNoCredit(after,before);expect(after.study.cards['cueillir|infinitif présent|0'].memoryCorrect).toBe(1);await finish(p);
 }finally{await p.b.close()}
});
test('D53 independent write refusal before exposure and before successful memory evidence',async()=>{
 const p=await setup(chromium,390,844,true),f=p.f;try{
 const before=await state(f);await call(f,()=>__auditForge53.fail(true));await choose(f,'recevoir','futur simple','blocked');await phase(f,'blocked');await expect(f.locator('#recevoir52RuleGrid,#recevoir52Word')).toHaveCount(0);await expect(f.locator('#recevoir52View')).not.toContainText('recevrai');
 const after=await state(f);expect(after.study).toEqual(before.study);expect(after.history).toEqual(before.history);expect(after.seen).toEqual(before.seen);verifyNoCredit(after,before);await finish(p)
 }finally{await p.b.close()}
});
