const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-academie-03',key='academy-preview:'+ns+':play:academy-game04',sentinels=['academy-preview:conjugaison-defis-academie-02:play:academy-game04','academy-game04','academy-preview:conjugaison-defis-academie-01:play:academy-game04','academy-preview:conjugaison-defis-01:play:academy-game04','academy-preview:conjugaison-15-jan-01:play:academy-game04'];
let html;test.beforeAll(()=>{html=renderPreview({namespace:ns})});
const act=(page,mode)=>page.locator('#study35Activities [data-study35='+mode+']').click();
const read=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
async function open(page,{cards=[],owned=[],money=15,program=null,context42State=undefined}={}){
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));
 const history=Object.fromEntries(cards.map(id=>[id,{ok:true,tries:1,errors:0,independent:true,jan15Practice:true,jan15Autonomous:true}]));
 const save={schema:2,world:null,level:0,money,ore:{},art:{},forged:[],owned,weapon:null,climb:false,credited:[],rewards:[],history,context42State,jan15State:{events:cards.map(cardId=>({cardId,day:'2026-12-31',outcome:'autonomous',mode:'practice',rule:null})),seen:cards,...(program?{program}:{})}};
 await page.route('**/*',r=>r.request().url().endsWith('/d39.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.request().url().startsWith('http://127.0.0.1:8080/')?r.continue():(external.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,sentinels,save})=>{for(const k of sentinels)if(!localStorage.getItem(k))localStorage.setItem(k,'FAUX D39');if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save))},{key,sentinels,save});
 await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});await page.goto('/d39.html');await page.locator('#homePlay').click();await page.locator('#noki').click();
 return {errors,external};
}
const check=async(page,proof)=>{expect(proof.errors).toEqual([]);expect(proof.external).toEqual([]);expect(await page.evaluate(ks=>ks.every(k=>localStorage.getItem(k)==='FAUX D39'),sentinels)).toBe(true)};
const evidence=s=>({history:s.history,jan15State:s.jan15State,study35State:s.study35State,owned:s.owned,money:s.money,credited:s.credited});
async function start(page){await act(page,'exam');await page.locator('#context42Start').click();await expect(page.locator('#context42Answer')).toBeVisible();}
const answerFor=page=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('academy-preview:conjugaison-defis-academie-03:play:academy-game04')).context42State;return AcademyTransfer36.build(AcademySchool,AcademyJan15).correction(s.latest.items.at(-1).id)});
test('D42 contextual assessment reserves presentations, completes 24 balanced without old state mutations',async({page})=>{
 const proof=await open(page,{owned:['jump'],money:57,cards:['tenir|passé simple|0']});await start(page);
 const baseline=evidence(await read(page));const verbs=new Map();const tenses=new Map();for(let i=0;i<24;i++){
  const saved=await read(page),l=saved.context42State.latest,id=l.items.at(-1).id;
  expect(l.items.length).toBe(i+1);expect(saved.context42State.seen.includes(id)).toBe(true);
  expect(l.items.at(-1).ok).toBe(null);const [,v,t]=id.split('|');
  verbs.set(v,(verbs.get(v)||0)+1);tenses.set(t,(tenses.get(t)||0)+1);
  await expect(page.locator('#plumeLessonButton')).toBeHidden();await expect(page.locator('#study35Activities')).toBeHidden();
  const answer=await answerFor(page);await page.locator('#context42Answer').fill(i===0?'impossible':answer);
  await page.locator('#context42Validate').click();
 }
 expect([...verbs.values()].sort()).toEqual([6,6,6,6]);expect([...tenses.values()].sort()).toEqual(Array(12).fill(2));
 await expect(page.locator('#context42Panel')).toContainText('23 justes sur 24');await expect(page.locator('#context42Panel')).not.toContainText('___');
 const done=await read(page),miss=done.context42State.latest.items.find(x=>x.ok===false).id.split('|').slice(1,-1).join('|');const actual=evidence(done);expect(actual.jan15State.seen).toContain(miss);expect(actual.study35State.cards[miss].observedAt).not.toBeNull();expect(Object.keys(actual.study35State.cards)).toEqual([miss]);expect(actual.jan15State.events).toEqual(baseline.jan15State.events);expect({...actual,study35State:baseline.study35State,jan15State:baseline.jan15State}).toEqual(baseline);expect(done.context42State.totals.novel).toEqual({correct:23,incorrect:1});expect(JSON.stringify(done.context42State)).not.toContain('impossible');
 await page.locator('#context42Back').click();await expect(page.locator('#context42Start')).toBeVisible();await page.locator('#schoolClose').click();await page.locator('#gameMenu').click();await page.locator('#nalParentButton').click();await page.locator('#janParentDirect').click();await expect(page.locator('#context42Summary')).toContainText('23 justes sur 24');await check(page,proof);
});
test('D42 mobile reload reserves unseen variant, partial abandon, previously acquired powers preserved',async({page})=>{
 await page.setViewportSize({width:390,height:844});const proof=await open(page,{owned:['jump','dash'],money:57,program:{verbs:['tenir'],tenses:['passé simple'],deadline:'2027-01-15',objective:'balanced'}});await start(page);
 const first=await read(page);await page.locator('#context42Answer').fill(await answerFor(page));await page.locator('#context42Validate').click();const second=await read(page);
 expect(second.context42State.seen.length).toBe(2);expect(second.context42State.latest.items[0].ok).toBe(true);
 await page.reload();await page.locator('#homePlay').click();await page.locator('#noki').click();await act(page,'exam');await expect(page.locator('#context42Summary')).toContainText('interrompu, résultat partiel');await page.locator('#context42Start').click();const third=await read(page);
 expect(third.context42State.seen.length).toBe(3);expect(second.context42State.seen).not.toContain(third.context42State.latest.items[0].id);
 const box=await page.locator('#context42Answer').boundingBox();expect(box.width).toBeGreaterThanOrEqual(220);expect(box.width).toBeLessThanOrEqual(390);expect(box.height).toBeGreaterThanOrEqual(44);expect(box.height).toBeLessThanOrEqual(64);const submit=await page.locator('#context42Validate').boundingBox();expect(submit.width).toBeGreaterThanOrEqual(220);expect(submit.height).toBeGreaterThanOrEqual(44);expect(submit.height).toBeLessThanOrEqual(72);
 await page.locator('#context42Abort').click();await expect(page.locator('#context42Panel')).toContainText('0 justes sur 0 réponses');expect(evidence(await read(page))).toEqual(evidence(first));await check(page,proof);
});
test('D42 exhaustion: explicitly repeat existing contextual formulations; no false novel claim',async({page})=>{
 const ids=['a','b'].flatMap(v=>Array.from({length:6},(_,i)=>'d36v1|tenir|passé simple|'+i+'|'+v));
 const proof=await open(page,{program:{verbs:['tenir'],tenses:['passé simple'],deadline:'2027-01-15',objective:'balanced'},context42State:{version:1,seen:ids,totals:{novel:{correct:5,incorrect:2},repeat:{correct:0,incorrect:0}},latest:null}});
 await act(page,'exam');await expect(page.locator('#context42Start')).toHaveCount(0);await expect(page.locator('#context42Repeat')).toContainText('6 formulations déjà rencontrées');await page.locator('#context42Repeat').click();
 await expect(page.locator('#context42Panel')).toContainText('répétition');await page.locator('#context42Answer').fill(await answerFor(page));await page.locator('#context42Validate').click();
 const saved=await read(page);expect(saved.context42State.seen).toEqual(ids);expect(saved.context42State.totals).toEqual({novel:{correct:5,incorrect:2},repeat:{correct:1,incorrect:0}});await check(page,proof);
});
test('D42 unsupported programme stays honest; no fallback to priority verbs',async({page})=>{
 const proof=await open(page,{program:{verbs:['aller'],tenses:['passé composé'],deadline:'2027-01-15',objective:'balanced'}});await act(page,'exam');await expect(page.locator('#study35Content')).toContainText('Aucune formulation compatible');await expect(page.locator('#context42Start')).toHaveCount(0);await check(page,proof);
});
test('D42 failed reservation never exposes a prompt and leaves old saves intact',async({page})=>{
 const proof=await open(page);await act(page,'exam');const before=await read(page);
 await page.evaluate(k=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===k)throw new DOMException('fictif','QuotaExceededError');return original.call(this,key,value)}},key);
 await page.locator('#context42Start').click();await expect(page.locator('#study35Content')).toContainText('sauvegarde impossible');await expect(page.locator('#context42Answer')).toHaveCount(0);expect(await read(page)).toEqual(before);await check(page,proof);
});
test('D42 invalid contextual evidence fails closed without erasing fixture',async({page})=>{
 const bad={version:1,seen:['forged-invalid'],totals:{novel:{correct:0,incorrect:0},repeat:{correct:0,incorrect:0}},latest:null};
 const proof=await open(page,{context42State:bad});await act(page,'exam');await expect(page.locator('#study35Content')).toContainText('données ou sauvegarde non fiables');await expect(page.locator('#context42Start')).toHaveCount(0);expect((await read(page)).context42State).toEqual(bad);await check(page,proof);
});

