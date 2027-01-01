'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
global.window=global;require('../modules/lumea/school.js');
const Jan=require('../modules/lumea/adaptive/jan15');
const Study=require('../modules/lumea/adaptive/study-content');
const Diagnostic=require('../modules/lumea/adaptive/diagnostic37');
const DiagState=require('../modules/lumea/adaptive/diagnostic-state42');
const Rewards=require('../modules/lumea/adaptive/reward-policy');
const Memory=require('../modules/lumea/adaptive/study-memory');
const oracle=require('./fixtures/conjugaison-reference-38.json');
const diag=Diagnostic.build(AcademySchool,Jan,Study),state=DiagState.build(AcademySchool,Jan);
const catalogue=Jan.buildAcademy(AcademySchool),memory=Memory.build(AcademySchool);
const DAY='2027-01-02';
const cases=[
 ['cueillir|futur simple|0','je cueillirai','je cueillerai','radical'],
 ['voir|imparfait|3','nous voions','nous voyions','radical'],
 ['cueillir|indicatif présent|3','nous cueillez','nous cueillons','terminaison'],
 ['tenir|passé simple|3','nous tinmes','nous tînmes','accent'],
 ['recevoir|participe passé|0','recu','reçu','accent'],
 ['recevoir|passé composé|0','je suis reçu','j’ai reçu','auxiliaire'],
 ['tenir|infinitif passé|0','être tenu','avoir tenu','auxiliaire'],
 ['tenir|passé composé|0','j’ai tenir','j’ai tenu','participe-passe'],
 ['recevoir|passé composé|0','j’ai reçus','j’ai reçu','accord'],
 ['tenir|indicatif présent|0','tiens','je tiens','presentation'],
 ['cueillir|impératif présent|0','tu cueille','cueille','pronom'],
 ['tenir|indicatif présent|0','je je tiens','je tiens','presentation'],
 ['tenir|passé simple|0','je tiens','je tins','temps'],
 ['voir|indicatif présent|3','vous voyez','nous voyons','personne'],
 ['voir|passé simple|0','tu avais vu','je vis','a-revoir'],
 ['tenir|passé composé|0','je suis tenir','j’ai tenu','a-revoir'],
 ['voir|imparfait|3','nous avons cru','nous voyions','a-revoir']
];
test('D47 audit : 196 cibles de l’oracle D38, catégories exactes ou indéterminées, aucune réponse libre retournée',()=>{
 const priority=Object.entries(oracle.forms).filter(([id])=>Jan.VERBS.includes(id.split('|')[0]));
 assert.equal(priority.length,196);
 for(const [id,target] of priority){
  assert.equal(diag.classify(id,target).ok,true,id);
  assert.equal(diag.classify(id,'  '+target.toUpperCase().replace(/’/g,"'")+'  ').ok,true,id);
  assert.equal(diag.classify(id,target.normalize('NFD')).ok,true,id)
 }
 for(const [id,submitted,target,category] of cases){
  assert.equal(oracle.forms[id],target,id);
  const observed=diag.classify(id,submitted);
  assert.equal(observed.ok,false,id+' / '+submitted);
  assert.equal(observed.category,category,id+' / '+submitted);
  assert.equal(observed.rule,catalogue.classify(id,submitted).rule)
 }
 for(const [id,value] of [['pouvoir|indicatif présent|0','je puis'],['vouloir|impératif présent|0','veux'],['naître|passé composé|0','je suis née']])assert.equal(diag.classify(id,value).ok,true)
 const arbitrary='ZZ_FICTIF_D47_<img src=x onerror=alert(1)>';
 const observed=diag.classify('tenir|passé composé|0',arbitrary);
 assert.equal(observed.ok,false);assert.equal(observed.category,'a-revoir');assert.equal(JSON.stringify(observed).includes(arbitrary),false);
});
test('D47 audit : catégories ne constituent pas une maîtrise ; seuls jours distincts et IDs, pas la production',()=>{
 let raw=null;
 const id='recevoir|passé composé|0',attempt='je suis reçu',observed=diag.classify(id,attempt);
 raw=state.observe(raw,id,observed.category,DAY);raw=state.observe(raw,id,observed.category,DAY);
 assert.deepEqual(raw.forms[id].auxiliaire,{days:1,lastDay:DAY});
 raw=state.observe(raw,id,observed.category,'2027-01-03');assert.equal(raw.forms[id].auxiliaire.days,2);
 assert.equal(JSON.stringify(raw).includes(attempt),false);
 const e=catalogue.record({cardId:id,day:DAY,ok:false,assisted:false,rule:observed.rule});
 assert.equal(JSON.stringify(e).includes(attempt),false);assert.equal(e[0].outcome,'error');
 const at=Date.parse(DAY+'T12:00:00Z'),mem=memory.observe({cardIds:[id],now:at,day:DAY});
 assert.equal(memory.recentExposure({state:mem,cardId:id,now:at+100}),true);
 assert.equal(JSON.stringify(mem).includes(attempt),false)
});
test('D47 audit : pas de révélation forcée, correction volontaire et répétition ne gonflent pas D34',()=>{
 let h={};
 for(let i=0;i<3;i++){const r=Rewards.answer({history:h,day:DAY,correct:false,autoExplain:false});assert.equal(r.state.help,'none');assert.equal(r.coins,0);h={reward34:r.state}}
 h={reward34:Rewards.help(h,DAY,'explanation')};
 const correction=Rewards.answer({history:h,day:DAY,correct:true,assisted:true,autoExplain:false});assert.equal(correction.tier,'correction');assert.equal(correction.autonomous,false);assert.deepEqual([correction.points,correction.coins],[2,1]);
 const repeat=Rewards.answer({history:{reward34:correction.state},day:DAY,correct:true,autoExplain:false});
 assert.equal(repeat.autonomous,false);assert.deepEqual([repeat.points,repeat.coins],[0,0]);
 const later=Rewards.answer({history:{reward34:repeat.state},day:'2027-01-03',correct:true,autoExplain:false});
 assert.equal(later.autonomous,true);assert.deepEqual([later.points,later.coins],[8,2]);
 assert.deepEqual([later.state.points,later.state.coins],[10,3]);
});
