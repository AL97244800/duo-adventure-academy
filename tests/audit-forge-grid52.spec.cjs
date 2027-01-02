const {test,expect,chromium,webkit}=require('@playwright/test');
const {renderHost,renderGame}=require('../tools/build-lab52-recevoir.cjs');
const host=renderHost(),production=renderGame(),url='http://127.0.0.1:8080/audit52/';
const marker='requestAnimationFrame(frame);\nconst lab43Scenario=';
if(production.split(marker).length!==2)throw new Error('ancre instrumentation inattendue');
const fixture=production.replace(marker,()=>`const realAuditSave=saveAcademy;window.__auditGrid={read:()=>JSON.parse(JSON.stringify({money:team.money,events:janEvents,history:schoolHistory,seen:janSeen,study:study35State,owned:[...accounts[0].owned]})),fail:on=>{saveAcademy=on?()=>false:realAuditSave}};`+marker);
const persons=['je','tu','il','nous','vous','ils'],endings=['ai','as','a','ons','ez','ont'];
const full=i=>persons[i]+' recevr'+endings[i];
const id=i=>'recevoir|futur simple|'+i;
const phase=(f,p)=>expect(f.locator('#recevoir52View')).toHaveAttribute('data-phase',p);
const read=f=>f.locator('#duo11').evaluate(()=>window.__auditGrid.read());
async function setup(engine,viewport,touch){
 const b=await engine.launch({headless:true}),ctx=await b.newContext({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:1}),p=await ctx.newPage(),errors=[],network=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=r.request().url();if(u===url)return r.fulfill({contentType:'text/html; charset=utf-8',body:host});if(u===url+'jeu-test.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:fixture});if(u!==url+'favicon.ico'&&!u.endsWith('/favicon.ico'))network.push(u);return r.abort()});
 await p.goto(url);await p.evaluate(()=>{localStorage.setItem('academy-game04','SENTINELLE-AUDIT-GRILLE');localStorage.setItem('academy-preview:conjugaison-defis-academie-03:play:academy-game04','SENTINELLE-ACADEMIE03');});
 const f=p.frameLocator('#laboratoire');await expect(p.locator('#laboratoire')).toHaveAttribute('sandbox','allow-scripts allow-forms');await expect(p.locator('header strong')).toContainText('TESTEUR');
 expect(await f.locator('#duo11').evaluate(()=>({origin:self.origin,blocked:(()=>{try{localStorage.getItem('academy-game04');return false}catch(e){return e.name==='SecurityError'}})()}))).toEqual({origin:'null',blocked:true});
 await f.locator('#homeAcademy').click();await expect(f.locator('#recevoir52FromAcademy')).toBeVisible();
 return {b,ctx,p,f,errors,network};
}
async function checkHit(f,sel,{minimum=44}={}){
 const x=await f.locator(sel).evaluate(e=>{const r=e.getBoundingClientRect(),v=window.visualViewport;return {w:r.width,h:r.height,x:r.x,y:r.y,right:r.right,bottom:r.bottom,view:[innerWidth,Math.min(innerHeight,v?.height||innerHeight)],hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),overflow:document.documentElement.scrollWidth>innerWidth+1}});
 expect(x.w,sel+' width').toBeGreaterThanOrEqual(minimum);expect(x.h,sel+' height').toBeGreaterThanOrEqual(minimum);expect(x.x).toBeGreaterThanOrEqual(-1);expect(x.y).toBeGreaterThanOrEqual(-1);expect(x.right).toBeLessThanOrEqual(x.view[0]+1);expect(x.bottom).toBeLessThanOrEqual(x.view[1]+1);expect(x.hit,sel+' hit').toBe(true);expect(x.overflow).toBe(false);return x;
}
async function checkGrid(f,active){
 const g=f.locator('#recevoir52RuleGrid');await expect(g).toBeVisible();await expect(g.locator('button')).toHaveCount(6);
 const block=f.locator('#recevoir52Word .recevoir52-ending');await expect(block).toBeVisible();const bc=await block.evaluate(e=>getComputedStyle(e).backgroundColor);expect(bc).not.toBe('rgba(0, 0, 0, 0)');
 // Six visible, equally colored working endings; style compared to reference.
 for(let i=0;i<6;i++){
  const c=g.locator('#recevoir52Person-'+i);await expect(c).toBeVisible();
  expect((await c.locator('.recevoir52-rule-pronoun').innerText()).toLowerCase()).toContain(persons[i]);
  await expect(c.locator('.recevoir52-rule-ending')).toHaveText('-'+endings[i]);const colors=await c.evaluate(e=>[getComputedStyle(e).backgroundColor,getComputedStyle(e.querySelector('.recevoir52-rule-ending')).backgroundColor]);expect(colors).toContain(bc);
  await expect(c).toHaveAttribute('aria-pressed',String(i===active));
  await checkHit(f,'#recevoir52Person-'+i);
 }
 const appearances=await g.locator('button').evaluateAll(bs=>bs.map(b=>{const c=getComputedStyle(b);return [c.borderColor,c.borderWidth,c.boxShadow,c.outlineColor,c.outlineWidth,c.backgroundColor,c.fontWeight].join('|')}));expect(appearances[active]).not.toBe(appearances[(active+1)%6]);
 const w=f.locator('#recevoir52Word');await expect(w).toBeVisible();await expect(w).toHaveAttribute('aria-label',full(active));
 expect(await w.textContent()).toBe(full(active));const seam=await w.evaluate(e=>{const a=e.querySelector('.recevoir52-radical strong').getBoundingClientRect(),b=e.querySelector('.recevoir52-ending strong').getBoundingClientRect();return {gap:b.left-a.right,dy:Math.abs(a.top-b.top)}});expect(Math.abs(seam.gap)).toBeLessThan(1.1);expect(seam.dy).toBeLessThan(1.1);
 const state=await read(f);for(let i=0;i<6;i++){expect(state.seen).toContain(id(i));expect(state.study.cards[id(i)]?.observedAt).toBeGreaterThan(0);}
}
async function checkEvidence(p,before){const after=await read(p.f);expect(after.events).toEqual(before.events);expect(after.money).toBe(before.money);expect(after.owned).toEqual(before.owned);for(let i=0;i<6;i++)expect(after.history[id(i)]?.jan15Autonomous).not.toBe(true);expect(p.errors).toEqual([]);expect(p.network).toEqual([]);expect(await p.p.evaluate(()=>[localStorage.getItem('academy-game04'),localStorage.getItem('academy-preview:conjugaison-defis-academie-03:play:academy-game04')])).toEqual(['SENTINELLE-AUDIT-GRILLE','SENTINELLE-ACADEMIE03']);}
for(const [engine,name,width,height,touch] of [[chromium,'Chromium',1365,632,false],[chromium,'Chromium',320,568,true],[chromium,'Chromium',390,844,true],[webkit,'WebKit',844,390,true]])test(name+' grille complète et rappel '+width+'×'+height,async({},info)=>{
 test.setTimeout(80000);const p=await setup(engine,{width,height},touch),f=p.f;try{
 const before=await read(f);await f.locator('#recevoir52FromAcademy').click();await phase(f,'lesson');await checkGrid(f,0);
 // Repeated non-linear selection exercises all six cases; no counters for mere consultation.
 for(const i of [5,2,4,1,3,0]){const k=f.locator('#recevoir52Person-'+i);if(touch)await k.tap();else{await k.focus();await k.press('Enter');}await phase(f,'lesson');await checkGrid(f,i);}
 await checkHit(f,'#recevoir52Next');await p.p.screenshot({path:info.outputPath('grille.png')});
 await f.locator('#recevoir52Next').click();await phase(f,'forge');await expect(f.locator('#recevoir52RuleGrid')).toHaveCount(0);await expect(f.locator('#recevoir52Word')).toHaveCount(0);
 await f.locator('#recevoir52Ending-0').click();await phase(f,'joined');await expect(f.locator('#recevoir52RuleGrid')).toHaveCount(0);
 await f.locator('#recevoir52Next').click();await phase(f,'written');await expect(f.locator('#recevoir52RuleGrid')).toHaveCount(0);await expect(f.locator('#recevoir52Word')).toHaveCount(0);await expect(f.locator('.recevoir52-choices, .recevoir52-block')).toHaveCount(0);
 await expect(f.locator('#recevoir52View')).not.toContainText(full(0));await expect(f.locator('#recevoir52Answer')).toHaveValue('');
 await f.locator('#recevoir52Answer').focus();
 if(touch){await p.p.setViewportSize({width,height:width>height?270:450});}
 const controls=['#recevoir52Answer','#recevoir52Validate'],visibleTexts=['#recevoir52View .recevoir52-card p:nth-of-type(1)','#recevoir52View .recevoir52-card p:nth-of-type(2)'];const metrics=()=>f.locator('#recevoir52View').evaluate((e,sels)=>sels.map(sel=>{const el=e.querySelector(sel.replace('#recevoir52View ',''))||document.querySelector(sel),r=el?.getBoundingClientRect();const v=window.visualViewport,t=v?.offsetTop||0,b=Math.min(innerHeight,t+(v?.height||innerHeight));return {sel,top:r?.top,bottom:r?.bottom,view:[t,b],hit:!!r&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),inside:!!r&&r.top>=t-1&&r.bottom<=b+1};}),[...controls,...visibleTexts]);let settled;try{await expect.poll(async()=>{settled=await metrics();return settled.every(x=>x.inside&&x.hit)},{timeout:2000,intervals:[50,100,200,300]}).toBe(true);}finally{console.log('AUDIT RESIZE',width,height,JSON.stringify(settled));}await checkHit(f,'#recevoir52Answer');await checkHit(f,'#recevoir52Validate');
 await expect(f.locator('#recevoir52View')).toContainText('Sujet : je');await p.p.screenshot({path:info.outputPath('rappel.png')});
 // wrong answer -> alternative; then new context, correct, no proof.
 const oldPrompt=await f.locator('#recevoir52View .recevoir52-card p').filter({hasText:/…/u}).innerText();await f.locator('#recevoir52Answer').fill('je recevrais');await f.locator('#recevoir52Validate').click();await phase(f,'alternative');
 if(touch)await p.p.setViewportSize({width,height});
 await f.locator('#recevoir52Next').click();await phase(f,'written');expect(await f.locator('#recevoir52View .recevoir52-card p').filter({hasText:/…/u}).innerText()).not.toBe(oldPrompt);
 await expect(f.locator('#recevoir52RuleGrid')).toHaveCount(0);await expect(f.locator('#recevoir52View')).not.toContainText(full(0));
 await f.locator('#recevoir52Answer').fill(full(0));await f.locator('#recevoir52Answer').press('Enter');await phase(f,'result');
 await expect(f.locator('#recevoir52View')).toContainText('1/6 formes différentes retrouvées après apprentissage');await expect(f.locator('#recevoir52View')).toContainText('pas une preuve de maîtrise durable');await checkEvidence(p,before);
 await f.locator('#recevoir52Exit').click();await expect(f.locator('#schoolPanel')).toBeHidden();await f.locator('#noki').click();if(!await f.locator('#recevoir52FromAcademy').isVisible())await f.locator('#workspace49Back').click();await f.locator('#recevoir52FromAcademy').click();await phase(f,'lesson');await expect(f.locator('#recevoir52View')).toContainText('1 forme retrouvée après apprentissage');await checkGrid(f,0);await checkEvidence(p,before);
 }finally{await p.b.close()}
});
test('refus avant grille si exposition non enregistrée',async()=>{
 const p=await setup(chromium,{width:390,height:844},true),f=p.f;
 try{const before=await read(f);await f.locator('#duo11').evaluate(()=>window.__auditGrid.fail(true));await f.locator('#recevoir52FromAcademy').click();await phase(f,'blocked');await expect(f.locator('#recevoir52RuleGrid')).toHaveCount(0);await expect(f.locator('#recevoir52Word')).toHaveCount(0);await expect(f.locator('#recevoir52View')).not.toContainText('recevrai');expect(await read(f)).toEqual(before);await checkEvidence(p,before);}finally{await p.b.close()}
});
