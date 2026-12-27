async function profilesFromMenu(page){if(!await page.locator('#academyHome').isVisible())await page.locator('#gameMenu').click();await page.locator('#homeProfiles').click()}
const {test,expect}=require('@playwright/test');
const fs=require('node:fs/promises');
test('lancement et profils isolés',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?autoplay=1');await expect(page.locator('canvas').first()).toBeVisible();
 await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 await profilesFromMenu(page);
 await page.locator('#profileName').pressSequentially('Test local');
 await expect(page.locator('#profileName')).toHaveValue('Test local');
 await Promise.all([page.waitForEvent('framenavigated',{predicate:f=>f===page.mainFrame()}),page.locator('#profileCreate button[type=submit]').click()]);
 await page.waitForLoadState('load');
 await profilesFromMenu(page);
 await expect(page.locator('#profileList')).toContainText('Test local · En cours');
 await expect(page.locator('#profileList')).toContainText('Mon aventure');
 await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 const keys=await page.evaluate(()=>({id:localStorage.getItem('academy-active-v1'),legacy:localStorage.getItem('academy-game04'),current:localStorage.getItem('academy-game04-'+localStorage.getItem('academy-active-v1'))}));
 expect(keys.id).not.toBe('legacy');expect(keys.legacy).toBeTruthy();expect(keys.current).toBeTruthy();expect(errors).toEqual([]);
});
test('export fichier et refus import invalide',async({page})=>{
 await page.goto('/?autoplay=1');await profilesFromMenu(page);
 const [download]=await Promise.all([page.waitForEvent('download',{timeout:10000}),page.locator('#profileExport').click()]);
 expect(download.suggestedFilename()).toMatch(/\.academy\.json$/);
 const data=JSON.parse(await fs.readFile(await download.path(),'utf8'));expect(data.format).toBe('duo-adventure-academy');expect(data.save.schema).toBe(2);
 await page.locator('#profileFile').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await expect(page.locator('#transferStatus')).toContainText('Import impossible');
});

test('mode développeur isolé',async({page})=>{await page.goto('/?dev=1');await page.getByRole('button',{name:'+1000 pièces',exact:true}).click();const keys=await page.evaluate(()=>({normal:localStorage.getItem('academy-game04'),dev:JSON.parse(localStorage.getItem('academy-dev:academy-game04'))}));expect(keys.normal).toBeNull();expect(keys.dev.money).toBeGreaterThanOrEqual(1000);});
test('atelier de niveaux',async({page})=>{await page.goto('/tools/level-editor.html');await expect(page.locator('#status')).toContainText('plateformes');const before=JSON.parse(await page.locator('#json').inputValue()).p.length;await page.locator('#map').click({position:{x:50,y:50}});expect(JSON.parse(await page.locator('#json').inputValue()).p.length).toBe(before+1);await page.locator('#undo').click();expect(JSON.parse(await page.locator('#json').inputValue()).p.length).toBe(before);});

test('atelier français : correction et historique',async({page})=>{await page.goto('/?autoplay=1');await page.locator('#noki').click();await page.locator('#schoolRem').click();await page.locator('#remTopic').selectOption('nominal');const prompt=await page.locator('#schoolQuestion').innerText();const answer=await page.evaluate(p=>AcademyRemediation.cards.find(c=>c.prompt===p).a,prompt);await page.locator('#schoolAnswer').fill('incorrect');await page.locator('#schoolValidate').click();await expect(page.locator('#schoolFeedback')).toContainText(answer);await page.locator('#schoolAnswer').fill(answer);await page.locator('#schoolValidate').click();await expect(page.locator('#schoolFeedback')).toContainText('Bravo');const h=await page.evaluate(()=>Object.entries(JSON.parse(localStorage.getItem('academy-game04')).history).find(([k])=>k.startsWith('rem|'))[1]);expect(h.ok).toBe(true);expect(h.errors).toBe(1);expect(h.independent).not.toBe(true);});

