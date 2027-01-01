const {test,expect}=require('@playwright/test');const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');
const candidate=fs.readFileSync(path.join(__dirname,'../tools/recovery43.html'),'utf8');
const baseline=fs.readFileSync(process.env.D51_BASELINE||'/tmp/d51-before.html','utf8');
const blob=buf=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(buf)+'\0').update(buf).digest('hex');
expect(blob(baseline)).toBe('9a2a6822b8852977af36afcf1bed3578faa3fec2');
const URL='http://127.0.0.1:8080/recovery51.html';
const ns='academy-preview:conjugaison-defis-academie-03:play:',old='academy-preview:foret-adulte-02:play:',auditNs='academy-preview:foret-adulte-04:play:',badIndex='academy-preview:foret-adulte-05:play:',metro='academy-preview:metro31-s3-slice3:play:',id='9adb0054-4a80-4c22-8d14-ba32e9c99775',other='8adb0054-4a80-4c22-8d14-ba32e9c99775';
const world={level:0,revision:7,graphRev:2,roomId:'R',hero:{x:800,y:388,vx:0,vy:0,hp:100,dead:0,safe:0,regen:0,face:1,cd:0,dash:0,slash:0,ac:0,jumps:0,shield:0,anim:0,checkpoint:[800,388],onIndex:-1,ground:false},platforms:[],enemies:[],gems:[],boss:null,shots:[],tick:999999999,cam:0,mode:'play',wait:0,gate:true,loot:[]};
const form='tenir|indicatif présent|0',save={schema:2,difficulty:'adventure',level:0,world,money:43,ore:{Fer:7},art:{ice:1},forged:['iron'],owned:['jump','dash','climb','unknown.<script>'],weapon:'iron',climb:false,credited:[],rewards:['cleared:0','forest:donjon:guardian','quest:0:done','secret:forest',3],history:{[form]:{ok:true,tries:2,independent:true},bad1:{ok:false,tries:0,independent:true},bad2:{ok:true,tries:0,independent:true}},jan15State:{events:[{cardId:form,day:'2027-01-01',outcome:'autonomous',mode:'practice',rule:null},{cardId:form,day:'2027-01-02',outcome:'assisted',mode:'practice',rule:null},{cardId:'private RAW ANSWER',day:'2099-12-30',outcome:'autonomous',mode:'practice',rule:null}],seen:[form],program:{verbs:['tenir'],tenses:['indicatif présent'],deadline:'2027-01-15',objective:'balanced'}},study35State:{version:1,cards:{}},context42State:{version:1,seen:[],totals:{novel:{correct:0,incorrect:0},repeat:{correct:0,incorrect:0}},latest:null},diagnostic42State:{version:1,forms:{}}};
const fixtures={
 'academy-progression065:academy-profiles-v1':JSON.stringify([{id,name:'Pionnier fictif',avatar:'⭐'}]),
 'academy-progression065:academy-active-v1':id,
 ['academy-progression065:academy-game04-'+id]:JSON.stringify({...save,money:41,owned:['jump'],ore:{Fer:4},art:{},world:null,level:2}),
 'academy-game04':JSON.stringify({...save,world,level:0,money:99,owned:[],rewards:[],history:{},jan15State:{events:[],seen:[]}}),
 [ns+'academy-profiles-v1']:JSON.stringify([{id,name:'Héros fictif <script>',avatar:'🌿'},{id:other,name:'Deuxième aventure fictive',avatar:'🦊'}]),
 [ns+'academy-active-v1']:id,
 [ns+'academy-game04-'+id]:JSON.stringify({...save,lastSavedAt:'2099-12-29T13:00:00.000Z',playTimeMs:999999999,saveMeta51:{schema:1,profileId:id,sourceKind:'play',edition:'conjugaison-defis-academie-03',writer:'daa-d51-v1',lastSavedAt:'2099-12-30T12:00:00.000Z',observedPlayMs:999999999,playTimeComplete:true}}),
 [ns+'academy-game04-'+other]:JSON.stringify({...save,world:{...world,roomId:'D'},money:9,owned:[],rewards:[],history:{},jan15State:{events:[],seen:[]}}),
 [ns+'academy-game04-'+id+'-backup']:JSON.stringify({...save,money:40}),
 [old+'academy-game04-'+id]:JSON.stringify(save),
 [auditNs+'academy-game04']:JSON.stringify({...save,owned:null,money:9999}),
 [auditNs+'academy-game04-backup']:JSON.stringify({...save,money:5}),
 [badIndex+'academy-profiles-v1']:'{corrupt-index',
 [badIndex+'academy-game04']:JSON.stringify({...save,money:12}),
 [metro+'academy-game04']:JSON.stringify({...save,world:{...world,revision:33,graphRev:33,hero:{...world.hero,y:748}},rewards:['cleared:0','cleared:3','cleared:5','cleared:9',3,5,9],owned:['jump','dash','sword'],money:16}),
 ['academy-preview:conjugaison-defis-academie-03:dev:academy-game04']:'LAB DEV',
 ['academy-lab-test:academy-game04']:'LAB ONLY',
 [ns+'academy-nal-fiction-v1']:'NAL FICTIF'};

