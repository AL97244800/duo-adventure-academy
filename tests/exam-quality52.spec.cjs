const {test,expect}=require('@playwright/test');const baseline=require('../tools/build-lab52-recevoir.cjs'),candidate=require('../tools/build-lab52-exam-quality.cjs');
const url='http://127.0.0.1:8080/exam52/',marker='requestAnimationFrame(frame);\nconst lab43Scenario=';
function gameFor(enabled){
 let html=(enabled?candidate:baseline).renderGame();
 const ramMarker="const localStorage=Object.freeze({getItem:k=>labRAM.has(String(k))?labRAM.get(String(k)):null,setItem:(k,v)=>{k=String(k);v=String(v);";
 if(html.split(marker).length!==2||html.split(ramMarker).length!==2)throw Error('Ancre audit inf manquante');
 html=html.replace(ramMarker,()=>ramMarker+"if(window.__examTestQuota&&k.startsWith('academy-game04')&&!k.endsWith('-backup'))throw new DOMException('Quota fictif','QuotaExceededError');");
 return html.replace(marker,()=>`window.__examTest={read:()=>JSON.parse(JSON.stringify({raw:localStorage.getItem(profileSaveKey()),events:janEvents,seen:janSeen,study:study35State,context:context42State,money:team.money,owned:[...accounts[0].owned],goal:janObjective(),card:schoolCard?.id,queue:janExam?.queue.map(c=>c.id)||[],cues:janExam?.cues||{},rows:study35.summarize({state:study35State,events:janEvents,history:schoolHistory,program:janProgram,now:Date.now(),day:janDay()}).rows})),answer:id=>AcademySchool.cards.find(x=>x.id===id).a,quota:v=>window.__examTestQuota=v,show:id=>janShowCard(AcademySchool.cards.find(x=>x.id===id))};`+marker);
}
async function setup(browser,enabled,viewport={width:1365,height:632}){
 const cx=await browser.newContext({viewport,hasTouch:viewport.width<500,isMobile:viewport.width<500}),page=await cx.newPage(),errors=[],network=[];
 page.on('pageerror',e=>errors.push(e.message));const game=gameFor(enabled),host=candidate.renderHost();
 await page.route('**/*',r=>{const u=r.request().url();if(u===url)return r.fulfill({contentType:'text/html; charset=utf-8',body:host});if(u===url+'jeu-test.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:game});network.push(u);return r.abort()});
 await page.goto(url);await page.evaluate(()=>localStorage.setItem('academy-game04','SENTINELLE EXAM FICTIVE'));const f=page.frameLocator('#laboratoire');await f.locator('#homeAcademy').click();await f.locator('[data-study35="exam"]').click();
 expect(await f.locator('#duo11').evaluate(()=>self.origin)).toBe('null');return {cx,page,f,errors,network};
}
const read=f=>f.locator('#duo11').evaluate(()=>window.__examTest.read());
const answer=(f,id)=>f.locator('#duo11').evaluate((_,id)=>window.__examTest.answer(id),id);
const prove=async p=>{expect(p.errors).toEqual([]);expect(p.network.filter(x=>!x.endsWith('/favicon.ico'))).toEqual([]);expect(await p.page.evaluate(()=>localStorage.getItem('academy-game04'))).toBe('SENTINELLE EXAM FICTIVE');await p.cx.close()};
async function setContextSingleton(f,includePresent=false,verb='recevoir',includedTense='indicatif présent'){
 if(await f.locator('#workspace49Back').isVisible())await f.locator('#workspace49Back').click();await f.locator('[data-study35="program"]').click();
 for(const [id,value] of [['janProgramVerbs',verb],['janProgramTenses','infinitif présent']]){
  const group=f.locator('#'+id);const fold=group.locator('xpath=..');if(await fold.getAttribute('open')===null)await fold.locator('summary').click();
  for(const input of await group.locator('input').all()){const inputValue=await input.getAttribute('value'),want=inputValue===value||includePresent&&id==='janProgramTenses'&&inputValue===includedTense;if(await input.isChecked()!==want)await input.setChecked(want)}
 }
 await f.locator('#janProgramSave').click();await f.locator('[data-study35="exam"]').click();
}
test('baseline D52 ordinary default shows lemma before recognition and scores evidence as autonomous',async({browser},info)=>{
 const p=await setup(browser,false),f=p.f;await f.locator('#study35UnseenExam').click();let encountered=new Set(),id=null,matched=false;
 for(let i=0;i<24;i++){let state=await read(f);id=state.card;let verb=id.split('|')[0];if(id.includes('|infinitif présent|')){expect(encountered.has(verb)).toBe(true);await expect(f.locator('#schoolQuestion')).toContainText('retrouve son infinitif');await p.page.screenshot({path:info.outputPath('baseline-infinitif.png')});await f.locator('#schoolAnswer').fill(await answer(f,id));await f.locator('#schoolValidate').click();let after=await read(f);expect(after.events.at(-1)).toMatchObject({cardId:id,outcome:'autonomous',mode:'exam'});expect(after.rows.find(r=>r.cardId===id).status).toBe('autonomous');matched=true;break;}await expect(f.locator('#schoolQuestion')).toContainText(verb);encountered.add(verb);await f.locator('#schoolAnswer').fill(await answer(f,id));await f.locator('#schoolValidate').click()}
 expect(matched).toBe(true);await prove(p)
});
test('candidate recognition first, source reserved and excluded, 24 correct score and no false evidence',async({browser},info)=>{
 const p=await setup(browser,true),f=p.f,initial=await read(f);await f.locator('#study35UnseenExam').click();let state=await read(f),ids=state.queue,cues=Object.values(state.cues).map(c=>c.id);expect(ids.length).toBe(24);expect(ids.slice(0,2).every(id=>id.includes('|infinitif présent|'))).toBe(true);expect(ids.every(id=>!cues.includes(id))).toBe(true);
 for(const id of ids){state=await read(f);expect(state.card).toBe(id);if(id.includes('|infinitif présent|')){const cue=state.cues[id];expect(state.seen).toContain(cue.id);expect(state.study.cards[cue.id].observedAt).toBeGreaterThan(0);expect(JSON.parse(state.raw).study35State.cards[cue.id].observedAt).toBeGreaterThan(0);await expect(f.locator('#schoolQuestion')).toContainText('Reconnaissance');await expect(f.locator('#schoolQuestion')).toContainText(cue.a);await p.page.screenshot({path:info.outputPath('candidate-infinitif.png')});}await expect(f.locator('#reward34Hint')).toBeHidden();await f.locator('#schoolAnswer').fill(await answer(f,id));await f.locator('#schoolValidate').click()}
 await expect(f.locator('#schoolQuestion')).toContainText('24/24 réponses justes');await expect(f.locator('#schoolQuestion')).toContainText('2 identification(s)');state=await read(f);expect(state.events).toHaveLength(24);for(const id of ids.filter(id=>id.includes('|infinitif présent|'))){const row=state.rows.find(s=>s.cardId===id);expect(row.recognitionExamCorrect).toBe(1);expect(row.autonomous).toBe(0);expect(row.status).not.toBe('autonomous');}
 expect(state.money).toBe(initial.money);expect(state.owned).toEqual(initial.owned);expect(state.goal).toEqual(initial.goal);await prove(p)
});
test('candidate recognition source failure blocks before display, no event or progression',async({browser})=>{
 const p=await setup(browser,true),f=p.f,before=await read(f);await f.locator('#duo11').evaluate(()=>window.__examTest.quota(true));await f.locator('#study35UnseenExam').click();await expect(f.locator('#schoolQuestion')).toContainText('question non affichée');await expect(f.locator('#schoolQuestion')).not.toContainText('il reçoit');await expect(f.locator('#schoolAnswer')).toBeDisabled();const after=await read(f);expect(after.events).toEqual(before.events);expect(after.study).toEqual(before.study);expect(after.seen).toEqual(before.seen);expect(after.raw).toBe(before.raw);expect(after.goal).toEqual(before.goal);await prove(p)
});
test('context recognition only, source persisted before display and score separated',async({browser})=>{
 const p=await setup(browser,true,{width:390,height:844}),f=p.f;await setContextSingleton(f);const before=await read(f);await f.locator('#context42Start').click();await expect(f.locator('#context42Panel')).toContainText('il reçoit');await expect(f.locator('#context42Panel')).toContainText('Identification du verbe');let state=await read(f);expect(state.study.cards['recevoir|indicatif présent|2'].observedAt).toBeGreaterThan(0);expect(state.seen).toContain('recevoir|indicatif présent|2');await f.locator('#context42Answer').fill('recevoir');await f.locator('#context42Validate').click();await expect(f.locator('#context42Panel')).toContainText('1/1 identifications');state=await read(f);expect(state.events).toEqual(before.events);expect(state.money).toBe(before.money);expect(state.goal).toEqual(before.goal);await prove(p)
});

test('small programme with all six possible source forms uses honest reduced ordinary format',async({browser})=>{
 const p=await setup(browser,true),f=p.f;await setContextSingleton(f,true);
 await expect(f.locator('#study35UnseenExam')).toContainText('6 questions non rencontrées (format réduit)');await expect(f.locator('#study35Content')).toContainText('Elle reste au programme.');
 await f.locator('#study35UnseenExam').click();const state=await read(f),ids=state.queue;expect(ids.length).toBe(6);expect(ids[0]).toBe('recevoir|infinitif présent|0');expect(ids).not.toContain(state.cues[ids[0]].id);
 for(const id of ids){await f.locator('#schoolAnswer').fill(await answer(f,id));await f.locator('#schoolValidate').click()}
 await expect(f.locator('#schoolQuestion')).toContainText('6/6 réponses justes');await prove(p)
});
test('contextual source reservation quota does not reveal the cue or mutate session',async({browser})=>{
 const p=await setup(browser,true,{width:390,height:844}),f=p.f;await setContextSingleton(f);const before=await read(f);await f.locator('#duo11').evaluate(()=>window.__examTest.quota(true));await f.locator('#context42Start').click();
 await expect(f.locator('#context42Panel')).toBeHidden();await expect(f.locator('#study35Content')).toContainText('Contrôle indisponible : sauvegarde impossible.');
 const after=await read(f);expect(after.context).toEqual(before.context);expect(after.study).toEqual(before.study);expect(after.raw).toBe(before.raw);expect(after.events).toEqual(before.events);expect(after.seen).toEqual(before.seen);await prove(p)
});

const cueId='cueillir|indicatif présent|2',aliasId='cueillir|impératif présent|0',otherId='cueillir|futur simple|0';
function checkAliasExposure(state){
 const source=state.study.cards[cueId],alias=state.study.cards[aliasId];expect(source.observedAt).toBeGreaterThan(0);expect(alias.observedAt).toBe(source.observedAt);expect(alias.observedDay).toBe(source.observedDay);expect(state.seen).toContain(aliasId);expect(JSON.parse(state.raw).study35State.cards[aliasId]).toEqual(alias);expect(state.study.cards[otherId]).toBeUndefined();expect(state.seen).not.toContain(otherId);
}
async function answerAlias(f,before){await f.locator('#duo11').evaluate((_,id)=>window.__examTest.show(id),aliasId);await expect(f.locator('#schoolQuestion')).toHaveAttribute('data-card-id',aliasId);await f.locator('#schoolAnswer').fill('cueille');await f.locator('#schoolValidate').click();await expect(f.locator('#schoolFeedback')).toContainText('Réussite accompagnée');const after=await read(f);expect(after.events.at(-1)).toMatchObject({cardId:aliasId,outcome:'assisted'});expect(after.money).toBeLessThanOrEqual(before.money+1);expect(after.goal).toEqual(before.goal);}
test('contextual cue also exposes lexical imperative across sessions, not independent Plume',async({browser})=>{
 const p=await setup(browser,true),f=p.f;await setContextSingleton(f,true,'cueillir','impératif présent');const before=await read(f);await f.locator('#context42Start').click();await expect(f.locator('#context42Panel')).toContainText('il cueille');checkAliasExposure(await read(f));
 await f.locator('#context42Abort').click();await f.locator('#context42Back').click();if(await f.locator('#workspace49Back').isVisible())await f.locator('#workspace49Back').click();await f.locator('#study39DirectPractice').click();
 await answerAlias(f,before);await prove(p);
});
test('ordinary recognition reserves the lexical alias even outside the selected programme',async({browser})=>{
 const p=await setup(browser,true),f=p.f;await setContextSingleton(f,false,'cueillir');const before=await read(f);await f.locator('#study35UnseenExam').click();await expect(f.locator('#schoolQuestion')).toContainText('il cueille');checkAliasExposure(await read(f));
 await f.locator('#schoolAnswer').fill('cueillir');await f.locator('#schoolValidate').click();await expect(f.locator('#schoolQuestion')).toContainText('1/1 réponses justes');const after=await read(f);expect(after.events).toHaveLength(before.events.length+1);expect(after.money).toBe(before.money);expect(after.goal).toEqual(before.goal);await prove(p);
});
test('guided recognition practice exposes visible imperative too, not the whole family',async({browser})=>{
 const p=await setup(browser,true),f=p.f;await setContextSingleton(f,true,'cueillir','impératif présent');const before=await read(f);if(await f.locator('#workspace49Back').isVisible())await f.locator('#workspace49Back').click();await f.locator('#study39DirectPractice').click();
 await f.locator('#duo11').evaluate((_,id)=>window.__examTest.show(id),'cueillir|infinitif présent|0');await expect(f.locator('#schoolQuestion')).toContainText('il cueille');checkAliasExposure(await read(f));await answerAlias(f,before);await prove(p);
});
test('contextual lexical cue save refusal reveals neither form and changes no state',async({browser})=>{
 const p=await setup(browser,true),f=p.f;await setContextSingleton(f,true,'cueillir','impératif présent');const before=await read(f);await f.locator('#duo11').evaluate(()=>window.__examTest.quota(true));await f.locator('#context42Start').click();await expect(f.locator('#context42Panel')).toBeHidden();await expect(f.locator('#study35Content')).toContainText('Contrôle indisponible : sauvegarde impossible.');
 const after=await read(f);expect(after.raw).toBe(before.raw);expect(after.study).toEqual(before.study);expect(after.seen).toEqual(before.seen);expect(after.events).toEqual(before.events);expect(after.goal).toEqual(before.goal);await prove(p);
});