test('stèle : récompense unique et reprise',async({page})=>{await page.goto('/?dev=1');await page.locator('canvas').first().focus();await page.keyboard.down('d');await expect(page.locator('#runeInteract')).toBeVisible();await page.keyboard.up('d');await page.locator('#runeInteract').click();await expect(page.locator('#runeProgress')).toContainText('Observe');for(const name of ['lune','feuille','soleil'])await page.locator('#runeChoices').getByRole('button',{name:new RegExp(name)}).click();await expect(page.locator('#runeProgress')).toContainText('+10 pièces');const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('academy-dev:academy-game04')).money);for(const name of ['lune','feuille','soleil'])await page.locator('#runeChoices').getByRole('button',{name:new RegExp(name)}).click();await expect(page.locator('#runeProgress')).toHaveText('Stèle restaurée !');expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('academy-dev:academy-game04')).money)).toBe(before);});

test('journal, inventaire et carte accessibles',async({page})=>{await page.goto('/?autoplay=1');await page.locator('#journal').click();await expect(page.locator('#questText')).toContainText('Coffre des ailes');await page.locator('#questAction').click();await expect(page.locator('#schoolQuestion')).toBeVisible();await page.locator('#schoolClose').click();await page.locator('#inventory').click();await expect(page.locator('#collectionTitle')).toContainText('Inventaire');await page.locator('#collectionClose').click();await page.locator('#worldMap').click();await expect(page.locator('#collectionContent')).toContainText('Forêt des ruines');await page.locator('#collectionClose').click();});

test('carte : destinations non visitées verrouillées et plateforme haute sauvegardée',async({page})=>{await page.goto('/?autoplay=1');await page.locator('#worldMap').click();await expect(page.locator('#collectionContent').getByRole('button',{name:/Désert/})).toBeDisabled();await page.locator('#collectionClose').click();await expect.poll(()=>page.evaluate(()=>{const v=JSON.parse(localStorage.getItem('academy-game04')||'{}');return v.world?.platforms?.some(p=>p.x===445&&p.y===95)||false})).toBe(true);});

test('progression obligatoire et difficulté persistante',async({page})=>{await page.goto('/?autoplay=1');await expect(page.locator('#level option[value="1"]')).toBeDisabled();await page.locator('#gameMenu').click();await expect(page.locator('#homeDifficulty')).toHaveValue('expert');await page.locator('#homeDifficulty').selectOption('legend');await page.reload();await page.locator('#gameMenu').click();await expect(page.locator('#homeDifficulty')).toHaveValue('legend');await page.locator('#shop').click();await expect(page.locator('[data-buy="jump"]')).toBeDisabled();await expect(page.locator('[data-buy="dash"]')).toBeDisabled();});

test('accueil : difficulté, profils et lancement',async({page})=>{await page.goto('/');await expect(page.locator('#academyHome')).toBeVisible();await page.locator('#homeDifficulty').selectOption('legend');await page.locator('#homeProfiles').click();await expect(page.locator('#profilePanel')).toBeVisible();await page.locator('#profileClose').click();await expect(page.locator('#academyHome')).toBeVisible();await page.locator('#homePlay').click();await expect(page.locator('#academyHome')).toBeHidden();await page.locator('#gameMenu').click();await expect(page.locator('#homeDifficulty')).toHaveValue('legend');await page.locator('#homePlay').click();});