async function boot(page,html,values=fixtures){const errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url()===URL?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):(network.push(r.request().url()),r.abort()));await page.addInitScript(f=>{for(const [k,v] of Object.entries(f))localStorage.setItem(k,v);window.audit=[];for(const op of ['getItem','setItem','removeItem','clear']){const fn=Storage.prototype[op];Storage.prototype[op]=function(...args){window.audit.push([op,args[0]]);return fn.apply(this,args)}}},values);await page.goto(URL);expect(await page.evaluate(()=>window.audit)).toEqual([]);await page.locator('#scan').click();await expect(page.locator('#status')).toContainText('8 aventure(s) retrouvée(s) sur 26');return {errors,network}}
async function prove(page,p,values=fixtures){const audit=await page.evaluate(()=>window.audit);expect(audit.length).toBeGreaterThan(0);expect(audit.every(([op,k])=>op==='getItem'&&!k.includes(':dev:')&&!k.includes('academy-lab')&&!k.includes('nal-fiction'))).toBe(true);expect(await page.evaluate(()=>Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)]})))).toEqual(values);expect(p.errors).toEqual([]);expect(p.network).toEqual([])}
async function measure(page){await page.evaluate(()=>scrollTo(0,0));return page.evaluate(()=>{const cards=[...document.querySelectorAll('.card')],rects=cards.map(c=>c.getBoundingClientRect()),names=cards.map(c=>c.querySelector('h2').getBoundingClientRect());const visible=r=>r.y>=-1&&r.bottom<=innerHeight+1;return {heights:rects.map(r=>Math.round(r.height)),firstY:Math.round(rects[0].y),full:rects.filter(visible).length,names:names.filter(visible).length,overflow:document.documentElement.scrollWidth>innerWidth+1}})}
for(const [width,height,hasTouch] of [[1365,632,false],[390,844,true],[844,390,true],[320,568,true],[768,1024,true]])test('D51 comparatif réel '+width+'×'+height,async({browser},info)=>{
 const ctx1=await browser.newContext({viewport:{width,height},hasTouch,isMobile:hasTouch,locale:'fr-FR',timezoneId:'Europe/Paris'}),a=await ctx1.newPage(),p=await boot(a,baseline);
 const before=await measure(a);await a.screenshot({path:info.outputPath('d51-avant-'+width+'x'+height+'.png')});await prove(a,p);await ctx1.close();
 const ctx2=await browser.newContext({viewport:{width,height},hasTouch,isMobile:hasTouch,locale:'fr-FR',timezoneId:'Europe/Paris'}),b=await ctx2.newPage(),q=await boot(b,candidate);const after=await measure(b);
 await b.screenshot({path:info.outputPath('d51-apres-'+width+'x'+height+'.png')});
 console.log('D51 viewport '+width+'x'+height+' '+JSON.stringify({before,after}));
 expect(after.overflow).toBe(false);expect(after.heights.reduce((n,x)=>n+x,0)).toBeLessThan(before.heights.reduce((n,x)=>n+x,0)*.62);
 expect(after.names+after.full).toBeGreaterThan(before.names+before.full);
 if(width===390&&height===844||width===844&&height===390)expect(after.full).toBeGreaterThanOrEqual(2);
 if(width===320)expect(after.names).toBeGreaterThanOrEqual(2);
 const first=b.locator('.card').first();for(const el of await first.locator('.cardactions a,.cardactions summary,.cardactions .comparecheck').all()){const r=await el.boundingBox();expect(r.height).toBeGreaterThanOrEqual(44);expect(r.width).toBeGreaterThanOrEqual(44)}
 const named=b.locator('.card').filter({has:b.getByRole('heading',{name:'Héros fictif <script>',exact:true})});await expect(named.locator('.realm')).toHaveText('Forêt des ruines · niveau 1');await expect(named.locator('.place')).toHaveText('Ruines centrales');await expect(named.locator('.powers')).toContainText('Plume magique');await expect(named.locator('.resourceLine')).toContainText('43 pièces');await expect(named.locator('.resourceLine')).toContainText('7 Fer');await expect(named.locator('.dateLine')).toHaveText('Date inconnue · Durée inconnue');
 await expect(b.locator('#sort option[value=recent]')).toBeDisabled();await expect(named).not.toContainText('2099-12-29');await expect(named).not.toContainText('2099-12-30');
 await expect(named.locator('details')).not.toHaveAttribute('open','');await named.locator('summary').click();await expect(named.locator('.detailbody')).toBeVisible();await expect(named).toContainText('Date et heure indisponibles');await expect(named).toContainText('2027-01-02');await expect(named).toContainText('Épée de fer');await named.locator('summary').click();
 const otherCard=b.locator('.card').filter({has:b.getByRole('heading',{name:'Pionnier fictif',exact:true})});await named.locator('input[data-compare]').check();await otherCard.locator('input[data-compare]').check();await b.locator('#showCompare').click();await expect(b.locator('#comparison')).toContainText('Héros fictif <script>');await expect(b.locator('#comparison')).toContainText('Pionnier fictif');await expect(b.locator('#comparison')).toContainText('Date et heure indisponibles');await b.screenshot({path:info.outputPath('d51-compare-'+width+'x'+height+'.png')});await b.getByRole('button',{name:'Fermer la comparaison'}).click();await prove(b,q);await ctx2.close();
});

