const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const {renderHost,renderGame}=require('../tools/build-lab47.cjs');
const ns='conjugaison-defis-academie-03',prefix='academy-preview:'+ns+':play:',key=prefix+'academy-game04';
const oldKey='academy-preview:conjugaison-defis-academie-02:play:academy-game04';
let html,host,game;
test.beforeAll(()=>{html=renderPreview({namespace:ns});host=renderHost();game=renderGame()});
const program=(verbs=['tenir'],tenses=['infinitif passé'])=>({verbs,tenses,deadline:null,objective:'balanced'});
const fixture=program=>({schema:2,world:null,level:0,money:15,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program}});
async function boot(page,{scope=program(),gate=true}={}){
 const errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>new URL(r.request().url()).pathname==='/d47.html'?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):(network.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,oldKey,fixture,gate})=>{window.__ACADEMY_MENU44__=true;window.__ACADEMY_CORRECTION47__=gate;if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04','SENTINELLE STABLE');if(!localStorage.getItem(oldKey))localStorage.setItem(oldKey,'SOURCE ANCIENNE');if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(fixture))},{key,oldKey,fixture:fixture(scope),gate});
 await page.goto('/d47.html');await page.locator('#homeAcademy').click();
 return {errors,network};
}
const saved=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
async function practice(page){await page.locator('#study35Activities [data-study35=practice]').click();await expect(page.locator('#schoolAnswer')).toBeEnabled()}
async function answer(page,value){await page.locator('#schoolAnswer').fill(value);await page.locator('#schoolValidate').click()}
async function noRaw(page,values,proof){
 expect(await page.evaluate(({values,oldKey})=>{const storage=Object.keys(localStorage).map(k=>String(localStorage.getItem(k)));return values.every(v=>storage.every(s=>!s.includes(v)))&&localStorage.getItem('academy-game04')==='SENTINELLE STABLE'&&localStorage.getItem(oldKey)==='SOURCE ANCIENNE'},{values,oldKey})).toBe(true);
 expect(proof.errors).toEqual([]);expect(proof.network).toEqual([])
}
function expected(page){return page.locator('#schoolQuestion').evaluate(e=>{const c=AcademySchool.cards.find(c=>c.id===e.dataset.cardId);return {id:c.id,a:c.a}})}
async function quota(page){await page.evaluate(k=>{const old=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===k)throw new DOMException('Quota fictif','QuotaExceededError');return old.call(this,key,value)}},key)}
test('D47 erreur puis deuxième essai sans dévoilement : 6 points, 2 pièces, aucune inflation',async({page})=>{
 const proof=await boot(page);await practice(page);await expect(page.locator('#schoolQuestion')).toHaveAttribute('data-card-id','tenir|infinitif passé|0');
 await answer(page,'être tenu');await expect(page.locator('#schoolFeedback')).not.toContainText('avoir tenu');await expect(page.locator('#comparison47Panel')).toHaveCount(0);await expect(page.locator('#reward34Correction')).toHaveText('Comparer la correction');
 expect((await saved(page)).money).toBe(15);await answer(page,'avoir tenu');await expect(page.locator('#schoolFeedback')).toContainText('+6 points');const state=await saved(page);expect(state.money).toBe(17);expect(state.jan15State.events.at(-1).outcome).toBe('assisted');expect(state.history['tenir|infinitif passé|0'].independent).not.toBe(true);expect(state.study35State.cards['tenir|infinitif passé|0']).toBeUndefined();await noRaw(page,['être tenu','avoir tenu'],proof)
});
for(const size of [[1365,632],[390,844],[844,390],[768,1024]])test('D47/D48 aide ciblée et correction masquée '+size.join('×'),async({browser})=>{
 const context=await browser.newContext({viewport:{width:size[0],height:size[1]},hasTouch:size[0]<1000,isMobile:size[0]<1000,deviceScaleFactor:1});
 try{
  const page=await context.newPage(),proof=await boot(page);await practice(page);await answer(page,'être tenu');
  await page.locator('#reward34Hint').click();const hint=page.locator('#remediation48Panel');await expect(hint).toBeVisible();
  for(const label of ['Où ?','Pourquoi ?','Quelle règle ?','Comment retrouver seul ?','Exemple différent'])await expect(hint).toContainText(label);
  await expect(hint).not.toContainText('avoir tenu');await expect(page.locator('#comparison47Panel')).toHaveCount(0);
  const firstText=await hint.innerText();const a=await page.evaluate(()=>AcademyRemediation47.build(AcademySchool,AcademyJan15,AcademyStudyContent,AcademyDiagnostic37).hint('tenir|infinitif passé|0','être tenu',1).exposedCardIds);
  let state=await saved(page);expect(state.history['tenir|infinitif passé|0'].reward34.help).toBe('hint');for(const id of a){expect(state.study35State.cards[id]).toBeTruthy();expect(state.jan15State.seen).toContain(id)}
  expect(state.money).toBe(15);expect(state.jan15State.events).toHaveLength(1);
  await page.locator('#remediation48Again').click();await expect(hint).toContainText('Une autre méthode');await expect(hint).not.toContainText('avoir tenu');expect(await hint.innerText()).not.toBe(firstText);
  const b=await page.evaluate(()=>AcademyRemediation47.build(AcademySchool,AcademyJan15,AcademyStudyContent,AcademyDiagnostic37).hint('tenir|infinitif passé|0','être tenu',2).exposedCardIds);state=await saved(page);for(const id of [...a,...b]){expect(state.study35State.cards[id]).toBeTruthy();expect(state.jan15State.seen).toContain(id)}
  await page.locator('#remediation48Understood').click();await expect(hint).toHaveCount(0);expect((await saved(page)).jan15State.events).toHaveLength(1);
  await page.locator('#reward34Correction').click();const panel=page.locator('#comparison47Panel');await expect(panel).toBeVisible();await expect(panel).toContainText('être tenu');await expect(panel).toContainText('avoir tenu');await expect(panel).toContainText(/avoir/i);
  const metrics=await panel.evaluate(e=>{const r=e.getBoundingClientRect();return {width:r.width,scroll:e.scrollWidth,client:e.clientWidth,view:innerWidth}});expect(metrics.scroll).toBeLessThanOrEqual(metrics.client+2);expect(metrics.width).toBeLessThanOrEqual(metrics.view+1);
  state=await saved(page);expect(state.history['tenir|infinitif passé|0'].reward34.help).toBe('explanation');expect(state.study35State.cards['tenir|infinitif passé|0']).toBeTruthy();expect(state.money).toBe(15);
  await expect(page.locator('#correction47Mask')).toBeVisible();await page.locator('#correction47Mask').click();await expect(panel).toHaveCount(0);await expect(page.locator('#schoolAnswer')).toHaveValue('');await expect(page.locator('#schoolFeedback')).not.toContainText('avoir tenu');
  await answer(page,'avoir tenu');await expect(page.locator('#schoolFeedback')).toContainText('+2 points');state=await saved(page);expect(state.money).toBe(16);expect(state.jan15State.events.at(-1)).toMatchObject({outcome:'assisted',mode:'memorize'});expect(state.study35State.cards['tenir|infinitif passé|0'].memoryCorrect).toBe(1);expect(state.history['tenir|infinitif passé|0'].independent).not.toBe(true);
  await page.locator('#schoolClose').click();await expect(page.locator('#schoolAnswer')).toHaveValue('');await expect(page.locator('#schoolFeedback')).toBeEmpty();await noRaw(page,['être tenu','avoir tenu'],proof)
 }finally{await context.close()}
});
test('D47 accents et essais distincts, masque, puis application similaire accompagnée',async({page})=>{
 const proof=await boot(page,{scope:program(['recevoir'],['passé simple'])});await practice(page);const card=await expected(page);expect(card.id).toBe('recevoir|passé simple|0');expect(card.a).toBe('je reçus');
 await answer(page,'je recus');await page.locator('#reward34Correction').click();await expect(page.locator('#comparison47Panel .d47-pair[data-kind=accent]')).toHaveCount(1);await page.locator('#correction47Mask').click();
 await answer(page,'je reccus');await page.locator('#reward34Correction').click();await expect(page.locator('#comparison47Panel')).toContainText('je reccus');await page.locator('#correction47Other').click();await expect(page.locator('#comparison47Panel')).toContainText('je recus');await page.locator('#correction47Mask').click();
 await answer(page,card.a);await expect(page.locator('#schoolFeedback')).toContainText('+2 points');await expect(page.locator('#correction47Similar')).toBeVisible();await page.locator('#correction47Similar').click();const next=await expected(page);expect(next.id).not.toBe(card.id);expect((await saved(page)).history[next.id].reward34.help).toBe('hint');await answer(page,next.a);await expect(page.locator('#schoolFeedback')).toContainText('+3 points');const state=await saved(page);expect(state.jan15State.events.at(-1).outcome).toBe('assisted');expect(state.history[next.id].independent).not.toBe(true);expect(state.money).toBe(17);await expect(page.locator('#comparison47Panel')).toHaveCount(0);await noRaw(page,['je recus','je reccus'],proof)
});
test('D47 correction refusée si exposition non enregistrée; aucun raw/XSS',async({page})=>{
 const proof=await boot(page);await practice(page);const wrong='<img src=x onerror=alert(47)>';await answer(page,wrong);await quota(page);await page.locator('#reward34Correction').click();await expect(page.locator('#schoolFeedback')).toContainText('Correction non affichée');await expect(page.locator('#comparison47Panel')).toHaveCount(0);await expect(page.locator('#schoolFeedback')).not.toContainText('avoir tenu');await expect(page.locator('#schoolFeedback img')).toHaveCount(0);const state=await saved(page);expect(state.money).toBe(15);expect(state.history['tenir|infinitif passé|0'].reward34.help).toBe('none');expect(state.study35State.cards['tenir|infinitif passé|0']).toBeUndefined();await noRaw(page,[wrong],proof)
});
test('D48 indice et exemples refusés si exposition non enregistrée',async({page})=>{
 const proof=await boot(page);await practice(page);await answer(page,'être tenu');await quota(page);await page.locator('#reward34Hint').click();await expect(page.locator('#schoolFeedback')).toContainText('Explication non affichée');await expect(page.locator('#remediation48Panel')).toHaveCount(0);const state=await saved(page);expect(state.history['tenir|infinitif passé|0'].reward34.help).toBe('none');expect(Object.keys(state.study35State.cards)).toEqual([]);expect(state.money).toBe(15);await noRaw(page,['être tenu'],proof)
});
test('D47 blanc : aucun dévoilement automatique, observation avant correction, restitution immédiate aidée',async({page})=>{
 const proof=await boot(page);await page.locator('#study35Activities [data-study35=exam]').click();await page.locator('#study35UnseenExam').click();await expect(page.locator('#reward34Correction')).toBeHidden();await answer(page,'être tenu');
 await expect(page.locator('#schoolQuestion')).toContainText('Évaluation blanche terminée');await expect(page.locator('#schoolFeedback')).not.toContainText('avoir tenu');await expect(page.locator('#correction47Exam-0')).toBeVisible();
 let state=await saved(page);expect(state.jan15State.events.at(-1)).toMatchObject({outcome:'error',mode:'exam'});expect(state.study35State.cards['tenir|infinitif passé|0']).toBeUndefined();expect(state.money).toBe(15);
 await page.locator('#correction47Exam-0').click();await expect(page.locator('#comparison47ExamPanel')).toContainText('avoir tenu');await expect(page.locator('#comparison47ExamPanel')).toContainText('être tenu');state=await saved(page);expect(state.study35State.cards['tenir|infinitif passé|0']).toBeTruthy();expect(state.money).toBe(15);
 await practice(page);await expect(page.locator('#comparison47ExamPanel')).toHaveCount(0);await answer(page,'avoir tenu');state=await saved(page);expect(state.money).toBe(16);expect(state.jan15State.events.at(-1).outcome).toBe('assisted');expect(state.history['tenir|infinitif passé|0'].independent).not.toBe(true);await noRaw(page,['être tenu','avoir tenu'],proof)
});
test('D47 blanc : quota avant correction, forme attendue jamais exposée',async({page})=>{
 const proof=await boot(page);await page.locator('#study35Activities [data-study35=exam]').click();await page.locator('#study35UnseenExam').click();await answer(page,'être tenu');await quota(page);await page.locator('#correction47Exam-0').click();await expect(page.locator('#comparison47ExamPanel')).toContainText('Correction non affichée');await expect(page.locator('#comparison47ExamPanel')).not.toContainText('avoir tenu');expect((await saved(page)).study35State.cards['tenir|infinitif passé|0']).toBeUndefined();await noRaw(page,['être tenu'],proof)
});
test('D47 contexte : aucune réponse avant bilan partiel, seulement erreur tentée, correction explicite',async({page})=>{
 const proof=await boot(page,{scope:program(['tenir','voir'],['infinitif passé'])});await page.locator('#study35Activities [data-study35=exam]').click();await page.locator('#context42Start').click();
 const first=await page.evaluate(()=>{const b=AcademyTransfer36.build(AcademySchool,AcademyJan15),plan=b.plan({program:{verbs:['tenir','voir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'},seen:[]});return {id:plan.questions[0].cardId,answer:b.correction(plan.questions[0].variantId)}});
 const wrong='réponse fictive erronée 47';await page.locator('#context42Answer').fill(wrong);await page.locator('#context42Validate').click();await expect(page.locator('#context42Panel')).not.toContainText(wrong);await expect(page.locator('#comparison47ExamPanel')).toHaveCount(0);
 await page.locator('#context42Abort').click();await expect(page.locator('#comparison47ExamChoices button')).toHaveCount(1);await expect(page.locator('#context42Panel')).not.toContainText(first.answer);let state=await saved(page);expect(state.study35State.cards[first.id]).toBeUndefined();
 await page.locator('#correction47Exam-0').click();await expect(page.locator('#comparison47ExamPanel')).toContainText(first.answer);await expect(page.locator('#comparison47ExamPanel')).toContainText(wrong);state=await saved(page);expect(state.study35State.cards[first.id]).toBeTruthy();expect(state.money).toBe(15);
 await page.locator('#context42Back').click();await expect(page.locator('#comparison47ExamPanel')).toHaveCount(0);await noRaw(page,[wrong],proof)
});
test('D47 grimoire explicitement accompagné et exposition avant forme',async({page})=>{
 const proof=await boot(page);await practice(page);await expect(page.locator('#plumeLessonButton')).toContainText('réponse possible');await page.locator('#plumeLessonButton').click();await expect(page.locator('#plumeLesson')).toBeVisible();let state=await saved(page);expect(state.history['tenir|infinitif passé|0'].reward34.help).toBe('explanation');expect(state.study35State.cards['tenir|infinitif passé|0']).toBeTruthy();await page.locator('#correction47Mask').click();await expect(page.locator('#plumeLesson')).toBeEmpty();await answer(page,'avoir tenu');state=await saved(page);expect(state.money).toBe(16);expect(state.jan15State.events.at(-1).outcome).toBe('assisted');await noRaw(page,['avoir tenu'],proof)
});
test('D47 vrai Laboratoire opaque : raw comparé, masque, profil fictif changé sans raw ni source',async({context,page})=>{
 await context.route('**/*',r=>{const p=new URL(r.request().url()).pathname;return ['/lab47/','/lab47/jeu-test.html','/acteur47/'].includes(p)?r.fulfill({contentType:'text/html; charset=utf-8',body:p.endsWith('jeu-test.html')?game:p==='/acteur47/'?'<h1>Acteur fictif</h1>':host}):r.abort()});
 const actor=await context.newPage();await actor.goto('/acteur47/');await actor.evaluate(()=>localStorage.setItem('academy-game04','Aventure stable fictive'));
 await page.addInitScript(()=>{const old=MessagePort.prototype.postMessage;MessagePort.prototype.postMessage=function(data,...rest){if(data?.type==='lab44-restart')console.log('D47-RAW-SNAPSHOT:'+JSON.stringify(data).includes('RAWFICTIF47'));return old.call(this,data,...rest)}});
 const snapshots=[],errors=[];page.on('console',m=>{if(m.text().startsWith('D47-RAW-SNAPSHOT:'))snapshots.push(m.text())});page.on('pageerror',e=>errors.push(e.message));await page.goto('/lab47/');const s=page.frameLocator('#laboratoire');await expect(s.locator('#homeAcademy')).toBeVisible();await s.locator('#homeAcademy').click();await s.locator('#study35Activities [data-study35=practice]').click();const id=await s.locator('#schoolQuestion').getAttribute('data-card-id');const frame=page.frames().find(f=>f.url().endsWith('jeu-test.html'));const target=await frame.evaluate(id=>AcademySchool.cards.find(c=>c.id===id).a,id);
 await s.locator('#schoolAnswer').fill('RAWFICTIF47');await s.locator('#schoolValidate').click();await s.locator('#reward34Correction').click();await expect(s.locator('#comparison47Panel')).toContainText('RAWFICTIF47');await expect(s.locator('#comparison47Panel')).toContainText(target);await s.locator('#correction47Mask').click();await s.locator('#schoolAnswer').fill(target);await s.locator('#schoolValidate').click();await expect(s.locator('#schoolFeedback')).toContainText('+2 points');await s.locator('#schoolClose').click();await expect(s.locator('#schoolAnswer')).toHaveValue('');await expect(s.locator('#schoolFeedback')).toBeEmpty();
 expect(await frame.evaluate(()=>{try{window.localStorage.getItem('academy-game04');return false}catch(e){return self.origin==='null'&&e.name==='SecurityError'}})).toBe(true);
 await s.locator('#homeNewGame').click();await s.locator('#profileName').fill('Nouveau fictif D47');await s.locator('#profileCreate [type=submit]').click();await expect(s.locator('#homeProfile')).toContainText('Nouveau fictif D47');expect(snapshots).toEqual(['D47-RAW-SNAPSHOT:false']);expect(await actor.evaluate(()=>localStorage.getItem('academy-game04'))).toBe('Aventure stable fictive');expect(errors).toEqual([])
});

test('D47 comparaison réelle texte uniquement, aucun HTML exécutable ni raw durable',async({page})=>{
 const proof=await boot(page);await practice(page);const raw='<img src=x onerror=alert(47)>';await answer(page,raw);await page.locator('#reward34Correction').click();await expect(page.locator('#comparison47Panel')).toContainText(raw);await expect(page.locator('#comparison47Panel img')).toHaveCount(0);await page.locator('#correction47Mask').click();await expect(page.locator('#comparison47Panel')).toHaveCount(0);await page.locator('#schoolClose').click();await expect(page.locator('#schoolAnswer')).toHaveValue('');await noRaw(page,[raw],proof)
});
test('D47 graphie équivalente déjà acceptée : aucune fausse erreur ni marque de différence',async({page})=>{
 const proof=await boot(page,{scope:program(['tenir'],['passé composé'])});await practice(page);const c=await expected(page);expect(c.id).toBe('tenir|passé composé|0');const alternative=c.a.toUpperCase().replace(/'/g,'’');await answer(page,alternative);await expect(page.locator('#schoolFeedback')).toContainText('+10 points');await expect(page.locator('#comparison47Panel')).toHaveCount(0);const state=await saved(page);expect(state.money).toBe(18);expect(state.jan15State.events.at(-1).outcome).toBe('autonomous');await noRaw(page,[alternative],proof)
});
