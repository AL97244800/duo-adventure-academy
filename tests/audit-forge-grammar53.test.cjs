'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const oracle=require('./fixtures/conjugaison-reference-38.json');
const ctx={window:{}};
vm.runInNewContext(fs.readFileSync(require.resolve('../modules/lumea/school.js'),'utf8'),ctx);
const school=ctx.window.AcademySchool;
const Jan=require('../modules/lumea/adaptive/jan15.js');
const Grammar=require('../modules/lumea/adaptive/forge-grammar53.js');
const jan=Jan.buildAcademy(school);
const model=Grammar.build(school,jan);
const verbs=['cueillir','tenir','voir','recevoir'];
const persons=['je','tu','il','nous','vous','ils'];
const prior=Object.keys(oracle.forms).filter(id=>verbs.includes(id.split('|')[0]));
const whole=card=>card.segments.map(x=>x.text).join('');
const groupExpected=new Map();
for(const id of Object.keys(oracle.forms)){
 const group=id.split('|').slice(0,2).join('|');
 groupExpected.set(group,(groupExpected.get(group)||0)+1);
}
test('D53 independent corpus: group counts and every lesson answer, 196 urgent and 1297 present',()=>{
 assert.equal(prior.length,196);assert.equal(groupExpected.size,323);
 assert.equal(model.cards.length,1297);
 assert.deepEqual(Array.from(model.cards,c=>c.id).sort(),Object.keys(oracle.forms).sort());
 for(const [key,count] of groupExpected.entries()){
  const [verb,tense]=key.split('|');const g=model.group(verb,tense);
  assert.ok(g,key);assert.equal(g.cards.length,count,key);
  assert.equal(new Set(g.cards.map(c=>c.id)).size,count,key);
  assert.deepEqual(Array.from(g.cards,c=>c.id),Array.from({length:count},(_,i)=>key+'|'+i),key);
  for(const c of g.cards){
   const l=model.lesson(c.id);
   assert.ok(l,c.id);assert.equal(l.answer,oracle.forms[c.id],c.id);
   assert.equal(whole(l),l.answer,c.id);
   assert.ok(model.evaluate(c.id,oracle.forms[c.id]).ok,c.id);
  }
 }
 for(const v of ['être','avoir','placer','envoyer','jeter','appeler'])for(const t of ['passé simple','plus-que-parfait'])assert.ok(!model.group(v,t),v+' '+t);
 assert.ok(!model.group('pouvoir','impératif présent'));
});
const stems={
 cueillir:{present:['cueill','cueill','cueill','cueill','cueill','cueill'],imp:'cueill',future:'cueiller',ps:'cueill',pp:'cueilli',ppr:'cueill',presentEnd:['e','es','e','ons','ez','ent'],psEnds:['is','is','it','îmes','îtes','irent']},
 tenir:{present:['tien','tien','tien','ten','ten','tienn'],imp:'ten',future:'tiendr',ps:'t',pp:'tenu',ppr:'ten',presentEnd:['s','s','t','ons','ez','ent'],psEnds:['ins','ins','int','înmes','întes','inrent']},
 voir:{present:['voi','voi','voi','voy','voy','voi'],imp:'voy',future:'verr',ps:'v',pp:'vu',ppr:'voy',presentEnd:['s','s','t','ons','ez','ent'],psEnds:['is','is','it','îmes','îtes','irent']},
 recevoir:{present:['reçoi','reçoi','reçoi','recev','recev','reçoiv'],imp:'recev',future:'recevr',ps:'reç',pp:'reçu',ppr:'recev',presentEnd:['s','s','t','ons','ez','ent'],psEnds:['us','us','ut','ûmes','ûtes','urent']}
};
const imparfait=['ais','ais','ait','ions','iez','aient'],futur=['ai','as','a','ons','ez','ont'];
const auxPres=['ai','as','a','avons','avez','ont'],auxImp=['avais','avais','avait','avions','aviez','avaient'];
const components=c=>Object.fromEntries(c.segments.filter(s=>s.kind!=='space').map(s=>[s.kind,s.text]));
test('D53 independently reviewed 196 urgent constructions (all people and category exceptions)',()=>{
 for(const id of prior){
  const [verb,tense,index]=id.split('|'),i=+index,s=stems[verb],c=model.lesson(id),p=components(c);
  assert.equal(whole(c),oracle.forms[id],id);
  if(['indicatif présent','imparfait','futur simple','conditionnel présent','passé simple','impératif présent'].includes(tense)){
   let rad,end;
   if(tense==='indicatif présent'){rad=s.present[i];end=s.presentEnd[i]}
   if(tense==='imparfait'){rad=s.imp;end=imparfait[i]}
   if(tense==='futur simple'){rad=s.future;end=futur[i]}
   if(tense==='conditionnel présent'){rad=s.future;end=imparfait[i]}
   if(tense==='passé simple'){rad=s.ps;end=s.psEnds[i]}
   if(tense==='impératif présent'){const k=[1,3,4][i];rad=s.present[k];end=verb==='cueillir'&&i===0?'e':s.presentEnd[k];assert.ok(!p.subject,id+' impératif sans pronom écrit')}
   assert.equal(p.radical,rad,id+' radical');assert.equal(p.ending,end,id+' terminaison');
  }else if(['passé composé','plus-que-parfait','infinitif passé'].includes(tense)){
   assert.equal(p.auxiliary,tense==='passé composé'?auxPres[i]:tense==='plus-que-parfait'?auxImp[i]:'avoir',id);
   assert.equal(p.participle,s.pp,id);
  }else if(tense==='participe présent'){
   assert.equal(p.radical,s.ppr,id);assert.equal(p.ending,'ant',id);
  }else if(tense==='participe passé'){assert.equal(p.participle,s.pp,id)}
  if(/^(infinitif|participe)/u.test(tense))assert.ok(!p.subject,id+' non personnelle sans sujet'),assert.equal(model.group(verb,tense).cards.length,1,id);
 }
});
test('D53 agreement and independently attested variants',()=>{
 for(const v of ['aller','naître'])for(const t of ['passé composé','plus-que-parfait'])for(let i=0;i<6;i++){
  const id=v+'|'+t+'|'+i,c=model.lesson(id),p=components(c);
  assert.match(p.auxiliary,/^(?:suis|es|est|sommes|êtes|sont|étais|était|étions|étiez|étaient)$/u,id);
  assert.equal(p.participle,(v==='aller'?'allé':'né')+(i>=3?'s':''),id);
  if([0,1,3,4].includes(i)){const alt=oracle.forms[id].replace(/(allé|né)(s?)$/u,'$1e$2');assert.ok(model.evaluate(id,alt).ok,id+' féminin possible');}
 }
 for(const [id,variant] of [['pouvoir|indicatif présent|0','je puis'],['vouloir|impératif présent|0','veux'],['naître|infinitif présent|0','naitre'],['naître|futur simple|0','je naitrai']])assert.ok(model.evaluate(id,variant).ok,id+' variante attestée');
 for(const [id,wrong] of [['recevoir|passé simple|3','nous reçumes'],['voir|futur simple|1','tu veras'],['cueillir|futur simple|0','je cueillirai'],['tenir|imparfait|3','nous tienions'],['tenir|passé composé|0','j’ai tenus'],['cueillir|impératif présent|0','cueilles'],['tenir|impératif présent|0','tu tiens']])assert.ok(!model.evaluate(id,wrong).ok,id+' forme erronée');
});

