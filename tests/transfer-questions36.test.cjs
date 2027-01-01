'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={window:{}};vm.runInNewContext(fs.readFileSync(require('node:path').resolve(__dirname,'../modules/lumea/school.js'),'utf8'),context);
const School=context.window.AcademySchool,J=require('../modules/lumea/adaptive/jan15.js'),T=require('../modules/lumea/adaptive/transfer-questions36.js'),B=T.build(School,J);
const cards=new Map(School.cards.map(c=>[c.id,c]));
const grimoire=require('../modules/lumea/adaptive/study-content.js').build(School);
const program=(verbs,tenses)=>({verbs,tenses,deadline:null,objective:'balanced'});
const visible=q=>[q.cue,q.tense,q.person,q.sentence,q.instruction].join(' ');
const tokens=s=>s.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}]+/gu)||[];
const has=(text,answer)=>tokens(text).some((_,i)=>tokens(answer).every((x,j)=>tokens(text)[i+j]===x));
const qid=(form,v='a')=>'d36v1|'+form+'|'+v;
test('392 questions originales, 196 formes et 48 familles, correction exclusivement issue du corpus',()=>{
 assert.equal(B.questions.length,392);
 assert.equal(new Set(B.questions.map(q=>q.variantId)).size,392);
 assert.equal(new Set(B.questions.map(q=>q.sentence)).size,392);
 assert.equal(new Set(B.questions.map(q=>q.familyId)).size,48);
 assert.equal(new Set(B.questions.map(q=>q.cardId)).size,196);
 for(const q of B.questions){
  assert.ok(Object.isFrozen(q));
  const answer=B.correction(q.variantId),canonical=cards.get(q.cardId).a.replace(/^(?:je |tu |il |nous |vous |ils |j[’'])/iu,'');
  assert.equal(answer,canonical,q.variantId);
  assert.equal(B.classify(q.variantId,answer).ok,true,q.variantId);
  assert.equal(B.classify(q.variantId,answer.toUpperCase()).ok,true,q.variantId);
  assert.equal(q.sentence.split('___').length,2);
  assert.equal(has(visible(q),answer),false,q.variantId);
  assert.notEqual(q.sentence.replace('___',answer).toLowerCase(),grimoire.card(q.cardId).example.toLowerCase(),q.variantId);
  assert.equal(Object.hasOwn(q,'answer'),false);
  assert.notEqual(q.sentence,B.get(qid(q.cardId,q.variant==='a'?'b':'a')).sentence);
 }
});
test('orthographe exacte, personne et temps, sans pronom répété',()=>{
 const tins=qid('tenir|passé simple|0');
 assert.equal(B.classify(tins,'tiens').ok,false);
 assert.equal(B.classify(tins,'je tins').ok,false);
 assert.equal(B.classify(tins,'tins').ok,true);
 assert.equal(B.classify(qid('tenir|passé simple|3'),'tinmes').ok,false);
 assert.equal(B.classify(qid('tenir|passé simple|3'),'tînmes').ok,true);
 assert.equal(B.classify(qid('recevoir|passé simple|4'),'reçutes').ok,false);
 assert.equal(B.classify(qid('recevoir|passé simple|4'),'recûtes').ok,false);
 assert.equal(B.classify(qid('recevoir|passé simple|4'),'reçûtes').ok,true);
 const id=qid('voir|passé composé|0');
 assert.match(B.get(id).sentence,/j[’']___/u);
 assert.equal(B.classify(id,'  ai   vu  ').ok,true);
 assert.equal(B.classify(id,'j’ai vu').ok,false);
 assert.equal(B.classify(id,'ai vus').ok,false);
 assert.equal(B.classify(id,'avais vu').ok,false);
 assert.equal(B.classify(id,'ai\nvu').ok,false);
 assert.equal(B.classify('unknown','ai vu').ok,false);
 assert.equal(B.correction('unknown'),null);
});
test('infinitif non divulgué et structure des formes non personnelles',()=>{
 for(const v of T.VERBS){
  for(const varId of ['a','b']){
   const q=B.get(qid(v+'|infinitif présent|0',varId));
   assert.equal(has(visible(q),v),false);
   const p=cards.get(v+'|indicatif présent|'+(varId==='a'?2:3));
   assert.ok(q.cue.includes(p.a));
  }
  assert.match(B.get(qid(v+'|infinitif passé|0','a')).sentence,/^Après ___ /u);
  assert.match(B.get(qid(v+'|infinitif passé|0','b')).sentence,/d’___ /u);
  assert.match(B.correction(qid(v+'|infinitif passé|0')),/^avoir /u);
  assert.match(B.get(qid(v+'|participe passé|0')).sentence,/ a ___ /u);
  for(let i=0;i<3;i++)assert.match(B.get(qid(v+'|impératif présent|'+i)).sentence,/« ___ /u);
 }
});
test('plan complet équilibré et absence de fuite depuis les énoncés antérieurs',()=>{
 const p=B.plan();assert.equal(p.status,'ready');assert.equal(p.questions.length,24);assert.equal(p.ordered,true);assert.equal(p.formulationNovel,true);
 for(const v of T.VERBS)assert.equal(p.questions.filter(q=>q.verb===v).length,6);
 for(const t of T.TENSES)assert.equal(p.questions.filter(q=>q.tense===t).length,2);
 assert.equal(new Set(p.questions.map(q=>q.cardId)).size,24);
 for(let i=0;i<p.questions.length;i++){
  const q=p.questions[i];
  for(let j=0;j<i;j++)assert.equal(has(visible(p.questions[j]),B.correction(q.variantId)),false,q.variantId);
 }
});
test('une forme peut être mesurée via deux présentations inédites, puis épuisement explicite',()=>{
 const p=program(['tenir'],['infinitif présent']);
 const a=B.plan({program:p,count:4});assert.equal(a.status,'partial');assert.equal(a.questions.length,1);assert.equal(a.available,2);assert.equal(a.formsAvailable,1);
 const seen=B.markSeen([],a.questions[0].variantId);
 assert.ok(Object.isFrozen(seen));assert.equal(B.markSeen(seen,seen[0]).length,1);
 const b=B.plan({program:p,count:1,seen});assert.equal(b.status,'ready');assert.equal(b.questions[0].cardId,a.questions[0].cardId);assert.notEqual(b.questions[0].variantId,a.questions[0].variantId);
 const both=B.markSeen(seen,b.questions[0].variantId);
 const exhausted=B.plan({program:p,seen:both,count:1});assert.equal(exhausted.status,'exhausted');assert.equal(exhausted.formulationNovel,false);assert.equal(exhausted.questions.length,0);
 const repeat=B.plan({program:p,seen:both,count:1,mode:'repeat'});assert.equal(repeat.status,'ready');assert.equal(repeat.formulationNovel,false);assert.ok(both.includes(repeat.questions[0].variantId));
 assert.equal(B.plan({program:p,mode:'repeat'}).status,'no-repeat');
 assert.equal(seen.length,1);
});
test('un énoncé vu même sans réponse est exclu ; aucune répétition implicite',()=>{
 let seen=[];
 for(let i=0;i<40;i++){
  const r=B.plan({seen});
  if(r.status==='exhausted')break;
  assert.ok(r.questions.length>0);
  for(const q of r.questions){assert.ok(!seen.includes(q.variantId));seen=B.markSeen(seen,q.variantId);}
 }
 assert.equal(seen.length,392);
 assert.equal(B.plan({seen}).status,'exhausted');
 const repeat=B.plan({seen,mode:'repeat'});assert.equal(repeat.formulationNovel,false);assert.ok(repeat.questions.every(q=>seen.includes(q.variantId)));
});
test('entrées invalides et catalogue hors périmètre : aucun substitut silencieux',()=>{
 for(const seen of [[,],['other'],[B.questions[0].variantId,B.questions[0].variantId],null,{}])assert.equal(B.plan({seen}).status,'invalid');
 assert.equal(B.markSeen([], 'other'),null);
 for(const count of [0,25,-1,NaN,1.5])assert.equal(B.plan({count}).status,'invalid');
 assert.equal(B.plan({mode:'automatic'}).status,'invalid');
 assert.equal(B.plan({program:{verbs:['x'],tenses:['x']}}).status,'invalid');
 assert.equal(B.plan({program:program(['être'],['indicatif présent'])}).status,'unsupported');
 const q=B.plan({program:program(['être','tenir'],['indicatif présent']),count:1});
 assert.equal(q.status,'partial');assert.deepEqual(q.unsupportedFamilies,['être|indicatif présent']);
});
test('UMD navigateur sans état externe ; aucun point ni sauvegarde',()=>{
 const src=fs.readFileSync(require.resolve('../modules/lumea/adaptive/transfer-questions36.js'),'utf8');
 const c={};vm.runInNewContext(src,c);
 const b=c.AcademyTransfer36.build(School,J);
 assert.equal(b.questions.length,392);assert.equal(b.plan().questions[0].variantId,B.plan().questions[0].variantId);
 assert.deepEqual(Object.keys(b).sort(),['classify','correction','get','markSeen','plan','questions']);
});
