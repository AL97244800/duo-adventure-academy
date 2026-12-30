const {test,expect}=require('@playwright/test');
async function profile(page){
 await page.goto('/');await page.locator('#homeProfiles').click();await page.locator('#profileName').fill('Essai fictif');await page.locator('#profileCreate button').click();
 await expect(page.locator('#nalParentButton')).toBeVisible();return await page.evaluate(()=>localStorage.getItem('academy-active-v1'));
}
async function activate(page){await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();page.once('dialog',d=>d.accept());await page.locator('#nalPersist').click();await expect(page.locator('#nalApproved')).toContainText('Scénario fictif mémorisé');await expect(page.locator('#nalImport')).toHaveCount(0);}
async function openMission(page){await page.locator('#nalDemoClose').click();await page.locator('#homePlay').click();await page.locator('#noki').click();await page.locator('#nalMissionButton').click();}
async function answer(page){const q=await page.locator('#nalQuestion').innerText();await page.locator(q.includes('renard')?'#nalChoiceAccent':'#nalChoiceA').click();await expect(page.locator('#nalMissionFeedback')).toContainText('Bien joué');await page.locator('#nalNext').click();return q;}
async function parent(page){await page.locator('#nalDemoClose').click();await page.locator('#schoolClose').click();await page.locator('#gameMenu').click();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();}
test('scénario fixe fictif opt-in, rappel inédit à échéance simulée, effacement et export privé',async({page})=>{
 await page.clock.setFixedTime(new Date(2026,11,27,12));const id=await profile(page),key='academy-nal-fiction-v1:'+id;
 expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();await activate(page);await openMission(page);
 const a=await answer(page),b=await answer(page);expect(a).not.toEqual(b);await expect(page.locator('#nalMissionResult')).toContainText('Mission terminée');await parent(page);
 await expect(page.locator('#nalEvidence')).toContainText('Rappels à échéance observés en démonstration : 0');
 await page.reload();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await expect(page.locator('#nalEvidence')).toContainText('2 réussite(s) autonome(s)');await expect(page.locator('#nalApproved')).toContainText('aucun message restant');await page.locator('#nalDemoClose').click();
 await page.clock.setFixedTime(new Date(2026,11,28,12));await page.reload();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await openMission(page);await expect(page.locator('#nalDemoPanel')).toContainText('Rappel fictif à échéance');const c=await answer(page);expect([a,b]).not.toContain(c);await parent(page);
 await expect(page.locator('#nalEvidence')).toContainText('Rappels à échéance observés en démonstration : 1');await expect(page.locator('#nalEvidence')).toContainText('Pas de maîtrise démontrée');
 const stored=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);expect(stored.events).toHaveLength(3);expect(stored.events[2].day).toBe('2026-12-28');expect(stored.events[2].firstAttempt).toBe(true);
 await page.locator('#nalDemoClose').click();await page.locator('#homeProfiles').click();const downloaded=page.waitForEvent('download');await page.locator('#profileExport').click();const file=await downloaded;const stream=await file.createReadStream();let raw='';for await(const data of stream)raw+=data;expect(raw).not.toContain('noki.fiction');expect(raw).not.toContain('demo-3');await page.locator('#profileClose').click();
 await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();page.once('dialog',d=>d.accept());await page.locator('#nalErase').click();expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();await expect(page.locator('#nalImport')).toBeVisible();
});
test('journal corrompu non réécrit, suppression du profil purge le scénario',async({page})=>{
 const id=await profile(page),key='academy-nal-fiction-v1:'+id;await activate(page);await page.locator('#nalDemoClose').click();await page.evaluate(k=>localStorage.setItem(k,'CORROMPU'),key);await page.reload();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await expect(page.locator('#nalStorageWarning')).toContainText('illisible');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe('CORROMPU');
 await page.locator('#nalDemoClose').click();await page.locator('#homeProfiles').click();await page.locator('#profileList button').filter({hasText:'Mon aventure'}).click();await expect(page.locator('#homeProfiles')).toBeVisible();await page.locator('#homeProfiles').click();await expect(page.locator('#profileList')).toContainText('Essai fictif');page.once('dialog',d=>d.accept());await page.locator('#profileList button').filter({hasText:'Supprimer'}).click();expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
});
test('conflit de journal : refuse de recouvrir la valeur concurrente',async({page})=>{
 const id=await profile(page),key='academy-nal-fiction-v1:'+id;await activate(page);await page.evaluate(k=>localStorage.setItem(k,'AUTRE'),key);await openMission(page);await expect(page.locator('#nalMissionResult')).toContainText('Écriture fictive refusée');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe('AUTRE');await page.locator('#nalDemoClose').click();await page.locator('#schoolClose').click();await expect(page.locator('#nalDemoPanel')).toBeHidden();
});
test('refus de consentement et quota : aucun journal créé, retour jeu normal',async({page})=>{
 const id=await profile(page),key='academy-nal-fiction-v1:'+id;
 await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();page.once('dialog',d=>d.dismiss());await page.locator('#nalPersist').click();expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
 await page.evaluate(()=>{const old=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith('academy-nal-fiction-v1:'))throw new DOMException('quota fictif','QuotaExceededError');return old.call(this,k,v)}});
 page.once('dialog',d=>d.accept());await page.locator('#nalPersist').click();await expect(page.locator('#nalStorageWarning')).toContainText('Écriture fictive refusée');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
 await page.locator('#nalDemoClose').click();await page.locator('#homePlay').click();await page.locator('#noki').click();await expect(page.locator('#nalMissionButton')).toBeHidden();await page.locator('#schoolClose').click();
});
test('réservation avant affichage bloque répétition après reload et journal indépendant profil',async({page})=>{
 await page.clock.setFixedTime(new Date(2026,11,27,12));const id=await profile(page),key='academy-nal-fiction-v1:'+id;
 await activate(page);await openMission(page);const question=await page.locator('#nalQuestion').innerText();
 const reserved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);expect(reserved.events).toHaveLength(1);expect(reserved.events[0].outcome).toBe('unassessed');
 await page.reload();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await openMission(page);expect(await page.locator('#nalQuestion').innerText()).not.toBe(question);await answer(page);await parent(page);
 await expect(page.locator('#nalEvidence')).toContainText('1 réussite(s) autonome(s)');await expect(page.locator('#nalEvidence')).toContainText('1 non évalué(s)');
 await page.locator('#nalDemoClose').click();await page.locator('#homeProfiles').click();await page.locator('#profileList button').filter({hasText:'Mon aventure'}).click();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await expect(page.locator('#nalPersist')).toHaveCount(0);await expect(page.locator('#nalEvidence')).toContainText('0 réussite(s) autonome(s)');
});
test('après difficultés, consolidation à échéance sans faux rappel de réussite ; détail effaçable',async({page})=>{
 await page.clock.setFixedTime(new Date(2026,11,27,12));const id=await profile(page),key='academy-nal-fiction-v1:'+id;
 await activate(page);await openMission(page);
 for(let i=0;i<2;i++){const q=await page.locator('#nalQuestion').innerText();await page.locator(q.includes('renard')?'#nalChoiceA':'#nalChoiceAccent').click();await expect(page.locator('#nalMissionFeedback')).not.toContainText('Bien joué');await page.locator('#nalNext').click()}
 await parent(page);await expect(page.locator('#nalEvidence')).toContainText('2 erreur(s)');await expect(page.locator('#nalEvidenceDetail li')).toHaveCount(2);await expect(page.locator('#nalEvidenceDetail li').first()).toContainText('Réponse à retravailler');await expect(page.locator('#nalNextPlan')).toContainText('à partir du 2026-12-28');
 await page.reload();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await expect(page.locator('#nalNextPlan')).toContainText('à partir du 2026-12-28');
 await page.clock.setFixedTime(new Date(2026,11,28,12));await page.reload();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await expect(page.locator('#nalNextPlan')).toContainText('disponible');await openMission(page);
 await expect(page.locator('#nalDemoPanel')).toContainText('Consolidation fictive à échéance');await expect(page.locator('#nalQuestion')).toContainText('hibou');await answer(page);await parent(page);
 await expect(page.locator('#nalEvidence')).toContainText('1 réussite(s) autonome(s)');await expect(page.locator('#nalEvidence')).toContainText('Rappels à échéance observés en démonstration : 0');await expect(page.locator('#nalEvidenceDetail li')).toHaveCount(3);await expect(page.locator('#nalEvidenceDetail li').last()).toContainText('Réussite autonome au premier essai');await expect(page.locator('#nalNextPlan')).toContainText('exemples réservés sont épuisés');
 page.once('dialog',d=>d.accept());await page.locator('#nalErase').click();expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();await expect(page.locator('#nalEvidenceDetail')).toContainText('Aucun exercice enregistré');
});