test('V0.7 : restauration, plateformes et capacité des runes',async({page})=>{const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{if(localStorage.getItem('academy-game04'))return;localStorage.setItem('academy-game04',JSON.stringify({schema:2,level:0,money:0,history:{},ore:{},art:{},forged:[],owned:['jump'],credited:[],rewards:['branch:0:0:guardian','branch:0:2:mechanism','branch:0:2:weight','equippedRune:0']}))});await page.goto('/?autoplay=1');await expect.poll(()=>page.evaluate(()=>{const v=JSON.parse(localStorage.getItem('academy-game04'));return v.world?.platforms?.filter(p=>p.restoredId).length||0})).toBe(7);await page.locator('#inventory').click();await expect(page.locator('#collectionContent')).toContainText('Runes : 2 / 3');await expect(page.locator('#collectionContent')).toContainText('110');await page.locator('#collectionClose').click();await page.reload();await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')).world?.platforms?.filter(p=>p.restoredId).length||0)).toBe(7);expect(errors).toEqual([]);});

for(const viewport of [{width:390,height:844},{width:844,height:390}])test('mobile '+viewport.width+'x'+viewport.height,async({browser})=>{const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});try{const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?autoplay=1');await expect(page.locator('canvas').first()).toBeVisible();const fits=await page.locator('canvas').first().evaluate(c=>{const r=c.getBoundingClientRect();return r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1});expect(fits).toBe(true);await page.locator('#noki').tap();await expect(page.locator('#schoolQuestion')).toBeVisible();await expect(page.locator('#schoolAnswer')).toBeEditable();await page.locator('#schoolClose').tap();await expect(page.locator('#schoolQuestion')).toBeHidden();expect(errors).toEqual([]);}finally{await context.close()}});

test('secours : historique corrompu et récompense de boss numérique, sauvegarde et inventaire',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{if(localStorage.getItem('academy-game04'))return;const save={schema:2,level:0,money:41,history:{},ore:{},art:{ice:2},forged:[],owned:['jump'],credited:[],rewards:[3,'visited:0']};localStorage.setItem('academy-game04-backup',JSON.stringify(save));localStorage.setItem('academy-game04',JSON.stringify({...save,history:{bad:null}}))});
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 await page.locator('#inventory').click();await expect(page.locator('#collectionContent')).toContainText('41 pièces');await page.locator('#collectionClose').click();
 const saves=await page.evaluate(()=>['academy-game04','academy-game04-backup'].map(k=>JSON.parse(localStorage.getItem(k))));
 for(const save of saves){expect(save.money).toBe(41);expect(save.rewards).toContain(3);expect(save.owned).toContain('jump');expect(save.history).toEqual({})}
 await page.reload();await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');expect(errors).toEqual([]);
});

test('import : refuser données invalides puis créer une copie indépendante',async({page})=>{
 await page.goto('/?autoplay=1');await profilesFromMenu(page);
 const transfer={format:'duo-adventure-academy',version:1,profile:{name:'Copie test'},save:{schema:2,level:0,money:41,history:{},ore:{},art:{ice:2},owned:['jump'],forged:[],credited:[],rewards:[3,'visited:0']}};
 const input=page.locator('#profileFile');const file=v=>({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v))});
 await input.setInputFiles(file({...transfer,save:{...transfer.save,ore:{wood:'invalide'}}}));await expect(page.locator('#transferStatus')).toContainText('Import impossible');
 await expect(page.locator('#profileList')).not.toContainText('Copie test');
 page.once('dialog',dialog=>dialog.accept());await Promise.all([page.waitForEvent('framenavigated',{predicate:f=>f===page.mainFrame()}),input.setInputFiles(file(transfer))]);
 await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 const saved=await page.evaluate(()=>({id:localStorage.getItem('academy-active-v1'),legacy:JSON.parse(localStorage.getItem('academy-game04')),copy:JSON.parse(localStorage.getItem('academy-game04-'+localStorage.getItem('academy-active-v1')))}));
 expect(saved.id).not.toBe('legacy');expect(saved.legacy.money).not.toBe(41);expect(saved.copy.money).toBe(41);expect(saved.copy.rewards).toContain(3);expect(saved.copy.owned).toContain('jump');
});

test('chute forêt : pénalité non fatale de 25 PV même avec vitalité bonus',async({page})=>{
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 // Reprendre un vrai snapshot, dans le premier ravin. Pas de mode développeur.
 await page.addInitScript(()=>{const key='academy-game04',save=JSON.parse(localStorage.getItem(key));save.rewards.push('branch:0:2:vitality');Object.assign(save.world.hero,{x:640,y:479,hp:105,vy:6,vx:0,ground:false,onIndex:-1,checkpoint:[25,388]});localStorage.setItem(key,JSON.stringify(save))});
 await page.reload();await expect.poll(()=>page.evaluate(()=>{const h=JSON.parse(localStorage.getItem('academy-game04')).world.hero;return {hp:h.hp,dead:h.dead,near:h.x<100}}),{timeout:10000}).toEqual({hp:80,dead:0,near:true});
});