test('D53 grammar activity safety, every urgent written task',()=>{
 for(const id of prior){
  const [v,t,n]=id.split('|');
  for(const variant of [0,1,2]){
   const a=model.activity(id,'immediate',{variant});
   assert.ok(a && a.cardId===id,id);
   assert.equal(typeof a.prompt,'string',id);assert.equal(typeof a.consigne,'string',id);
   const normalize=x=>x.normalize('NFC').toLowerCase().replace(/[’‘]/g,"'");
   const answer=normalize(oracle.forms[id]);
   const visible=normalize(a.prompt+' '+a.consigne);
   const target=new RegExp('(^|[^\\p{L}])'+answer+'(?=$|[^\\p{L}])','u');
   // An isolated complete spelling in prompt is a model / answer leak, not a
   // written recall. The infinitive case needs an explicit other clue.
   if(t!=='infinitif présent')assert.ok(!target.test(visible),id+' no exact answer in clue');
   if(t==='infinitif présent'){
    assert.ok(a.recognitionOnly===true,id+' recognition separated from autonomous writing');
    assert.ok(!target.test(visible),id+' no infinitive spelling visible');
   }
   if(a.exposedCardIds)for(const exposed of a.exposedCardIds)assert.ok(oracle.forms[exposed],id+' canonical exposed ID');
  }
 }
});

test('D53 delayed contexts are distinct from immediate and no autonomous claim from recognition',()=>{
 for(const id of Object.keys(oracle.forms)){
  let now=[],later=[];
  for(const variant of [0,1,2]){
   const a=model.activity(id,'immediate',{variant}),b=model.activity(id,'nextDay',{variant});
   assert.ok(a && b,id);
   now.push(a.prompt);later.push(b.prompt);
   assert.equal(a.assisted,true,id);
   assert.equal(b.laterOnly,true,id);
   if(id.split('|')[1]==='infinitif présent')assert.equal(b.assisted,true,id);
  }
  for(const q of later)assert.ok(!now.includes(q),id+' deferred prompt repeats immediate context');
 }
});
test('D53 visible homographs are conservatively marked, including out-of-program forms',()=>{
 const pc=model.lesson('cueillir|passé composé|0');
 for(const id of ['cueillir|passé composé|0','cueillir|participe passé|0','avoir|indicatif présent|0','avoir|infinitif présent|0'])assert.ok(pc.exposedCardIds.includes(id),id);
 const p=model.lesson('tenir|indicatif présent|1');assert.ok(p.exposedCardIds.includes('tenir|impératif présent|0'));
 const r=model.activity('cueillir|infinitif présent|0','immediate',{variant:0});
 for(const id of ['cueillir|indicatif présent|0','cueillir|impératif présent|0'])assert.ok(r.exposedCardIds.includes(id),id);
});
