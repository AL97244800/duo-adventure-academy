'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={window:{}};vm.runInNewContext(fs.readFileSync(require('node:path').resolve(__dirname,'../modules/lumea/school.js'),'utf8'),context);
const School=context.window.AcademySchool,J=require('../modules/lumea/adaptive/jan15.js'),T=require('../modules/lumea/adaptive/time-usage38.js'),B=T.build(School,J);
const cards=new Map(School.cards.map(c=>[c.id,c]));
test('24 exercices originaux, six axes avec quatre verbes, résultats séparés des fiches',()=>{
 assert.equal(B.lessons.length,6);assert.equal(B.questions.length,24);
 assert.equal(new Set(B.questions.map(q=>q.id)).size,24);
 assert.equal(new Set(B.questions.map(q=>q.sentence)).size,24);
 for(const l of B.lessons){assert.equal(B.questions.filter(q=>q.lessonId===l.id).length,4);assert.equal(l.examples.length,2);}
 for(const verb of ['cueillir','tenir','voir','recevoir'])assert.equal(B.questions.filter(q=>q.verb===verb).length,6);
 for(const q of B.questions){
  assert.ok(Object.isFrozen(q));
  assert.equal(q.sentence.split('___').length,2);
  assert.equal(Object.hasOwn(q,'answer'),false);
  assert.equal(Object.hasOwn(q,'accepted'),false);
  assert.equal(Object.hasOwn(q,'explanation'),false);
  assert.ok(B.correction(q.id).explanation.length>20);
 }
});
test('les 25 alternatives sont strictement issues du corpus et exactes',()=>{
 let n=0;
 for(const q of B.questions){for(const a of B.correction(q.id).alternatives){
  n++;assert.equal(cards.get(a.cardId).a,a.subject+a.form,a.cardId);
  assert.equal(B.classify(q.id,a.tense,a.form).ok,true,q.id);
  assert.equal(B.classify(q.id,a.tense,a.subject+a.form).rule,'pronom',q.id);
  assert.equal(B.classify(q.id,a.tense,a.form.toUpperCase()).ok,true,q.id);
 }}
 assert.equal(n,25);
});
test('temps choisi et forme sont évalués séparément ; aucune forme du mauvais temps ne valide',()=>{
 const id='d38-rel-03';
 assert.deepEqual(B.classify(id,'imparfait','voyions'),{ok:false,tenseOk:false,formOk:null,rule:'usage-du-temps'});
 const wrong=B.classify(id,'passé simple','voyions');assert.equal(wrong.tenseOk,true);assert.equal(wrong.formOk,false);
 assert.equal(B.classify(id,'passé simple','vîmes').ok,true);
 assert.equal(B.classify(id,'passé simple','vimes').ok,false);
 assert.equal(B.classify('d38-tra-02','passé simple','tînmes').ok,true);
 assert.equal(B.classify('d38-tra-02','passé simple','tinmes').ok,false);
 assert.equal(B.classify('d38-tra-03','passé composé','ont vu').ok,true);
 assert.equal(B.classify('d38-tra-03','passé composé','ont vus').ok,false);
});
test('sans contrainte de genre, passé simple et passé composé sont acceptés',()=>{
 const id='d38-reg-01';
 assert.equal(B.classify(id,'passé simple','cueillit').ok,true);
 assert.equal(B.classify(id,'passé composé','a cueilli').ok,true);
 assert.equal(B.classify(id,'passé simple','a cueilli').ok,false);
 assert.equal(B.classify(id,'passé composé','cueillit').ok,false);
 assert.equal(B.correction(id).alternatives.length,2);
 assert.equal(B.classify('d38-reg-03','passé composé','avez vu').tenseOk,false);
 assert.equal(B.classify('d38-reg-04','passé simple','reçut').tenseOk,false);
});
test('antériorité, postériorité et futur / hypothèse : correction du choix, pas seulement la forme',()=>{
 assert.equal(B.classify('d38-ant-01','plus-que-parfait','avaient cueilli').ok,true);
 assert.equal(B.classify('d38-ant-04','passé simple','reçûtes').ok,true);
 assert.equal(B.classify('d38-ant-04','plus-que-parfait','aviez reçu').tenseOk,false);
 assert.equal(B.classify('d38-hyp-01','futur simple','cueillerons').ok,true);
 assert.equal(B.classify('d38-hyp-02','conditionnel présent','tiendraient').ok,true);
 assert.equal(B.classify('d38-hyp-03','futur simple','verrez').ok,true);
 assert.equal(B.classify('d38-hyp-04','conditionnel présent','recevrait').ok,true);
});
test('entrées inattendues refusées et activité écrite hors score',()=>{
 assert.equal(B.get('fake'),null);assert.equal(B.correction('fake'),null);
 assert.equal(B.classify('fake','imparfait','tenait').ok,false);
 for(const invalid of [null,12,'',[],{},'vîmes\n','x'.repeat(257)])assert.equal(B.classify('d38-rel-03','passé simple',invalid).ok,false);
 assert.equal(B.writing.parentRubric.length,4);assert.match(B.writing.assessment,/aucun score automatique/);
 assert.equal(B.classify(B.writing.id,'imparfait','texte possible').ok,false);
 assert.equal(B.correction(B.writing.id),null);
});
test('UMD sans stockage, ni état externe',()=>{
 const src=fs.readFileSync(require.resolve('../modules/lumea/adaptive/time-usage38.js'),'utf8');
 const c={};vm.runInNewContext(src,c);
 const b=c.AcademyTimeUsage38.build(School,J);
 assert.equal(b.questions.length,24);
 assert.equal(b.classify('d38-tra-04','futur simple','recevrez').ok,true);
 assert.deepEqual(Object.keys(b).sort(),['classify','correction','get','lessons','questions','writing']);
});

