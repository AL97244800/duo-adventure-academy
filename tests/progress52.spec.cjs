const {test,expect}=require('@playwright/test');
const {renderHost,renderGame}=require('../tools/build-lab51.cjs');
const host=renderHost(),base=renderGame();
async function open(page,enabled){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const game=base.replace('window.__ACADEMY_VIEWPORT51__=true;','window.__ACADEMY_VIEWPORT51__=true;\nwindow.__ACADEMY_MICROCYCLE52__='+enabled+';');
 await page.route('**/*',r=>r.request().url().endsWith('/d52/')?r.fulfill({contentType:'text/html; charset=utf-8',body:host}):r.request().url().endsWith('/d52/jeu-test.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:game}):r.abort());
 await page.goto('/d52/');const frame=page.frameLocator('#laboratoire');await frame.locator('#homePlay').click();return {frame,errors};
}
async function answer(frame,wrong=false){
 const q=frame.locator('#schoolQuestion');const id=await q.getAttribute('data-card-id');expect(id).toBeTruthy();
 const value=wrong?'zzzzzz':await q.evaluate(q=>AcademySchool.cards.find(x=>x.id===q.dataset.cardId).a);
 await frame.locator('#schoolAnswer').fill(value);await frame.locator('#schoolValidate').click();return id;
}
test('real adventure Noki direct route reduces two actions to one, keeps overview and return',async({browser})=>{
 for(const enabled of [false,true]){
 const ctx=await browser.newContext({viewport:{width:1365,height:632}}),page=await ctx.newPage(),{frame,errors}=await open(page,enabled);
 await frame.locator('#noki').click();
 if(!enabled){await expect(frame.locator('#study39DirectPractice')).toBeVisible();await expect(frame.locator('#schoolAnswer')).not.toBeVisible();await frame.locator('#study39DirectPractice').click()}
 await expect(frame.locator('#schoolAnswer')).toBeVisible();await expect(frame.locator('#schoolValidate')).toBeVisible();
 if(enabled){await answer(frame,true);await answer(frame);await expect(frame.locator('#progress52Question')).toContainText('1 erreur surmontée');await expect(frame.locator('#progress52Question')).toContainText('1 réussite avec aide');await expect(frame.locator('#progress52Question')).toContainText('0 réussite');
 await frame.locator('#workspace49Back').click();await expect(frame.locator('#study39DirectPractice')).toBeVisible();await expect(frame.locator('#progress52Overview')).toContainText('1 erreur surmontée')}
 await frame.locator('#schoolClose').click();await expect(frame.locator('#schoolPanel')).not.toBeVisible();await expect(frame.locator('#noki')).toBeVisible();
 expect(errors).toEqual([]);await ctx.close();
 }
});
test('existing Plume gate satisfied by distinct autonomous forms, no exhaustive program, direct merchant and retained power',async({page})=>{
 await page.setViewportSize({width:1365,height:632});const {frame,errors}=await open(page,true);
 await frame.locator('#noki').click();
 const ids=new Set();
 for(let i=0;i<16;i++){
  ids.add(await answer(frame));
  if(await frame.locator('#progress52MerchantQuestion').isVisible())break;
  await frame.locator('#schoolValidate').click();
 }
 expect(ids.size).toBeGreaterThanOrEqual(8);expect(ids.size).toBeLessThan(196);
 expect(new Set([...ids].map(id=>id.split('|')[0])).size).toBe(4);
 expect(new Set([...ids].map(id=>id.split('|')[1])).size).toBeGreaterThanOrEqual(3);
 await expect(frame.locator('#progress52Question')).toContainText('Défi Plume réussi');await frame.locator('#progress52MerchantQuestion').click();
 await expect(frame.locator('#schoolPanel')).not.toBeVisible();await expect(frame.locator('#merchantTitle')).toContainText('Merlin');
 await expect(frame.locator('[data-buy="jump"]')).toBeEnabled();await frame.locator('[data-buy="jump"]').click();await expect(frame.locator('[data-buy="jump"]')).toHaveText('✓');
 await frame.locator('#jan15Merchant').click();await frame.locator('#study39DirectPractice').click();await expect(frame.locator('#progress52Question')).toContainText('Plume acquise');
 await answer(frame,true);await frame.locator('#schoolClose').click();await expect(frame.locator('[data-buy="jump"]')).toHaveText('✓');
 expect(errors).toEqual([]);
});
test('small simulated mobile Noki direct written input, actions 44, no exam progress overlay',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),page=await ctx.newPage(),{frame,errors}=await open(page,true);
 await frame.locator('#noki').click();await expect(frame.locator('#schoolAnswer')).toBeVisible();
 expect((await frame.locator('#schoolValidate').boundingBox()).height).toBeGreaterThanOrEqual(44);
 await answer(frame);await expect(frame.locator('#progress52Question')).toContainText('1 réussite sans aide');
 await frame.locator('#workspace49Back').click();await frame.locator('[data-study35="exam"]').click();
 await frame.locator('#study35UnseenExam').click();await expect(frame.locator('#progress52Question')).not.toBeVisible();
 expect(errors).toEqual([]);await ctx.close();
});