test('galerie profonde : sortie de secours par Bas, retour et checkpoint au chemin principal',async({page})=>{
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 const branch=await page.evaluate(()=>AcademyWorlds.levels[0].branches[1]);
 await page.addInitScript(b=>{const key='academy-game04',save=JSON.parse(localStorage.getItem(key));save.owned.push('jump','dash');Object.assign(save.world.hero,{x:b.base+35,y:843,vy:0,vx:0,ground:false,onIndex:-1,portalCD:0,checkpoint:[b.base+35,388],safe:120});localStorage.setItem(key,JSON.stringify(save))},branch);
 await page.reload();await page.locator('canvas').first().focus();await page.keyboard.down('s');
 try{await expect.poll(()=>page.evaluate(()=>{const h=JSON.parse(localStorage.getItem('academy-game04')).world.hero;return h.checkpoint}),{timeout:10000}).toEqual([810-13,330-32]);}finally{await page.keyboard.up('s')} // Le graphe adulte ramène la grotte aux ruines, non à la canopée.
});

test('chute létale : retour au checkpoint et vitalité maximale après réapparition',async({page})=>{
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 await page.addInitScript(()=>{const key='academy-game04',save=JSON.parse(localStorage.getItem(key));Object.assign(save.world.hero,{x:640,y:479,hp:20,vy:6,vx:0,ground:false,onIndex:-1,checkpoint:[25,388]});localStorage.setItem(key,JSON.stringify(save))});
 await page.reload();await expect(page.locator('#h0')).toContainText('Retour :');await expect(page.locator('#h0')).toContainText('100 / 100 PV',{timeout:6000});
 await expect.poll(()=>page.evaluate(()=>{const h=JSON.parse(localStorage.getItem('academy-game04')).world.hero;return h.x<100&&h.dead===0}),{timeout:10000}).toBe(true);
});

test('chute volcan : 35 PV de pénalité et retour au checkpoint',async({page})=>{
 await page.clock.install({time:new Date('2026-12-24T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-24T12:00:01Z'));
 await page.addInitScript(()=>{if(localStorage.getItem('academy-game04'))return;localStorage.setItem('academy-game04',JSON.stringify({schema:2,level:6,money:10,history:{},ore:{},art:{},forged:[],owned:['jump','dash','shield','sword','lamp','magnet'],credited:[],rewards:['cleared:5']}))});
 await page.goto('/?autoplay=1');await page.clock.runFor(2100);await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 await page.addInitScript(()=>{const key='academy-game04',save=JSON.parse(localStorage.getItem(key));Object.assign(save.world.hero,{x:210,y:424,hp:100,vy:6,vx:0,ground:false,onIndex:-1,checkpoint:[25,388]});localStorage.setItem(key,JSON.stringify(save))});
 await page.reload();await page.clock.runFor(160);const result=await page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));const s=JSON.parse(localStorage.getItem('academy-game04')),h=s.world.hero;return {level:s.level,hp:h.hp,dead:h.dead,near:h.x<100}});expect(result).toEqual({level:6,hp:65,dead:0,near:true});
});

test('snapshot corrompu : garder pièces, pouvoirs, historique et secours valide sans erreur JS',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 await page.addInitScript(()=>{const key='academy-game04',s=JSON.parse(localStorage.getItem(key));s.money=71;s.owned=['jump'];s.history={'test-fictif':{ok:true,tries:2,independent:true}};s.rewards.push('puzzle:forest');localStorage.setItem(key+'-backup',JSON.stringify(s));s.money=83;s.world.platforms[0]=null;localStorage.setItem(key,JSON.stringify(s))});
 await page.reload();await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');await expect.poll(()=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('academy-game04'));return !!s.world?.platforms?.[0]})).toBe(true);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')));expect(saved.money).toBe(83);expect(saved.owned).toContain('jump');expect(saved.rewards).toContain('puzzle:forest');expect(saved.history['test-fictif'].tries).toBe(2);expect(saved.world.hero.x).toBeLessThan(100);expect(errors).toEqual([]);
});

