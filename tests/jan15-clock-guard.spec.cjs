const {test,expect}=require('@playwright/test');
const {renderGame,renderHost}=require('../tools/build-lab52-exam-quality.cjs');
const host=renderHost(),native=renderGame(),base='http://127.0.0.1:8080';
const a="lab44Port.postMessage({type:'lab44-booted',active:activeProfile});";
if(native.split(a).length!==2)throw Error('anchor changed');
const game=native.replace(a,"window.fixtureNalAudit=(kind)=>{const today=janDay(),future=new Date(Date.parse(today+'T00:00:00Z')+2*86400000).toISOString().slice(0,10),event={cardId:'cueillir|futur simple|0',day:kind==='full'?today:future,outcome:'autonomous',mode:'practice',rule:null};janEvents=Array.from({length:kind==='full'?4096:1},()=>({...event}));if(!saveAcademy())throw Error('fixture save');janShowCard(AcademySchool.cards.find(x=>x.id==='recevoir|futur simple|0'));};window.fixtureNalChoose=()=>janShowCard(AcademySchool.cards.find(x=>x.id==='recevoir|futur simple|1'));window.fixtureNalFuture=()=>{const today=janDay(),future=new Date(Date.parse(today+'T00:00:00Z')+2*86400000).toISOString().slice(0,10);janEvents=[{cardId:'cueillir|futur simple|0',day:future,outcome:'autonomous',mode:'practice',rule:null}];if(!saveAcademy())throw Error('fixture save');};window.fixtureNalExam=()=>({card:schoolCard?.id,answer:schoolCard?.a,correct:janExam?.correct,index:janExam?.index,cues:janExam?.cues});window.fixtureNalState=()=>({snapshot:JSON.parse(localStorage.getItem(profileSaveKey())||'null'),events:janEvents,goal:janObjective(),currency:team.money,day:janDay()});"+a);
const SE={'academy-game04':'STABLE FICTIF','academy-preview:conjugaison-defis-academie-03:play:academy-game04':'A03 FICTIF','academy-preview:conjugaison-defis-academie-03:dev:academy-game04':'DEV FICTIF'};
for(const kind of ['full','rollback'])test('chronologie journal opaque Lab: '+kind,async({browser})=>{
const cx=await browser.newContext({viewport:{width:1366,height:768},timezoneId:'UTC'}),page=await cx.newPage(),errors=[],network=[];
try{await page.clock.setFixedTime(new Date('2027-01-02T12:00:00Z'));page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{if(r.request().url()===base+'/lab/')return r.fulfill({contentType:'text/html; charset=utf-8',body:host});if(r.request().url()===base+'/lab/jeu-test.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:game});network.push(r.request().url());return r.abort()});await page.addInitScript(s=>{if(location.pathname==='/lab/')for(const [k,v] of Object.entries(s))localStorage.setItem(k,v)},SE);
await page.goto(base+'/lab/');const f=page.frameLocator('#laboratoire');await f.locator('#homeAcademy').click();await f.locator('#study39DirectPractice').click();await f.locator('body').evaluate((_el,kind)=>window.fixtureNalAudit(kind),kind);await expect(f.locator('#schoolQuestion')).toHaveAttribute('data-card-id','recevoir|futur simple|0');
const state=()=>f.locator('body').evaluate(()=>window.fixtureNalState()),before=await state();
await f.locator('#schoolAnswer').fill('je recevrai');await f.locator('#schoolValidate').click();await expect(f.locator('#schoolFeedback')).toContainText('Réussite autonome');const after=await state();
expect(after.snapshot.history['recevoir|futur simple|0'].jan15Autonomous).toBe(true);
expect(after.snapshot.history['recevoir|futur simple|0'].independent).toBe(true);
expect(after.goal.count).toBe(before.goal.count+1);
expect(after.currency).toBe(before.currency+3);
if(kind==='full'){expect(after.events).toEqual(before.events);expect(after.snapshot.jan15State.events).toEqual(before.snapshot.jan15State.events);await expect(f.locator('#schoolFeedback')).toContainText('saturé');}
else{expect(after.events).toEqual(before.events);expect(after.snapshot.jan15State.events).toEqual(before.snapshot.jan15State.events);await expect(f.locator('#schoolFeedback')).toContainText('Horloge antérieure au journal');await expect(f.locator('#schoolFeedback')).not.toContainText('saturé');
 // Clock recovery is explicit; the preserved day is not invented or rewritten.
 await page.clock.setFixedTime(new Date('2027-01-04T12:00:00Z'));await f.locator('body').evaluate(()=>window.fixtureNalChoose());await expect(f.locator('#schoolQuestion')).toHaveAttribute('data-card-id','recevoir|futur simple|1');expect((await state()).day).toBe('2027-01-04');
 await f.locator('#schoolAnswer').fill('tu recevras');await f.locator('#schoolValidate').click();await expect(f.locator('#schoolFeedback')).toContainText('Réussite autonome');await expect(f.locator('#schoolFeedback')).not.toContainText('Horloge antérieure');
 const resumed=await state();expect(resumed.events).toEqual([...before.events,{cardId:'recevoir|futur simple|1',day:'2027-01-04',outcome:'autonomous',mode:'practice',rule:null}]);expect(resumed.snapshot.jan15State.events).toEqual(resumed.events);expect(resumed.snapshot.history['recevoir|futur simple|0']).toEqual(after.snapshot.history['recevoir|futur simple|0']);expect(resumed.currency).toBe(after.currency+3);expect(resumed.goal.count).toBe(after.goal.count+1);
 console.log(JSON.stringify({kind:'clock-recovery',events:resumed.events,coins:resumed.currency-before.currency}));
}
console.log(JSON.stringify({kind,beforeEvents:before.events.length,afterEvents:after.events.length,days:after.events.slice(0,2).map(e=>e.day),before:before.goal,after:after.goal,coins:after.currency-before.currency}));
expect(errors).toEqual([]);expect(network).toEqual([]);expect(await page.evaluate(s=>Object.keys(s).every(k=>localStorage.getItem(k)===s[k]),SE)).toBe(true);
}finally{await cx.close()}});
// Convergence : le contrôle dont la première tâche est une identification ne fabrique
// pas non plus de score si l'horloge est antérieure au journal.
test('horloge antérieure, contrôle qualité reconnaissance : score et trace intacts',async({browser})=>{
 const cx=await browser.newContext({viewport:{width:1366,height:768},timezoneId:'UTC'}),page=await cx.newPage(),errors=[],network=[];
 try{await page.clock.setFixedTime(new Date('2027-01-02T12:00:00Z'));page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{if(r.request().url()===base+'/lab/')return r.fulfill({contentType:'text/html; charset=utf-8',body:host});if(r.request().url()===base+'/lab/jeu-test.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:game});network.push(r.request().url());return r.abort()});await page.addInitScript(s=>{if(location.pathname==='/lab/')for(const [k,v] of Object.entries(s))localStorage.setItem(k,v)},SE);
 await page.goto(base+'/lab/');const f=page.frameLocator('#laboratoire');await f.locator('#homeAcademy').click();await f.locator('[data-study35="exam"]').click();await f.locator('#study35UnseenExam').click();
 await expect(f.locator('#schoolQuestion')).toContainText('Reconnaissance');
 await f.locator('body').evaluate(()=>window.fixtureNalFuture());
 const state=()=>f.locator('body').evaluate(()=>window.fixtureNalState()),exam=()=>f.locator('body').evaluate(()=>window.fixtureNalExam()),before=await state(),question=await exam();
 expect(question.card).toContain('|infinitif présent|');
 await f.locator('#schoolAnswer').fill(question.answer);await f.locator('#schoolValidate').click();
 await expect(f.locator('#schoolFeedback')).toContainText('horloge antérieure au journal');const after=await state();expect(after.snapshot).toEqual(before.snapshot);expect(after.events).toEqual(before.events);expect(after.currency).toBe(before.currency);expect(after.goal).toEqual(before.goal);expect(await exam()).toEqual(question);
 await expect(f.locator('#schoolQuestion')).toContainText('Reconnaissance');expect(errors).toEqual([]);expect(network).toEqual([]);expect(await page.evaluate(s=>Object.keys(s).every(k=>localStorage.getItem(k)===s[k]),SE)).toBe(true);
 console.log(JSON.stringify({kind:'exam-rejected-clock',score:question.correct,index:question.index,events:after.events.length}));
 }finally{await cx.close()}
});