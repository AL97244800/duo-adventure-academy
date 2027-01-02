const {test,expect}=require('@playwright/test');
test.setTimeout(90000);
const save=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')));
const card=page=>page.evaluate(()=>{
 const q=document.querySelector('#schoolQuestion');
 return AcademySchool.cards.find(c=>{const [v,t,p]=c.prompt.split(' · ');return v===q.querySelector('.cueVerb strong')?.textContent&&t===q.querySelector('.cueTense strong')?.textContent&&p?.replace(/\s*\(.*\)$/,'')===q.querySelector('.cuePerson strong')?.textContent});
});
test('Académie : mission incarnée, aide explicite, Plume et coût inchangés',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install();await page.goto('/');await page.locator('#homePlay').click();await page.locator('#noki').click();
 await expect(page.locator('#schoolRem')).toBeVisible();await page.locator('#schoolPlume').click();
 await expect(page.locator('#plumeStory')).toContainText('falaise');await expect(page.locator('#plumeStory')).toContainText(/être et avoir au présent/i);
 await expect(page.locator('#schoolRem')).toBeHidden();
 await page.locator('#schoolBackGrimoire').click();await expect(page.locator('#schoolRem')).toBeVisible();await page.locator('#schoolPlume').click();
 const first=await card(page);expect(first).toBeTruthy();await page.locator('#plumeLessonButton').click();await expect(page.locator('#plumeLesson')).toBeVisible();
 await page.locator('#schoolAnswer').fill(first.a);await page.locator('#schoolValidate').click();
 await expect(page.locator('#schoolFeedback')).toContainText('Réussite avec aide');await expect(page.locator('#masteryPoints')).toContainText('0/16');
 expect((await save(page)).history[first.id].independent).not.toBe(true);
 await page.locator('#schoolValidate').click();await expect(page.locator('#plumeLesson')).toBeHidden();
 for(let i=0;i<13;i++){
  const q=await card(page);expect(q).toBeTruthy();
  await page.locator('#schoolAnswer').fill(q.a);await page.locator('#schoolValidate').click();
  if(await page.locator('#plumeGoMerchant').isVisible())break;
  await page.locator('#schoolValidate').click();
 }
 await expect(page.locator('#masteryStatus')).toContainText('Objectif d’entraînement atteint');await expect(page.locator('#plumeGoMerchant')).toBeVisible();
 const before=(await save(page)).money;expect(before).toBeGreaterThanOrEqual(20);
 // Enchaîne réellement sortie de l’école, achat et essai dans la même seconde
 // du jeu : les encouragements scolaires encore actifs ne doivent pas masquer
 // l’invitation volontaire. La pause de l’horloge évite de laisser expirer le message.
 await page.clock.pauseAt(new Date(Date.now()+1500));
 await page.locator('#plumeGoMerchant').click();await expect(page.locator('[data-buy="jump"]')).toBeEnabled();await page.locator('[data-buy="jump"]').click();
 await expect(page.locator('#plumeAcquiredNotice')).toContainText('en plein vol');await page.locator('#plumePractice').click();await page.clock.runFor(600);
 const tip=page.locator('#keyboardHint'),msg=page.locator('#message');
 await expect(tip).toHaveAttribute('data-step','plume');
 await expect(tip).toHaveAttribute('data-context-visible','true');
 await expect(tip).toContainText('Essaie deux sauts');

 await page.keyboard.down('w');await page.clock.runFor(90);await page.keyboard.up('w');await expect(tip).toContainText('Saute encore en vol');
 await expect(msg).not.toContainText('Double saut réussi');
 await page.clock.runFor(1300);await expect(tip).toContainText('Essaie deux sauts');await expect(msg).not.toContainText('Double saut réussi');
 await page.keyboard.down('w');await page.clock.runFor(90);await page.keyboard.up('w');await page.clock.runFor(150);
 await expect(tip).toContainText('Saute encore en vol');
 await page.keyboard.down('w');await page.clock.runFor(120);await page.keyboard.up('w');await expect(msg).toContainText('Double saut réussi');
 await expect(tip).not.toHaveAttribute('data-step','plume');
 await expect(msg).toHaveAttribute('data-context-visible','true');
 await expect(tip).toHaveAttribute('data-context-visible','false');
 await page.clock.runFor(1200);await page.clock.fastForward(6700);await page.clock.runFor(100);
 await page.keyboard.down('w');await page.clock.runFor(100);await page.keyboard.up('w');await page.clock.runFor(100);await page.keyboard.down('w');await page.clock.runFor(100);await page.keyboard.up('w');
 await expect(tip).not.toHaveAttribute('data-step','plume');
 expect(await msg.textContent()==='✦ Double saut réussi ! La Plume te permettra de franchir la falaise.'&&await msg.getAttribute('data-context-visible')==='true').toBe(false);

 await expect.poll(async()=>{const s=await save(page);return [s.money,s.owned.includes('jump')]}).toEqual([before-20,true]);await page.reload();await page.clock.runFor(300);await expect(tip).not.toHaveAttribute('data-step','plume');
 expect((await save(page)).owned).toContain('jump');expect(errors).toEqual([]);
});
test('Essai volontaire Plume : changement de périphérique et abandon sans bloquer',async({browser})=>{
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 try {
  const page=await context.newPage();await page.clock.install();await page.goto('/?autoplay=1');
  // Un ancien entraînement fictif déjà terminé; achat réel via Merlin.
  const trained=await page.evaluate(()=>{
   window.dispatchEvent(new Event('pagehide'));
   const state=JSON.parse(localStorage.getItem('academy-game04'));
   state.history=Object.fromEntries(AcademySchool.cards.filter(c=>['être','avoir'].includes(c.verb)&&c.id.includes('|indicatif présent|')).map(c=>[c.id,{ok:true,tries:1,independent:true}]));state.money=40;return state;
  });
  await page.evaluate(state=>sessionStorage.setItem('test-plume-training',JSON.stringify(state)),trained);
  await page.addInitScript(()=>{const s=sessionStorage.getItem('test-plume-training');if(s){sessionStorage.removeItem('test-plume-training');localStorage.setItem('academy-game04',s)}});
  await page.reload();await page.keyboard.press('b');await expect(page.locator('[data-buy="jump"]')).toBeEnabled();await page.locator('[data-buy="jump"]').tap();
  await page.clock.pauseAt(new Date(Date.now()+1500));await page.locator('#plumePractice').tap();await page.clock.runFor(600);
  const tip=page.locator('#keyboardHint');await expect(tip).toHaveAttribute('data-step','plume');
  await expect(tip).toHaveAttribute('data-device','touch');
  await expect(tip).toContainText('B · Saut');
  await page.keyboard.press('Tab');await page.clock.runFor(100);await expect(tip).toHaveAttribute('data-device','keyboard');
  await expect(tip).toHaveAttribute('data-step','plume');await expect(tip).toContainText('Z (W)');
  await page.locator('#gameMenu').tap();await page.clock.runFor(100);const toggle=page.locator('#homeTutorial');await expect(toggle).toHaveText('Ignorer l’essai de la Plume');
  await toggle.tap();await page.locator('#homePlay').tap();await page.clock.runFor(100);await expect(tip).not.toHaveAttribute('data-step','plume');
  await page.clock.runFor(500);await page.keyboard.down('w');await page.clock.runFor(100);await page.keyboard.up('w');await page.clock.runFor(100);await page.keyboard.down('w');await page.clock.runFor(100);await page.keyboard.up('w');
  await expect(page.locator('#message')).not.toContainText('Double saut réussi');
  expect((await save(page)).owned).toContain('jump');
  // Réessai explicite depuis le grimoire ; délai de 20s, aucun affichage après.
  await page.keyboard.press('i');await page.locator('[data-grimoire-tab="powers"]').tap();
  await page.locator('#grimoirePlume').getByRole('button',{name:'Reprendre le jeu et essayer'}).tap();await page.clock.runFor(100);
  await expect(tip).toHaveAttribute('data-step','plume');
  await page.clock.fastForward(21000);await page.clock.runFor(100);
  await expect(tip).not.toHaveAttribute('data-step','plume');
 }finally{await context.close()}
});