test('import snapshot : refus avant création de profil, rendu texte sûr et équipement inconnu ignoré',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');await profilesFromMenu(page);
 const data=await page.evaluate(()=>({format:'duo-adventure-academy',version:1,profile:{name:'Copie snapshot'},save:JSON.parse(localStorage.getItem('academy-game04'))}));
 const input=page.locator('#profileFile'),file=v=>({name:'snapshot.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v))});
 await input.setInputFiles(file({...data,save:{...data.save,world:{...data.save.world,enemies:[null]}}}));await expect(page.locator('#transferStatus')).toContainText('État du monde invalide');await expect(page.locator('#profileList')).not.toContainText('Copie snapshot');
 data.save.money=71;data.save.ore['<b id="texte-fictif">Minerai</b>']=1;data.save.weapon='inconnu';data.save.world.hero.col='" id="couleur-fictive"';data.save.world.hero.left='x';
 page.once('dialog',d=>d.accept());await Promise.all([page.waitForEvent('framenavigated',{predicate:f=>f===page.mainFrame()}),input.setInputFiles(file(data))]);await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');await page.locator('#gameMenu').click();await page.locator('#shop').click();
 await expect(page.locator('#items')).toContainText('<b id="texte-fictif">Minerai</b>');await expect(page.locator('#texte-fictif')).toHaveCount(0);await expect(page.locator('#couleur-fictive')).toHaveCount(0);expect(errors).toEqual([]);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04-'+localStorage.getItem('academy-active-v1'))));expect(saved.money).toBe(71);expect(saved.weapon).toBeNull();expect(saved.world.hero.left).toBe('a');expect(saved.world.hero.col).toBe('#58cfff');
});

test('snapshot : remapper les références quand les plateformes restaurées changent d’ordre',async({page})=>{
 await page.addInitScript(()=>{if(localStorage.getItem('academy-game04'))return;localStorage.setItem('academy-game04',JSON.stringify({schema:2,level:0,money:22,history:{},ore:{},art:{},forged:[],owned:['jump'],credited:[],rewards:['branch:0:0:guardian','branch:0:2:mechanism','branch:0:2:weight','equippedRune:0']}))});
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 const dest=await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('academy-game04')),p=s.world.platforms.find(p=>p.restoredId==='counter');return [p.x+20,p.y-32]});
 await page.addInitScript(dest=>{const key='academy-game04',s=JSON.parse(localStorage.getItem(key)),w=s.world,n=w.platforms.length;w.platforms.reverse();for(const e of w.enemies)if(e.onIndex>=0)e.onIndex=n-1-e.onIndex;Object.assign(w.hero,{x:dest[0],y:dest[1],checkpoint:dest,hp:79,vx:0,vy:0,ground:true,safe:120,onIndex:w.platforms.findIndex(p=>p.restoredId==='counter')});localStorage.setItem(key,JSON.stringify(s))},dest);
 await page.reload();await expect.poll(()=>page.evaluate(()=>{const w=JSON.parse(localStorage.getItem('academy-game04')).world;return {checkpoint:w.hero.checkpoint,standing:w.platforms[w.hero.onIndex]?.restoredId,hp:w.hero.hp}},),{timeout:10000}).toEqual({checkpoint:dest,standing:'counter',hp:79});
});

