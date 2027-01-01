const {test,expect}=require('@playwright/test');
const {renderHost,renderGame}=require('../tools/build-lab49.cjs');
let host,game;test.beforeAll(()=>{host=renderHost();game=renderGame()});
async function open(context,page){
 const errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',r=>{const p=new URL(r.request().url()).pathname;return ['/lab49/','/lab49/jeu-test.html','/acteur49/'].includes(p)?r.fulfill({contentType:'text/html; charset=utf-8',body:p.endsWith('jeu-test.html')?game:p==='/acteur49/'?'<h1>Acteur fictif</h1>':host}):(network.push(r.request().url()),r.abort())});
 const actor=await context.newPage();await actor.goto('/acteur49/');await actor.evaluate(()=>localStorage.setItem('academy-game04','SENTINELLE AVENTURIER FICTIF'));
 await page.goto('/lab49/');const s=page.frameLocator('#laboratoire');await expect(s.locator('#homeAcademy')).toBeVisible();await s.locator('#homeAcademy').click();await expect(s.locator('#schoolPanel')).toHaveAttribute('data-workspace49-view','overview');await expect(s.locator('#workspace49Work')).toBeHidden();await expect(s.locator('#study35Activities nav button:visible')).toHaveCount(6);
 return {s,actor,errors,network}
}
async function setProgram(s){
 await s.locator('#study35Activities [data-study35=program]').click();await expect(s.locator('#workspace49Secondary')).toBeVisible();
 for(const id of ['janProgramVerbs','janProgramTenses']){const group=s.locator('#'+id).locator('xpath=ancestor::details[1]');if(!await group.evaluate(e=>e.open))await group.locator(':scope > summary').click();}
 for(const input of await s.locator('#janProgramVerbs input').all()){const wanted=await input.getAttribute('value')==='tenir';if((await input.isChecked())!==wanted)wanted?await input.check():await input.uncheck()}
 for(const input of await s.locator('#janProgramTenses input').all()){const wanted=await input.getAttribute('value')==='infinitif passé';if((await input.isChecked())!==wanted)wanted?await input.check():await input.uncheck()}
 await s.locator('#janProgramSave').click();await expect(s.locator('#schoolPanel')).toHaveAttribute('data-workspace49-view','overview');
}
async function measure(s,id){return s.locator('#'+id).evaluate(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,visible:r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),vw:innerWidth,vh:innerHeight}})}
for(const [width,height,touch] of [[1365,632,false],[1024,768,true],[390,844,true],[320,568,true],[844,390,true],[568,320,true]])test('D49 Laboratoire réel : poste + D47/D48 correction '+width+'×'+height,async({browser})=>{
 test.setTimeout(120000);const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
 try{
  const page=await context.newPage(),{s,actor,errors,network}=await open(context,page);
  if(width===1365)await setProgram(s);
  await s.locator('#study39DirectPractice').click();await expect(s.locator('#schoolPanel')).toHaveAttribute('data-workspace49-view','question');await expect(s.locator('#workspace49Overview')).toBeHidden();await expect(s.locator('#workspace49Secondary')).toBeHidden();
  const questionId=await s.locator('#schoolQuestion').getAttribute('data-card-id'),f=page.frames().find(x=>x.url().endsWith('jeu-test.html'));
  const target=await f.evaluate(id=>AcademySchool.cards.find(c=>c.id===id).a,questionId);
  if(width===1365)expect(target).toBe('avoir tenu');
  const initial=Object.fromEntries(await Promise.all(['schoolQuestion','schoolAnswer','schoolValidate','reward34Hint','reward34Correction','workspace49Left','workspace49Right'].map(async id=>[id,await measure(s,id)])));
  console.log('D49-LAB '+width+'x'+height+' '+JSON.stringify(initial));
  for(const id of ['schoolQuestion','schoolAnswer','schoolValidate','reward34Hint','reward34Correction']){expect(initial[id].visible,id).toBe(true);expect(initial[id].hit,id).toBe(true);}
  for(const id of ['schoolAnswer','schoolValidate','reward34Hint','reward34Correction'])expect(initial[id].h,id).toBeGreaterThanOrEqual(44);
  if(initial.schoolQuestion.vw>=900&&initial.schoolQuestion.vh>=520){
   expect(initial.workspace49Right.x).toBeGreaterThan(initial.workspace49Left.x+initial.workspace49Left.w);expect(Math.abs(initial.workspace49Right.y-initial.workspace49Left.y)).toBeLessThan(3);
   for(const id of ['reward34Hint','reward34Correction'])expect(initial[id].visible,id).toBe(true)
  }else if(initial.schoolQuestion.vh>initial.schoolQuestion.vw)expect(initial.workspace49Right.y).toBeGreaterThan(initial.workspace49Left.y+initial.workspace49Left.h-1);
  const wrong=width===1365?'être tenu':'FICTIF49ERREUR';await s.locator('#schoolAnswer').fill(wrong);await s.locator('#schoolValidate').click();await s.locator('#reward34Hint').click();
  await expect(s.locator('#remediation48Panel')).toBeVisible();await expect(s.locator('#remediation48Panel')).not.toContainText(target);await s.locator('#remediation48Again').click();
  await expect(s.locator('#remediation48Panel')).toContainText('Une autre méthode');await expect(s.locator('#remediation48Panel')).not.toContainText(target);
  await s.locator('#reward34Correction').click();await expect(s.locator('#comparison47Panel')).toBeVisible();await expect(s.locator('#comparison47Panel')).toContainText(wrong);await expect(s.locator('#comparison47Panel')).toContainText(target);
  if(initial.schoolQuestion.vw>=900&&initial.schoolQuestion.vh>=520){for(const id of ['schoolQuestion','schoolAnswer','schoolValidate'])expect((await measure(s,id)).visible,id+' after correction').toBe(true)}
  await s.locator('#correction47Mask').click();await expect(s.locator('#comparison47Panel')).toHaveCount(0);await expect(s.locator('#schoolAnswer')).toHaveValue('');await s.locator('#schoolAnswer').fill(target);await s.locator('#schoolValidate').click();await expect(s.locator('#schoolFeedback')).toContainText('+2 points');
  await s.locator('#workspace49Back').click();await expect(s.locator('#schoolPanel')).toHaveAttribute('data-workspace49-view','overview');await expect(s.locator('#schoolAnswer')).toHaveValue('');await expect(s.locator('#comparison47Panel')).toHaveCount(0);
  if(width===1365){
   await s.locator('#study35Activities [data-study35=exam]').click();await expect(s.locator('#study35Content')).toContainText('S’évaluer sans aide');await s.locator('#workspace49Back').click();
   await expect(s.locator('#study35Activities nav button:visible')).toHaveCount(6);
  }
  await s.locator('#schoolClose').click();await expect(s.locator('#homeAcademy')).toBeVisible();expect(await f.evaluate(()=>{try{window.localStorage.getItem('academy-game04');return false}catch(e){return self.origin==='null'&&e.name==='SecurityError'}})).toBe(true);
  expect(await actor.evaluate(()=>localStorage.getItem('academy-game04'))).toBe('SENTINELLE AVENTURIER FICTIF');expect(errors).toEqual([]);expect(network).toEqual([])
 }finally{await context.close()}
});
