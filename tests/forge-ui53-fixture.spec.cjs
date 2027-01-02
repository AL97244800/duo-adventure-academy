const {test,expect,webkit}=require('@playwright/test');
const fs=require('node:fs');const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../modules/ui/forge53.js'),'utf8');
const fixture=()=>{ // Explicit grammar model fixture, independent of production catalogue.
 const s=(kind,text,label)=>({kind,text,label});const subj=p=>[s('subject',p),s('space',' ')];
 const cards=[];
 const card=(verb,tense,i,pronoun,seg,gridLabel,gridValue,gridKind,rule,recognitionOnly=false)=>{
  const id=[verb,tense,i].join('|'),answer=seg.map(x=>x.text).join('');
  cards.push({id,cardId:id,verb,tense,pronoun,person:gridLabel,answer,segments:seg,gridLabel,gridValue,gridKind,rule,exposedCardIds:[id],recognitionOnly});
 };
 ['je','tu','il','nous','vous','ils'].forEach((p,i)=>{const end=['ai','as','a','ons','ez','ont'][i];card('recevoir','futur simple',i,p,[...subj(p),s('radical','recevr'),s('ending',end)],p,'-'+end,'ending','Même radical recevr-')});
 ['je','tu','il','nous','vous','ils'].forEach((p,i)=>{const start=i===0?[s('subject',"j’")]:subj(p);const aux=['ai','as','a','avons','avez','ont'][i];card('tenir','passé composé',i,p,[...start,s('auxiliary',aux),s('space',' '),s('participle','tenu')],p,aux,'auxiliary','Avoir au présent, puis tenu.')});
 ['tu','nous','vous'].forEach((p,i)=>{const radical=['cueill','cueill','cueill'][i],end=['e','ons','ez'][i];card('cueillir','impératif présent',i,'',[s('radical',radical),s('ending',end)],p,'-'+end,'ending','À l’impératif, pas de sujet écrit.')});
 card('voir','infinitif présent',0,'',[s('form','voir')],'infinitif','voir','form','Sans personne, forme non conjuguée.',true);
 card('voir','participe passé',0,'',[s('participle','vu')],'participe','vu','participle','Participe irrégulier.');
 const groups=[...new Set(cards.map(c=>[c.verb,c.tense].join('|')))].map(key=>{const [verb,tense]=key.split('|');return {verb,tense,title:'La règle',rule:'La règle',cards:cards.filter(c=>c.id.startsWith(key+'|'))}});
 const get=id=>cards.find(c=>c.id===id);const group=id=>groups.find(g=>g.cards.some(c=>c.id===id));const model={cards,group,lesson:get,alternative:get,
 activity(id,stage,{variant}){const c=get(id),base={cardId:id,prompt:variant?'Un nouveau contexte.':'Un premier contexte.',consigne:'Écris la forme demandée.',exposedCardIds:[]};
   if(stage==='recognize'){const kind=c.gridKind,idx=c.segments.findIndex(seg=>seg.kind===kind);if(idx<0)return null;const target=c.segments[idx].text;return {...base,prompt:'Choisis le morceau.',options:['intrus',target],target,segmentKind:kind,segments:c.segments.map((seg,i)=>i===idx?{...seg,text:'?'}:seg)}}
   if(stage==='immediate')return {...base,recognitionOnly:c.recognitionOnly,prompt:c.recognitionOnly?'Quel est l’infinitif de « je vois » ?':base.prompt,exposedCardIds:c.recognitionOnly?['recevoir|futur simple|0']:[]};
   return null;
 },evaluate(id,response){return {ok:get(id).answer===response}}};
 window.__f={cards,groups,persisted:[],observed:[],denied:false,observeDenied:false,profile:'A',exits:0};let panel=document.querySelector('#schoolPanel');
 window.__f.ui=AcademyForgeUI53.mount({panel,model,persist:(ids,id)=>{window.__f.persisted.push({ids,id});return !window.__f.denied},canOpen:()=>true,exit:()=>window.__f.exits++,sessionKey:()=>window.__f.profile,observe:payload=>{window.__f.observed.push(payload);return !window.__f.observeDenied}});
};
const ids={future:'recevoir|futur simple|0',compound:'tenir|passé composé|0',imperative:'cueillir|impératif présent|0',infinitive:'voir|infinitif présent|0',participle:'voir|participe passé|0'};
async function setup(browser,width,height){
 const cx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1}),page=await cx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setContent('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;color:white;background:#122c38;font-family:system-ui}#duo11{position:fixed;inset:0}#schoolPanel{position:absolute;inset:0;box-sizing:border-box;display:flex;align-items:center;justify-content:center;overflow:hidden}#duo11 button{font-family:inherit}</style><main id="duo11"><div id="schoolPanel"><section>Académie</section></div></main>');
 await page.addScriptTag({content:src});await page.evaluate(fixture);return {cx,page,errors}
}
const open=(p,id)=>p.evaluate(id=>window.__f.ui.open(id),id);
const phase=(p,name)=>expect(p.locator('#recevoir52View')).toHaveAttribute('data-phase',name);
async function hit(p,selector){const loc=p.locator(selector);await expect(loc).toBeVisible(); const rect=await loc.evaluate(e=>{const r=e.getBoundingClientRect();return {h:r.height,w:r.width,top:r.top,bottom:r.bottom,view:innerHeight,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),overflow:document.documentElement.scrollWidth>innerWidth+1}});expect(rect.h).toBeGreaterThanOrEqual(44);expect(rect.top).toBeGreaterThanOrEqual(-1);expect(rect.bottom).toBeLessThanOrEqual(rect.view+1);expect(rect.hit).toBe(true);expect(rect.overflow).toBe(false)}
async function walk(p,id){
 const c=await p.evaluate(id=>window.__f.cards.find(c=>c.id===id),id);await phase(p,'lesson');
 await expect(p.locator('#recevoir52Word')).toHaveAttribute('aria-label',c.answer);
 await p.locator('#recevoir52Next').click();await phase(p,'forge');
 await p.locator('#recevoir52Ending-1').click();const parts=c.segments.filter(s=>s.kind!=='space'&&s.text!=='');
 if(parts.length>1){await phase(p,'assembly');for(const part of parts){const tile=p.locator('.recevoir52-assembly-choice:not(:disabled)').filter({hasText:part.text}).filter({hasText:new RegExp('^'+part.text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')});await tile.first().click()}}
 await phase(p,'joined');await p.locator('#recevoir52Next').click();await phase(p,'written');
 await expect(p.locator('#recevoir52RuleGrid')).toHaveCount(0);await expect(p.locator('#recevoir52Word')).toHaveCount(0);await expect(p.locator('.recevoir52-assembly-choice')).toHaveCount(0);return c
}
for(const [width,height,id,count] of [[1365,632,ids.future,6],[390,844,ids.compound,6],[320,568,ids.imperative,3],[844,390,ids.infinitive,1],[390,844,ids.participle,1]])test('Forge model fixture '+width+'×'+height+' '+id,async({browser},info)=>{
 const {cx,page:p,errors}=await setup(browser,width,height);expect(await open(p,id)).toBe(true);await phase(p,'lesson');
 expect(await p.locator('#recevoir52RuleGrid button').count()).toBe(count);
 const data=await p.evaluate(id=>window.__f.cards.find(c=>c.id===id),id);
 const commits=await p.evaluate(()=>window.__f.persisted);expect(commits[0].ids.length).toBe(count);
 if(id===ids.compound){await expect(p.locator('.recevoir52-token.recevoir52-auxiliary')).toHaveText('ai');await expect(p.locator('.recevoir52-token.recevoir52-participle')).toHaveText('tenu');const joins=await p.locator('.recevoir52-token-run').first().evaluate(run=>{const [subject,aux]=run.children;const a=subject.getBoundingClientRect(),b=aux.getBoundingClientRect();return {gap:b.left-a.right,text:run.textContent,padding:[getComputedStyle(subject).paddingRight,getComputedStyle(aux).paddingLeft]}});expect(Math.abs(joins.gap)).toBeLessThan(1.1);expect(joins.text).toBe('j’ai');expect(joins.padding).toEqual(['0px','0px'])}
 if(count>1){await p.locator('#recevoir52Person-'+(count-1)).click();await expect(p.locator('#recevoir52Person-'+(count-1))).toHaveAttribute('aria-pressed','true');await p.locator('#recevoir52Person-0').click()}
 await p.screenshot({path:info.outputPath('1-rule.png')});
 const c=await walk(p,id);await expect(p.locator('#recevoir52Answer')).toHaveValue('');
 if(c.recognitionOnly)await expect(p.locator('.recevoir52-title')).not.toContainText('Forge · voir');
 if(width<1000){await p.setViewportSize({width,height:width>height?270:450});await expect.poll(async()=>{return p.locator('#recevoir52Validate').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight+1)},{timeout:2000}).toBe(true)}
 await hit(p,'#recevoir52Answer');await hit(p,'#recevoir52Validate');await p.screenshot({path:info.outputPath('2-written.png')});
 await p.locator('#recevoir52Answer').fill(c.answer);await p.locator('#recevoir52Validate').click();await phase(p,'result');
 const observed=await p.evaluate(()=>window.__f.observed);expect(observed).toEqual([{cardId:id,kind:'written',success:true,attempt:1,assisted:true,variant:0}]);
 await p.locator('#recevoir52Exit').click();expect(await p.locator('#recevoir52View').innerHTML()).toBe('');expect(await open(p,id)).toBe(true);await expect(p.locator('.recevoir52-header')).toContainText('1 forme retrouvée');
 await p.locator('#recevoir52Exit').click();await p.evaluate(()=>{window.__f.profile='B'});expect(await open(p,id)).toBe(true);await expect(p.locator('.recevoir52-header')).not.toContainText('1 forme retrouvée');expect(errors).toEqual([]);await cx.close()
});
test('refus avant affichage, remédiation, sauvegarde écrite refusée',async({browser})=>{
 const {cx,page:p}=await setup(browser,390,844);await p.evaluate(()=>window.__f.denied=true);await open(p,ids.future);await phase(p,'blocked');await expect(p.locator('#recevoir52Word')).toHaveCount(0);await expect(p.locator('#recevoir52RuleGrid')).toHaveCount(0);await p.locator('#recevoir52Exit').click();
 await p.evaluate(()=>window.__f.denied=false);await open(p,ids.future);await walk(p,ids.future);await p.locator('#recevoir52Answer').fill('fausse');await p.locator('#recevoir52Validate').click();await phase(p,'alternative');await expect(p.locator('#recevoir52Word')).toHaveAttribute('aria-label','je recevrai');await p.locator('#recevoir52Next').click();await phase(p,'written');await expect(p.locator('#recevoir52View')).toContainText('Un nouveau contexte.');await expect(p.locator('#recevoir52View')).not.toContainText('recevrai');
 await p.evaluate(()=>window.__f.observeDenied=true);await p.locator('#recevoir52Answer').fill('je recevrai');await p.locator('#recevoir52Validate').click();await phase(p,'blocked');await expect(p.locator('#recevoir52Word')).toHaveCount(0);
 expect(await p.evaluate(()=>window.__f.observed)).toEqual([{cardId:ids.future,kind:'written',success:false,attempt:1,assisted:true,variant:0},{cardId:ids.future,kind:'written',success:true,attempt:2,assisted:true,variant:1}]);await cx.close()
});
test('WebKit paysage clavier réduit modèle composé',async({},info)=>{
 const b=await webkit.launch();const {cx,page:p,errors}=await setup(b,844,390);await open(p,ids.compound);await walk(p,ids.compound);await p.locator('#recevoir52Answer').focus();await p.setViewportSize({width:844,height:270});
 await expect.poll(async()=>{return p.locator('#recevoir52Validate').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight+1)},{timeout:3000}).toBe(true);await hit(p,'#recevoir52Answer');await hit(p,'#recevoir52Validate');await p.screenshot({path:info.outputPath('webkit-keyboard.png')});expect(errors).toEqual([]);await cx.close();await b.close()
});