test('profil illisible : aucune réécriture automatique, export brut et nouvelle aventure séparée',async({page})=>{
 const raw=JSON.stringify({money:41,level:0,history:{fictif:null}}),backup=JSON.stringify({money:39,level:0,history:{fictif:null}});
 await page.addInitScript(({raw,backup})=>{if(localStorage.getItem('academy-game04'))return;localStorage.setItem('academy-game04',raw);localStorage.setItem('academy-game04-backup',backup);localStorage.setItem('academy-school02','{"fictif":null}')},{raw,backup});
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('sauvegarde suspendue');await page.waitForTimeout(6500);
 const keyValues=()=>page.evaluate(()=>[localStorage.getItem('academy-game04'),localStorage.getItem('academy-game04-backup')]);expect(await keyValues()).toEqual([raw,backup]);
 await page.locator('#noki').click();await page.locator('#schoolAnswer').fill('réponse fictive');await page.locator('#schoolValidate').click();await page.locator('#schoolClose').click();expect(await page.evaluate(()=>localStorage.getItem('academy-school02'))).toBe('{\"fictif\":null}');
 await profilesFromMenu(page);await expect(page.locator('#transferStatus')).toContainText('données d’origine sont protégées');await expect(page.locator('#qrSend')).toBeDisabled();
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#profileExport').click()]);expect(download.suggestedFilename()).toMatch(/\.recovery\.json$/);const data=JSON.parse(await fs.readFile(await download.path(),'utf8'));expect(data.primary).toBe(raw);expect(data.backup).toBe(backup);expect(data.legacySchool).toBe('{"fictif":null}');
 await page.locator('#profileName').fill('Nouvelle fictive');await Promise.all([page.waitForEvent('framenavigated',{predicate:f=>f===page.mainFrame()}),page.locator('#profileCreate button[type=submit]').click()]);await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');expect(await keyValues()).toEqual([raw,backup]);
});

test('ancien snapshot avec plateforme embarquée : migration locale sans perte de progression',async({page})=>{
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 await page.addInitScript(()=>{const key='academy-game04',s=JSON.parse(localStorage.getItem(key)),w=s.world;s.money=53;s.owned=['jump'];Object.assign(w.hero,{x:90,y:388,hp:79,ground:true,vx:0,vy:0,checkpoint:[90,388],on:w.platforms[0]});delete w.hero.onIndex;localStorage.setItem(key,JSON.stringify(s))});
 await page.reload();await expect.poll(()=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('academy-game04')),h=s.world.hero;return {money:s.money,checkpoint:h.checkpoint,hp:h.hp,platform:h.onIndex}}),{timeout:10000}).toEqual({money:53,checkpoint:[90,388],hp:79,platform:0});
});

test('export de secours possible même lorsque le stockage local refuse les écritures',async({page})=>{
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('Quota fictif','QuotaExceededError')}});
 await profilesFromMenu(page);const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#profileExport').click()]);const data=JSON.parse(await fs.readFile(await download.path(),'utf8'));
 expect(data.format).toBe('duo-adventure-academy');expect(data.save.money).toBeGreaterThanOrEqual(10);expect(data.save.world.hero.hp).toBeGreaterThan(0);expect(await page.evaluate(data=>AcademySaves.validateTransfer(data).save.money,data)).toBe(data.save.money);
});

