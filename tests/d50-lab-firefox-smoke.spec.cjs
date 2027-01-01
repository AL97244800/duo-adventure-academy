const {test,expect,firefox}=require('@playwright/test');
const {renderHost,renderGame}=require('../tools/build-lab49.cjs');
test('D50 Firefox réel : Laboratoire opaque, poste D49 et correction D47/D48',async()=>{
 test.setTimeout(90000);const browser=await firefox.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:1365,height:632},deviceScaleFactor:1});
  const host=renderHost(),game=renderGame(),page=await context.newPage(),errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));
  await context.route('**/*',r=>{const p=new URL(r.request().url()).pathname;return ['/lab50/','/lab50/jeu-test.html','/acteur50/'].includes(p)?r.fulfill({contentType:'text/html; charset=utf-8',body:p.endsWith('jeu-test.html')?game:p==='/acteur50/'?'<h1>Acteur fictif</h1>':host}):(network.push(r.request().url()),r.abort())});
  const actor=await context.newPage();await actor.goto('/acteur50/');await actor.evaluate(()=>localStorage.setItem('academy-game04','SENTINELLE FIREFOX FICTIF'));
  await page.goto('/lab50/');const s=page.frameLocator('#laboratoire');await expect(s.locator('#homeAcademy')).toBeVisible();await s.locator('#homeAcademy').click();await expect(s.locator('#schoolPanel')).toHaveAttribute('data-workspace49-view','overview');await s.locator('#study39DirectPractice').click();await expect(s.locator('#schoolPanel')).toHaveAttribute('data-workspace49-view','question');
  for(const id of ['schoolQuestion','schoolAnswer','schoolValidate','reward34Hint','reward34Correction']){
   const rect=await s.locator('#'+id).evaluate(e=>{const r=e.getBoundingClientRect();return {w:r.width,h:r.height,visible:r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}});
   expect(rect.visible,id).toBe(true);expect(rect.hit,id).toBe(true)
  }
  const f=page.frames().find(x=>x.url().endsWith('jeu-test.html')),id=await s.locator('#schoolQuestion').getAttribute('data-card-id'),target=await f.evaluate(id=>AcademySchool.cards.find(c=>c.id===id).a,id);
  await s.locator('#schoolAnswer').fill('ERREURFICTIVE50');await s.locator('#schoolValidate').click();await s.locator('#reward34Hint').click();await expect(s.locator('#remediation48Panel')).toBeVisible();await expect(s.locator('#remediation48Panel')).not.toContainText(target);await s.locator('#remediation48Again').click();await expect(s.locator('#remediation48Panel')).toContainText('Une autre méthode');
  await s.locator('#reward34Correction').click();await expect(s.locator('#comparison47Panel')).toContainText('ERREURFICTIVE50');await expect(s.locator('#comparison47Panel')).toContainText(target);await s.locator('#correction47Mask').click();await expect(s.locator('#schoolAnswer')).toHaveValue('');await s.locator('#schoolAnswer').fill(target);await s.locator('#schoolValidate').click();await expect(s.locator('#schoolFeedback')).toContainText('+2 points');
  await s.locator('#workspace49Back').click();await expect(s.locator('#schoolPanel')).toHaveAttribute('data-workspace49-view','overview');await expect(s.locator('#schoolAnswer')).toHaveValue('');await expect(s.locator('#comparison47Panel')).toHaveCount(0);await s.locator('#schoolClose').click();await expect(s.locator('#homeAcademy')).toBeVisible();await s.locator('#homePlay').click();await expect(s.locator('#academyHome')).toBeHidden();await s.locator('#gameMenu').click();await expect(s.locator('#academyHome')).toBeVisible();
  expect(await f.evaluate(()=>{try{window.localStorage.getItem('academy-game04');return false}catch(e){return self.origin==='null'&&e.name==='SecurityError'}})).toBe(true);expect(await actor.evaluate(()=>localStorage.getItem('academy-game04'))).toBe('SENTINELLE FIREFOX FICTIF');expect(errors).toEqual([]);expect(network).toEqual([])
 }finally{await browser.close()}
});