test('D42 contextual correction is a recorded exposure, immediate practice cannot claim autonomy',async({page})=>{
 const proof=await open(page,{program:{verbs:['tenir'],tenses:['infinitif présent'],deadline:'2027-01-15',objective:'balanced'}});await start(page);
 await page.locator('#context42Answer').fill('erreur');await page.locator('#context42Validate').click();
 await expect(page.locator('#context42Panel')).toContainText('tenir');
 const after=await read(page),id='tenir|infinitif présent|0';expect(after.study35State.cards[id].observedAt).not.toBeNull();expect(after.jan15State.seen).toContain(id);expect(after.jan15State.events).toEqual([]);expect(after.money).toBe(15);
 await page.reload();await page.locator('#homePlay').click();await page.locator('#noki').click();await act(page,'practice');await page.locator('#schoolAnswer').fill('tenir');await page.locator('#schoolValidate').click();
 const final=await read(page);expect(final.jan15State.events.at(-1).outcome).toBe('assisted');expect(final.jan15State.events.at(-1).mode).toBe('memorize');expect(final.history[id].jan15Autonomous).not.toBe(true);expect(final.money).toBe(16);await check(page,proof);
});
test('D42 correction remains hidden if its exposure cannot be persisted',async({page})=>{
 const proof=await open(page,{program:{verbs:['tenir'],tenses:['infinitif présent'],deadline:'2027-01-15',objective:'balanced'}});await start(page);
 await page.evaluate(k=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===k&&JSON.parse(value).study35State?.cards?.['tenir|infinitif présent|0'])throw new DOMException('fictif','QuotaExceededError');return original.call(this,key,value)}},key);
 await page.locator('#context42Answer').fill('erreur');await page.locator('#context42Validate').click();await expect(page.locator('#context42Panel')).toContainText('Corrections non affichées');await expect(page.locator('#context42Panel')).not.toContainText('tenir');
 const saved=await read(page);expect(saved.context42State.latest.status).toBe('complete');expect(saved.context42State.latest.items[0].ok).toBe(false);expect(saved.study35State.cards).toEqual({});expect(saved.money).toBe(15);await check(page,proof);
});