test('QR : annuler pendant décodage ne déclenche aucun import tardif',async({page})=>{
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 await page.evaluate(async()=>{
   const transfer={format:'duo-adventure-academy',version:1,profile:{name:'QR fictif'},save:JSON.parse(localStorage.getItem('academy-game04'))};const frames=await AcademyQR.encodeFragments(JSON.stringify(transfer),'1234-abcd');
   let i=0;window.jsQR=()=>({data:frames[Math.min(i++,frames.length-1)]});navigator.mediaDevices.getUserMedia=async()=>{const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');const stream=c.captureStream(10);const timer=setInterval(()=>ctx.fillRect(0,0,64,64),100);stream.getTracks()[0].addEventListener('ended',()=>clearInterval(timer));ctx.fillRect(0,0,64,64);return stream};
   const original=window.DecompressionStream,gate=new Promise(r=>window.releaseDecode=r);window.DecompressionStream=function(kind){const ds=new original(kind);const hold=new TransformStream({async transform(chunk,controller){window.decodeStarted=true;await gate;controller.enqueue(chunk)},flush(){window.decodeFinished=true}});return {writable:ds.writable,readable:ds.readable.pipeThrough(hold)}};
 });
 let dialogs=0;page.on('dialog',d=>{dialogs++;d.dismiss()});await profilesFromMenu(page);await page.locator('#qrReceive').click();await expect.poll(()=>page.evaluate(()=>!!window.decodeStarted),{timeout:15000}).toBe(true);
 await page.locator('#profileClose').click();await page.evaluate(()=>window.releaseDecode());await expect.poll(()=>page.evaluate(()=>!!window.decodeFinished)).toBe(true);await page.waitForTimeout(250);expect(dialogs).toBe(0);await profilesFromMenu(page);await expect(page.locator('#profileList')).not.toContainText('QR fictif');
});

test('collision UUID : import ne remplace jamais un profil existant',async({page})=>{
 const id='12345678-1234-4234-8234-123456789abc';await page.addInitScript(id=>{if(localStorage.getItem('academy-profiles-v1'))return;localStorage.setItem('academy-profiles-v1',JSON.stringify([{id:'legacy',name:'Mon aventure',avatar:'⚔️'},{id,name:'Profil fictif protégé',avatar:'⭐'}]));localStorage.setItem('academy-game04-'+id,JSON.stringify({money:99,level:0}));Object.defineProperty(crypto,'randomUUID',{value:()=>id})},id);
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');await profilesFromMenu(page);
 const transfer={format:'duo-adventure-academy',version:1,profile:{name:'Copie interdite'},save:{money:41,level:0,history:{},ore:{},art:{},forged:[],owned:[],credited:[],rewards:[]}};
 page.once('dialog',d=>d.accept());await page.locator('#profileFile').setInputFiles({name:'collision.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(transfer))});await expect(page.locator('#transferStatus')).toContainText('Identifiant déjà utilisé');
 const r=await page.evaluate(id=>({profiles:JSON.parse(localStorage.getItem('academy-profiles-v1')),protected:JSON.parse(localStorage.getItem('academy-game04-'+id))}),id);expect(r.profiles).toHaveLength(2);expect(r.protected.money).toBe(99);
});

test('deux onglets : index périmé refusé et nouveau profil conservé',async({page,context})=>{
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');await profilesFromMenu(page);
 // Freeze only this tab’s autosave before loading the second tab, so the
 // deliberate concurrent change is deterministic rather than racing the timer.
 await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('Écriture fictive suspendue','QuotaExceededError')}});
 const second=await context.newPage();await second.goto('/?autoplay=1');await expect(second.locator('#saveStatus')).toContainText('Sauvegardé');await profilesFromMenu(second);await second.locator('#profileName').fill('Profil second');
 await Promise.all([second.waitForEvent('framenavigated',{predicate:f=>f===second.mainFrame()}),second.locator('#profileCreate button[type=submit]').click()]);await expect(second.locator('#saveStatus')).toContainText('Sauvegardé');
 await expect(page.locator('#saveStatus')).toContainText('données ont changé');await page.locator('#profileName').fill('Profil périmé');page.once('dialog',d=>d.accept());await page.locator('#profileCreate button[type=submit]').click();
 const profiles=await second.evaluate(()=>JSON.parse(localStorage.getItem('academy-profiles-v1')));expect(profiles.map(p=>p.name)).toEqual(['Mon aventure','Profil second']);await second.close();
});

test('quota transitoire : un échec d’écriture n’est pas un conflit permanent',async({page})=>{
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 await page.evaluate(()=>{const original=Storage.prototype.setItem;let fail=true;Storage.prototype.setItem=function(key,value){if(key==='academy-game04'&&fail){fail=false;throw new DOMException('Quota fictif ponctuel','QuotaExceededError')}return original.call(this,key,value)}});
 await expect(page.locator('#saveStatus')).toContainText('Sauvegarde impossible',{timeout:6000});await expect(page.locator('#saveStatus')).toContainText('Sauvegardé',{timeout:6000});
});

