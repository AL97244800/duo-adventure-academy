const {test,expect}=require('@playwright/test');
test('guide ChatGPT fictif, import mixte revu, explications sur les réponses autonomes',async({browser,baseURL})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 try {
 const p=await ctx.newPage(),errors=[],outside=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(baseURL))outside.push(r.url())});
 await p.goto(baseURL);await p.locator('#nalParentButton').tap();await p.locator('#nalParentAdvanced').tap();
 await expect(p.locator('#nalManualGuideContent')).toBeHidden();
 await p.locator('#nalManualGuide').tap();await expect(p.locator('#nalManualGuide')).toHaveAttribute('aria-expanded','true');
 const prompt=p.locator('#nalManualPrompt');await expect(prompt).toBeVisible();await expect(prompt).not.toBeEditable();
 const value=await prompt.inputValue();expect(value).toContain('strictement fictif');expect(value).toContain('aucun texte source');
 await p.locator('#nalManualSelect').tap();
 await expect(prompt).toBeFocused();
 expect(await prompt.evaluate(e=>[e.selectionStart,e.selectionEnd])).toEqual([0,value.length]);
 await expect(p.locator('#nalImport')).toHaveValue('');
 await expect(p.locator('#nalApproved')).toContainText('Aucune synthèse approuvée');
 // Vérifier le contrat embarqué : même synthèse dans le guide et dans le parcours local.
 const fixture=JSON.parse(value.slice(value.indexOf('{')));
 expect(await p.evaluate(v=>AcademyParentProposal.validate(JSON.stringify(v)).ok,fixture)).toBe(true);
 await p.locator('#nalExampleMixed').tap();expect(JSON.parse(await p.locator('#nalImport').inputValue())).toEqual(fixture);
 await p.locator('#nalManualGuide').tap();await expect(p.locator('#nalManualGuideContent')).toBeHidden();
 await p.locator('#nalReviewButton').tap();await expect(p.locator('#nalImport')).toHaveValue('');
 const numbers=p.locator('#nalReview input[type=number]');await expect(numbers).toHaveCount(4);await numbers.nth(2).fill('1');
 await p.locator('#nalApprove').tap();await expect(p.locator('#nalDemoStatus')).toContainText('Confirmation parentale explicite');
 await p.locator('#nalConfirm').check();await p.locator('#nalApprove').tap();
 await expect(p.locator('#nalApproved')).toContainText('Mission a / à proposée à Noki (facultative) : 1');
 await expect(p.locator('#nalApproved')).toContainText('Mission et / est proposée à Noki (facultative) : 2');
 await p.locator('#nalDemoClose').tap();await p.locator('#homePlay').tap();await p.locator('#noki').tap();await p.locator('#nalMissionButton').tap();
 const played=[];
 for(let i=0;i<3;i++){
  const q=await p.locator('#nalQuestion').innerText();expect(played).not.toContain(q);played.push(q);
  const c=q.includes('cartographe')?'A':q.includes('renard')?'Accent':q.includes('lanterne')?'Est':q.includes('gardienne')?'Et':null;
  expect(c).not.toBeNull();await expect(p.locator('#nalMissionFeedback')).toHaveText('Choisis le mot adapté.');
  await p.locator('#nalChoice'+c).tap();const feedback=p.locator('#nalMissionFeedback');await expect(feedback).toContainText('Bien joué');
  await expect(feedback).toContainText(({A:'avait dessiné',Accent:'infinitif',Est:'était allumée',Et:'relie ici deux objets'})[c]);
  await p.locator('#nalNext').tap();
 }
 expect(played.filter(q=>q.includes('et / est'))).toHaveLength(2);expect(played.filter(q=>q.includes('a / à'))).toHaveLength(1);
 expect(await p.evaluate(qs=>[...AcademySchool.cards,...AcademyRemediation.cards].some(c=>qs.includes(c.prompt)),played)).toBe(false);
 await expect(p.locator('#nalMissionResult')).toContainText('Mission terminée');
 await p.locator('#nalDemoClose').tap();await expect(p.locator('#nalMissionButton')).toBeHidden();await p.locator('#schoolClose').tap();await p.locator('#gameMenu').tap();await p.locator('#nalParentButton').tap();await p.locator('#nalParentAdvanced').tap();
 await expect(p.locator('#nalEvidence')).toContainText('a / à · Exercices joués : 1 réussite(s) autonome(s), 0 aidée(s)');
 await expect(p.locator('#nalEvidence')).toContainText('et / est · Exercices joués : 2 réussite(s) autonome(s), 0 aidée(s)');
 await expect(p.locator('#nalEvidence')).toContainText('Pas de maîtrise démontrée');
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')));expect(saved.money).toBe(10);expect(saved.owned).toEqual([]);expect(JSON.stringify(saved)).not.toContain('demo-');expect(await p.evaluate(()=>Object.keys(localStorage).some(k=>/nal|parent-journal/i.test(k)))).toBe(false);
 await p.reload();await p.locator('#nalParentButton').tap();await p.locator('#nalParentAdvanced').tap();await expect(p.locator('#nalApproved')).toContainText('Aucune synthèse approuvée');expect(errors).toEqual([]);expect(outside).toEqual([]);
 }finally{await ctx.close()}
});
