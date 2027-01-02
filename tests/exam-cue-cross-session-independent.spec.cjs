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
async function setContextSingleton(f,includePresent=false){
 if(await f.locator('#workspace49Back').isVisible())await f.locator('#workspace49Back').click();await f.locator('[data-study35="program"]').click();
 for(const [id,value] of [['janProgramVerbs','cueillir'],['janProgramTenses','infinitif présent']]){
  const group=f.locator('#'+id);const fold=group.locator('xpath=..');if(await fold.getAttribute('open')===null)await fold.locator('summary').click();
  for(const input of await group.locator('input').all()){const inputValue=await input.getAttribute('value'),want=inputValue===value||includePresent&&id==='janProgramTenses'&&inputValue==='impératif présent';if(await input.isChecked()!==want)await input.setChecked(want)}
 }
 await f.locator('#janProgramSave').click();await f.locator('[data-study35="exam"]').click();
}


async function verifyAssisted(p,before){
 const f=p.f;
 await f.locator('#duo11').evaluate((_,id)=>window.__examTest.show(id),'cueillir|impératif présent|0');
 await expect(f.locator('#schoolQuestion')).toHaveAttribute('data-card-id','cueillir|impératif présent|0');
 await f.locator('#schoolAnswer').fill('cueille');await f.locator('#schoolValidate').click();
 const after=await read(f);await expect(f.locator('#schoolFeedback')).toContainText('Réussite accompagnée');
 expect(after.events.at(-1)).toMatchObject({cardId:'cueillir|impératif présent|0',outcome:'assisted',mode:'memorize'});
 expect(after.money-before.money).toBeLessThanOrEqual(1);expect(after.goal).toEqual(before.goal);
 expect(after.owned).toEqual(before.owned);
 console.log(JSON.stringify({cue:'il cueille',target:'cueille',after:after.events.at(-1),coins:after.money-before.money,goal:[before.goal,after.goal]}));await prove(p)
}
async function assertExposure(f){
 const cue=await read(f);
 for(const id of ['cueillir|indicatif présent|2','cueillir|impératif présent|0']){
 expect(cue.study.cards[id].observedAt).toBeGreaterThan(0);
 expect(JSON.parse(cue.raw).study35State.cards[id].observedAt).toBeGreaterThan(0);
 expect(cue.seen).toContain(id);
 }
}
test('independent exact: context lexical exposure survives report and prevents subsequent false autonomy',async({browser})=>{
 const p=await setup(browser,true),f=p.f;await setContextSingleton(f,true);const before=await read(f);await f.locator('#context42Start').click();await expect(f.locator('#context42Panel')).toContainText('il cueille');await assertExposure(f);
 await f.locator('#context42Abort').click();await f.locator('#context42Back').click();if(await f.locator('#workspace49Back').isVisible())await f.locator('#workspace49Back').click();await f.locator('#study39DirectPractice').click();
 await verifyAssisted(p,before);
});
test('independent exact: practice recognition cue lexical exposure before display, no fresh false proof',async({browser})=>{
 const p=await setup(browser,true),f=p.f;await setContextSingleton(f,true);if(await f.locator('#workspace49Back').isVisible())await f.locator('#workspace49Back').click();await f.locator('#study39DirectPractice').click();
 const before=await read(f);await f.locator('#duo11').evaluate((_,id)=>window.__examTest.show(id),'cueillir|infinitif présent|0');await expect(f.locator('#schoolQuestion')).toContainText('il cueille');await assertExposure(f);
 await verifyAssisted(p,before);
});