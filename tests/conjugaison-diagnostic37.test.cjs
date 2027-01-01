const test=require('node:test'),assert=require('node:assert/strict');
global.window=global;require('../modules/lumea/school.js');
const Jan=require('../modules/lumea/adaptive/jan15'),Study=require('../modules/lumea/adaptive/study-content'),Diagnostic=require('../modules/lumea/adaptive/diagnostic37');
const d=Diagnostic.build(AcademySchool,Jan,Study),old=Jan.buildAcademy(AcademySchool),priority=AcademySchool.cards.filter(c=>Jan.VERBS.includes(c.verb));
test('D37 : toutes les 196 formes prioritaires et les 1297 formes du catalogue conservent le verdict exact',()=>{
 assert.equal(priority.length,196);
 const all=AcademySchool.cards.filter(c=>c.verb); assert.equal(all.length,1297);
 for(const c of all){
  for(const a of [c.a,'  '+c.a.toUpperCase().replace(/’/g,"'")+'  ']){
   assert.deepEqual(d.classify(c.id,a),{ok:true,rule:null,category:null,feedback:null},c.id);
  }
  for(const a of ['?','élève-fictif-sans-rapport',c.a.slice(1)]){
   const f=d.classify(c.id,a),g=old.classify(c.id,a); assert.deepEqual([f.ok,f.rule],[g.ok,g.rule],c.id);
  }
 }
 for(const [id,a] of [['pouvoir|indicatif présent|0','je puis'],['vouloir|impératif présent|0','veux'],['naître|passé composé|0','je suis née']])assert.equal(d.classify(id,a).ok,true);
});
const cases=[
 ['cueillir|futur simple|0','je cueillirai','radical'],
 ['voir|imparfait|3','nous voions','radical'],
 ['tenir|futur simple|0','je tenderai','a-revoir'],
 ['tenir|indicatif présent|0','je tienss','a-revoir'],
 ['voir|imparfait|3','nous voyiez','terminaison'],
 ['cueillir|indicatif présent|3','nous cueillez','terminaison'],
 ['recevoir|passé composé|0','je suis reçu','auxiliaire'],
 ['recevoir|passé composé|0',"j'suis reçu",'a-revoir'],
 ['tenir|infinitif passé|0','être tenu','auxiliaire'],
 ['voir|plus-que-parfait|4','vous étiez vu','auxiliaire'],
 ['tenir|passé composé|0',"j'ai tenir",'participe-passe'],
 ['cueillir|passé composé|4','vous avez reçu','participe-passe'],
 ['voir|infinitif passé|0','avoir voyant','participe-passe'],
 ['recevoir|passé composé|0',"j’ai reçus",'accord'],
 ['cueillir|participe passé|0','cueillie','accord'],
 ['tenir|participe passé|0','tenues','accord'],
 ['recevoir|participe passé|0','recu','accent'],
 ['tenir|passé simple|3','nous tinmes','accent'],
 ['recevoir|passé simple|3','nous recumes','accent'],
 ['tenir|passé simple|0','je tiens','temps'],
 ['voir|indicatif présent|3','vous voyez','personne'],
 ['tenir|indicatif présent|0','tiens','presentation'],
 ['cueillir|impératif présent|0','tu cueille','pronom'],
 ['tenir|passé composé|0','je ai tenu','pronom'],
 ['tenir|indicatif présent|2','elle tient','presentation'],
 ['voir|indicatif présent|5','elles voient','presentation'],
 ['tenir|indicatif présent|0','je je tiens','presentation'],
 ['tenir|indicatif présent|0','je tiens.','presentation'],
 ['recevoir|passé composé|0','tu es reçue','a-revoir'],
 ['tenir|passé composé|0','je suis tenir','a-revoir'],
 ['tenir|passé simple|0','tu tenais','a-revoir'],
 ['voir|passé simple|0','tu avais vu','a-revoir'],
 ['recevoir|indicatif présent|0','ils reçoivent','personne'],
 ['cueillir|futur simple|0','bonjour','a-revoir'],
 ['voir|imparfait|3','nous avons cru','a-revoir'],
 ['tenir|passé composé|0','*personne-fictive*','a-revoir']
];
test('D37 : observations sur les quatre verbes, tous les types et ambiguïtés',()=>{
 for(const [id,a,c] of cases){
  const r=d.classify(id,a);
  assert.equal(r.ok,false,id+' / '+a);assert.equal(r.category,c,id+' / '+a);assert.equal(r.rule,old.classify(id,a).rule);
  assert.match(r.feedback,/Forme attendue :/);assert.ok(r.feedback.length<300);
 }
 assert.deepEqual(new Set(cases.map(x=>x[2])),new Set(Diagnostic.CATEGORIES));
 assert.match(d.classify('recevoir|passé composé|0',"j’ai reçus").feedback,/aucun complément d’objet direct/);
});
test('D37 : aucun texte brut conservé ni retourné, entrée invalide échoue sans crédit',()=>{
 const id='tenir|indicatif présent|0',sentinel='ZZPROFILFICTIF123';
 for(const a of [null,undefined,123,{},[],sentinel,'x'.repeat(257),'je tiens\u0000','je tiens\u202e','je tiens\uDC00']){
  const r=d.classify(id,a);assert.equal(r.ok,false);assert.equal(r.category,'a-revoir');assert.equal(JSON.stringify(r).includes(sentinel),false);assert.equal(Object.isFrozen(r),true);
 }
 assert.deepEqual(d.classify('__proto__','je tiens'),{ok:false,rule:'a-revoir',category:'a-revoir',feedback:'Compare la consigne à la forme attendue : plusieurs explications restent possibles.'});
 assert.equal(d.classify(id,'JE TIENS').feedback,null);
 assert.throws(()=>Diagnostic.build(AcademySchool,null,Study));
});
test('D37 : la règle historique nettoyée reste lisible par les journaux antérieurs',()=>{
 const id='cueillir|futur simple|0',r=d.classify(id,'je cueillirai');
 const events=old.record({cardId:id,day:'2027-01-01',ok:r.ok,assisted:false,rule:r.rule});
 assert.equal(r.category,'radical');assert.deepEqual(old.clean(events),events);assert.equal(events[0].rule,'a-revoir');
 assert.equal(Object.keys(events[0]).includes('feedback'),false);
});