test('gestion profils : renommer puis supprimer un profil inactif sans toucher aux autres',async({page})=>{
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 for(const name of ['Alpha fictif','Beta fictif']){await profilesFromMenu(page);await page.locator('#profileName').fill(name);await Promise.all([page.waitForEvent('framenavigated',{predicate:f=>f===page.mainFrame()}),page.locator('#profileCreate button[type=submit]').click()]);await expect(page.locator('#saveStatus')).toContainText('Sauvegardé')}
 await profilesFromMenu(page);const row=page.locator('#profileList > div').filter({hasText:'Alpha fictif'});page.once('dialog',d=>d.accept('Alpha renommé'));await row.getByRole('button',{name:'Renommer'}).click();await expect(page.locator('#profileList')).toContainText('Alpha renommé');
 page.once('dialog',d=>d.accept());await page.locator('#profileList > div').filter({hasText:'Alpha renommé'}).getByRole('button',{name:'Supprimer'}).click();await expect(page.locator('#profileList')).not.toContainText('Alpha renommé');await expect(page.locator('#profileList')).toContainText('Beta fictif · En cours');await expect(page.locator('#profileList')).toContainText('Mon aventure');await page.locator('#profileClose').click();await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
});

test('réponse scolaire : un échec primaire ne réécrit pas le secours historique',async({page})=>{
 await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');await page.locator('#noki').click();
 const before=await page.evaluate(()=>localStorage.getItem('academy-school02'));await page.evaluate(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='academy-game04')throw new DOMException('Quota fictif','QuotaExceededError');return original.call(this,key,value)}});
 await page.locator('#schoolAnswer').fill('réponse fictive incorrecte');await page.locator('#schoolValidate').click();await expect(page.locator('#saveStatus')).toContainText('Sauvegarde impossible');expect(await page.evaluate(()=>localStorage.getItem('academy-school02'))).toBe(before);
});

test('forêt sept salles : carte progressive dès la clairière, sauvegarde additive',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?autoplay=1');await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');await page.locator('#worldMap').click();await expect(page.locator('#collectionContent')).toContainText('Salles découvertes : 1 / 7');await expect(page.locator('[data-room]')).toHaveCount(7);await expect(page.locator('[data-room="A"]')).toHaveAttribute('data-current','true');await expect(page.locator('[data-room="G"]')).toHaveAttribute('data-visited','false');await page.locator('#collectionClose').click();
 const w=await page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')).world);expect(w.roomId).toBe('A');expect(w.graphRev).toBe(2);expect(errors).toEqual([]);
});

test('accueil : raccourcis de jeu inactifs jusqu’au lancement',async({page})=>{
 await page.goto('/');
 const home=page.locator('#academyHome');await expect(home).toBeVisible();
 for(const k of ['j','i','m','b','e']){await page.keyboard.press(k);await expect(home).toBeVisible();await expect(page.locator('#questText')).toBeHidden();await expect(page.locator('#collectionTitle')).toBeHidden();await expect(page.locator('#schoolQuestion')).toBeHidden();}
 await page.locator('#homePlay').click();await page.keyboard.press('m');await expect(page.locator('#collectionContent')).toContainText('passages entre salles');await page.locator('#collectionClose').click();await page.keyboard.press('j');await expect(page.locator('#questText')).toBeVisible();
});
test('redémarrage : annulation possible, puis conservation des acquis',async({page})=>{
 await page.addInitScript(()=>{if(!localStorage.getItem('academy-game04'))localStorage.setItem('academy-game04',JSON.stringify({schema:2,level:0,money:41,history:{},ore:{},art:{},forged:[],owned:['jump'],credited:[],rewards:['visited:0']}))});
 await page.goto('/?autoplay=1');
 const label=page.getByRole('button',{name:'Reprendre au départ du niveau'});await page.locator('#gameMenu').click();
 page.once('dialog',d=>{expect(d.message()).toContain('acquis');return d.dismiss()});await label.click();
 await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 await page.locator('#gameMenu').click();page.once('dialog',d=>d.accept());await label.click();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')));expect(saved.money).toBe(41);expect(saved.owned).toContain('jump');expect(saved.rewards).toContain('visited:0');
});