// The writer is not published. Only this in-memory HTML fixture marks one
// existing fake edition descriptor as trusted; the production candidate
// remains fail-closed for every one of its 26 historical editions.
const sheetEdition='conjugaison-defis-academie-03';
const metadata=(profileId,stamp,extra={})=>({schema:1,adventureId:profileId===id?'a9db0054-4a80-4c22-8d14-ba32e9c99775':'c9db0054-4a80-4c22-8d14-ba32e9c99775',profileId,sourceKind:'play',edition:sheetEdition,writer:'daa-d51-v1',origin:'new',createdAt:'2027-01-01T10:00:00.000Z',lastSavedAt:stamp,lastSessionStartedAt:'2027-01-01T10:00:00.000Z',sessionId:profileId===id?'b9db0054-4a80-4c22-8d14-ba32e9c99775':'d9db0054-4a80-4c22-8d14-ba32e9c99775',observedPlayMs:7800000,playTimeComplete:true,saveKind:'automatic',sequence:3,clockFloorMs:Date.parse(stamp),backup:null,...extra});
test('D51 date connue uniquement dans fixture de futur écrivain, heure française et inconnues après',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'fr-FR',timezoneId:'Europe/Paris'}),page=await ctx.newPage();
 const needle='"label": "Académie de conjugaison 03",';
 expect(candidate.split(needle).length).toBe(2);
 const fixtureHtml=candidate.replace(needle,needle+' "meta51Writer":"daa-d51-v1","meta51Edition":"'+sheetEdition+'",');
 const values={...fixtures,[ns+'academy-game04-'+id]:JSON.stringify({...save,saveMeta51:metadata(id,'2027-01-03T22:04:00.000Z')}),[ns+'academy-game04-'+other]:JSON.stringify({...save,saveMeta51:metadata(other,'2027-01-02T21:15:00.000Z',{origin:'legacy',createdAt:null,observedPlayMs:720000,playTimeComplete:false})}),['academy-game04']:JSON.stringify({...JSON.parse(fixtures['academy-game04']),saveMeta51:metadata('legacy','2099-12-30T12:00:00.000Z',{edition:'root'})})};
 const proof=await boot(page,fixtureHtml,values);await expect(page.locator('#sort option[value=recent]')).toBeEnabled();await expect(page.locator('#sort')).toHaveValue('recent');
 const named=page.locator('.card').filter({has:page.getByRole('heading',{name:'Héros fictif <script>',exact:true})});await expect(named.locator('.dateLine')).toContainText('03/01/2027 23:04');await expect(named.locator('.dateLine')).toContainText('2 h 10 min');
 const otherCard=page.locator('.card').filter({has:page.getByRole('heading',{name:'Deuxième aventure fictive',exact:true})});await expect(otherCard.locator('.dateLine')).toContainText('02/01/2027 22:15');await expect(otherCard.locator('.dateLine')).toContainText('12 min mesurées');
 await expect(page.locator('.card h2').nth(0)).toHaveText('Héros fictif <script>');await page.locator('#sort').selectOption('edition');await expect(page.locator('.card h2').nth(0)).toHaveText('Mon aventure');await page.locator('#sort').selectOption('recent');
 await expect(page.locator('.card h2').nth(0)).toHaveText('Héros fictif <script>');await expect(page.locator('.card h2').nth(1)).toHaveText('Deuxième aventure fictive');await expect(page.locator('.card .dateLine').nth(2)).toContainText('Date inconnue');await expect(page.locator('#results')).not.toContainText('2099-12-30');
 await otherCard.locator('summary').click();await expect(otherCard).toContainText('Temps observé depuis l’instrumentation : 12 min (incomplet)');await expect(otherCard).toContainText('Première sauvegarde de l’aventure');await expect(otherCard).toContainText('Dernière session commencée');
 await prove(page,proof,values);await ctx.close();
});