test('D42 — relecture indépendante : les 25 couples temps/formes attendus correspondent au contexte et à la référence Académie',()=>{
 // Matrice des cibles relue contre les consignes, et non dérivée du
 // corrigé du module ou du catalogue du jeu.
 const targets={
  'd38-disc-01':['cueillir|indicatif présent|3'],
  'd38-disc-02':['tenir|indicatif présent|4'],
  'd38-disc-03':['voir|passé composé|5'],
  'd38-disc-04':['recevoir|passé composé|2'],
  'd38-rel-01':['cueillir|imparfait|2'],
  'd38-rel-02':['tenir|imparfait|2'],
  'd38-rel-03':['voir|passé simple|3'],
  'd38-rel-04':['recevoir|passé simple|5'],
  'd38-reg-01':['cueillir|passé composé|2','cueillir|passé simple|2'],
  'd38-reg-02':['tenir|passé composé|3'],
  'd38-reg-03':['voir|passé simple|4'],
  'd38-reg-04':['recevoir|passé composé|2'],
  'd38-ant-01':['cueillir|plus-que-parfait|5'],
  'd38-ant-02':['tenir|plus-que-parfait|3'],
  'd38-ant-03':['voir|plus-que-parfait|2'],
  'd38-ant-04':['recevoir|passé simple|4'],
  'd38-hyp-01':['cueillir|futur simple|3'],
  'd38-hyp-02':['tenir|conditionnel présent|5'],
  'd38-hyp-03':['voir|futur simple|4'],
  'd38-hyp-04':['recevoir|conditionnel présent|2'],
  'd38-tra-01':['cueillir|indicatif présent|4'],
  'd38-tra-02':['tenir|passé simple|3'],
  'd38-tra-03':['voir|passé composé|5'],
  'd38-tra-04':['recevoir|futur simple|4']
 };
 const ref=require('./fixtures/conjugaison-reference-38.json').forms;
 assert.deepEqual(B.questions.map(q=>q.id).sort(),Object.keys(targets).sort());
 let validated=0;
 for(const [id,cardIds] of Object.entries(targets)){
  const q=B.get(id),alternatives=B.correction(id).alternatives;
  assert.deepEqual(alternatives.map(a=>a.cardId).sort(),cardIds.slice().sort(),id);
  for(const cardId of cardIds){
   const [verb,tense,person]=cardId.split('|');
   const subject=['je ','tu ','il ','nous ','vous ','ils '][Number(person)];
   assert.equal(q.verb,verb,id);
   assert.ok(ref[cardId].startsWith(subject),id);
   const form=ref[cardId].slice(subject.length);
   assert.ok(q.sentence.toLowerCase().includes(subject+'___'),id);
   assert.equal(B.classify(id,tense,form).ok,true,id);
   assert.equal(alternatives.find(a=>a.cardId===cardId).form,form,id);
   validated++;
  }
  for(const tense of q.choices.filter(t=>!cardIds.some(cardId=>cardId.split('|')[1]===t))){
   const [verb,,person]=cardIds[0].split('|');
   const form=ref[[verb,tense,person].join('|')].replace(/^(je |tu |il |nous |vous |ils |j[’'])/,'');
   assert.equal(B.classify(id,tense,form).tenseOk,false,id);
  }
 }
 assert.equal(validated,25);
 assert.doesNotMatch(B.writing.parentRubric[0],/trois événements/);
 assert.match(B.writing.parentRubric[0],/décor ou l’habitude.*fait antérieur/);
});
