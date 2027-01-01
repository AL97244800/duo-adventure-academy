const test=require('node:test'),assert=require('node:assert/strict');
global.window=global;require('../modules/lumea/school.js');
const Jan=require('../modules/lumea/adaptive/jan15'),Study=require('../modules/lumea/adaptive/study-content'),Diagnostic=require('../modules/lumea/adaptive/diagnostic37'),Journal=require('../modules/lumea/adaptive/diagnostic-state42'),Memory=require('../modules/lumea/adaptive/study-memory'),Rewards=require('../modules/lumea/adaptive/reward-policy');
const D47=require('../modules/lumea/adaptive/remediation47');
const school=AcademySchool,jan=Jan.buildAcademy(school),study=Study.build(school),diagnostic=Diagnostic.build(school,Jan,Study),journal=Journal.build(school,Jan),memory=Memory.build(school),api=D47.build(school,Jan,Study,Diagnostic),priority=school.cards.filter(c=>Jan.VERBS.includes(c.verb));
const day='2027-01-01',tomorrow='2027-01-02',now=Date.parse(day+'T12:00:00Z'),id='tenir|infinitif passé|0';
const byId=new Map(school.cards.map(c=>[c.id,c]));
test('D47 : 196 corrections explicites, radicaux/terminaisons réels, aucune fuite de cible avant dévoilement',()=>{
 assert.equal(priority.length,196);
 for(const c of priority){
  const r=api.describe(c.id,'ZZFICTIF123'),expected=diagnostic.classify(c.id,'ZZFICTIF123');
  assert.equal(r.status,'error');assert.equal(r.rule,expected.rule);assert.equal(r.category,expected.category);
  assert.deepEqual(Object.keys(r).sort(),['cardId','category','hint','label','ok','rule','status']);
  assert.ok(!JSON.stringify(r).includes('ZZFICTIF123'));
  const correction=api.reveal(c.id,'ZZFICTIF123');assert.equal(correction.answer,c.a);assert.equal(correction.segments.map(x=>x.text).join(''),c.a);assert.equal(correction.explanation,study.card(c.id).explanation);assert.match(correction.comparisonLabel,/non liste certaine de toutes les fautes/);assert.ok(!JSON.stringify(correction).includes('ZZFICTIF123'));
  assert.equal(api.describe(c.id,c.a).status,'correct');assert.equal(api.reveal(c.id,c.a),null);
 }
});
test('D47 : vérité Jan15 sur 1297 formes, variantes valides et typographie acceptée avant tout diagnostic',()=>{
 const all=school.cards.filter(c=>c.verb);assert.equal(all.length,1297);
 for(const c of all){
  for(const a of [c.a,'  '+c.a.toUpperCase().replace(/’/g,"'")+'  ']){const r=api.describe(c.id,a);assert.equal(r.ok,true,c.id);assert.equal(r.status,'correct');assert.equal(r.category,null);assert.equal(api.reveal(c.id,a),null);}
 }
 for(const [cardId,answer] of [['pouvoir|indicatif présent|0','je puis'],['vouloir|impératif présent|0','veux'],['naître|passé composé|0','je suis née'],['aller|passé composé|0','je suis allée']]){assert.equal(api.describe(cardId,answer).ok,true);assert.equal(api.reveal(cardId,answer),null);}
 // Wrong form with harmless curly/straight quote or upper case still evaluated by Jan15.
 const r=api.describe('recevoir|passé composé|0'," J'AI RECU ");assert.equal(r.rule,'accent');assert.equal(r.category,'accent');
 assert.equal(api.reveal('recevoir|passé composé|0'," J'AI RECU ").answer,'j’ai reçu');
});
test('D47 : écarts localisés, ambigus jamais transformés en diagnostic causal ; aucun texte libre retourné',()=>{
 for(const [cardId,answer,category] of [['cueillir|futur simple|0','je cueillirai','radical'],['voir|imparfait|3','nous voyiez','terminaison'],[id,'être tenu','auxiliaire'],['tenir|passé composé|0',"j'ai tenir",'participe-passe'],['recevoir|passé composé|0',"j’ai reçus",'accord'],['tenir|passé simple|3','nous tinmes','accent'],['voir|indicatif présent|3','vous voyez','personne'],['tenir|passé simple|0','je tiens','temps'],['tenir|indicatif présent|0','tiens','presentation'],['recevoir|passé composé|0','tu es reçue','a-revoir']]){
  const r=api.describe(cardId,answer),c=api.reveal(cardId,answer);assert.equal(r.category,category);assert.equal(r.rule,jan.classify(cardId,answer).rule);assert.equal(c.category,category);assert.equal(typeof c.observationExplanation,'string');
 }
 const sentinel='ZZRAW-FICTIF-123';
 assert.ok(!JSON.stringify(api.describe(id,sentinel)).includes(sentinel));assert.ok(!JSON.stringify(api.reveal(id,sentinel)).includes(sentinel));
 for(const bad of [null,undefined,123,{},[], '','  ','x'.repeat(257),'je tiens\u0000','je tiens\u202e','je tiens\uDC00']){assert.equal(api.describe(id,bad).status,'invalid');assert.equal(api.reveal(id,bad),null);}
 assert.equal(api.describe('__proto__','je tiens').cardId,null);assert.equal(api.reveal('__proto__','je tiens'),null);
});
test('D47 : forme proche distincte sans corrigé, programme/alternatives/exclusion et absence honnête',()=>{
 const norm=x=>x.toLowerCase().replace(/^(je |tu |il |nous |vous |ils |j[’'])/u,'');
 for(const c of priority){
  const r=api.similar({cardId:c.id});assert.ok(r,c.id);assert.deepEqual(Object.keys(r).sort(),['assisted','cardId','relation']);
  assert.equal(r.assisted,true);assert.notEqual(r.cardId,c.id);assert.notEqual(norm(byId.get(r.cardId).a),norm(c.a));assert.ok(Jan.VERBS.includes(byId.get(r.cardId).verb));
 }
 let scope={verbs:['tenir'],tenses:['indicatif présent'],objective:'targeted',deadline:'2027-01-15'};
 const c='tenir|indicatif présent|0',r=api.similar({cardId:c,program:scope});assert.equal(r.relation,'same-verb-tense');assert.ok(r.cardId.startsWith('tenir|indicatif présent|'));
 const next=api.similar({cardId:c,program:scope,exclude:[r.cardId]});assert.notEqual(next.cardId,r.cardId);
 assert.equal(api.similar({cardId:id,program:{verbs:['tenir'],tenses:['infinitif passé'],objective:'targeted',deadline:null}}),null);
 assert.equal(api.similar({cardId:c,program:{...scope,verbs:['voir']}}),null);
 assert.equal(api.similar({cardId:c,program:{...scope,deadline:'2027-02-31'}}),null);
 assert.equal(api.similar({cardId:c,program:scope,exclude:['__proto__']}),null);
});
test('D47 : réessai, indice, dévoilement, restitution et forme proche accompagnés ; barème D34 inchangé',()=>{
 const use=(history,kind,correct=true,when=day)=>{
  const flags=D47.attempt(kind);assert.ok(flags);const input=flags.help?{...history,reward34:Rewards.help(history,when,flags.help)}:history;
  return Rewards.answer({history:input,day:when,correct,assisted:flags.assisted,autoExplain:false});
 };
 const wrong=use({},'initial',false),h={reward34:wrong.state};
 assert.equal(wrong.points,0);assert.equal(wrong.coins,0);
 const correction=use(h,'retry');assert.equal(correction.tier,'second');assert.equal(correction.points,6);assert.equal(correction.coins,2);assert.equal(correction.autonomous,false);
 for(const [kind,tier,points,coins] of [['hint','hint',3,1],['reveal','correction',2,1],['masked-recall','correction',2,1],['similar','hint',3,1]]){
  const r=use({},kind);assert.equal(r.tier,tier);assert.equal(r.points,points);assert.equal(r.coins,coins);assert.equal(r.autonomous,false);assert.equal(D47.attempt(kind).autonomyCandidate,false);
 }
 // Immediate new form explicitly assisted; same-day reopen can't turn it into proof.
 const guided=use({},'similar'),reopened=use({reward34:guided.state},'later-independent');
 assert.equal(reopened.autonomous,false);assert.equal(reopened.coins,0);
 const later=use({reward34:guided.state},'later-independent',true,tomorrow);assert.equal(later.autonomous,true);assert.equal(later.coins,2);
 assert.equal(use(h,'later-independent').autonomous,false);assert.equal(D47.attempt('later-independent').autonomyCandidate,true);
 assert.equal(D47.attempt('__proto__'),null);assert.equal(D47.attempt('unknown'),null);
});
test('D47 : preuves accompagnées dans le journal historique/D35, catégorie seule et répétition sur jours distincts',()=>{
 let events=[],history={},state=null;
 const error=api.describe(id,'être tenu');
 events=jan.record({events,cardId:id,day,ok:false,assisted:false,rule:error.rule});
 state=journal.observe(state,id,error.category,day);state=journal.observe(state,id,error.category,day);
 assert.deepEqual(D47.observationLabel(journal.summarize(state)[0].days),{days:1,repeatedObservation:false,label:'Un écart observé sur un jour.',persistentDifficulty:null});
 state=journal.observe(state,id,error.category,tomorrow);assert.equal(D47.observationLabel(journal.summarize(state)[0].days).repeatedObservation,true);assert.equal(D47.observationLabel(2).persistentDifficulty,null);
 const aid=D47.attempt('retry');
 events=jan.record({events,cardId:id,day,ok:true,assisted:aid.assisted,mode:aid.mode});
 const other=api.similar({cardId:id}).cardId,a=D47.attempt('similar');
 events=jan.record({events,cardId:other,day,ok:true,assisted:a.assisted,mode:a.mode});
 const observed=memory.observe({state:null,cardIds:[id],now,day});
 const masked=D47.attempt('masked-recall');
 events=jan.record({events,cardId:id,day,ok:true,assisted:masked.assisted,mode:masked.mode,seen:[id],history});
 assert.equal(events.length,4);assert.deepEqual(events.map(x=>x.outcome),['error','assisted','assisted','assisted']);
 assert.deepEqual(jan.clean(events),events);assert.ok(!JSON.stringify({events,state}).includes('être tenu'));
 assert.equal(memory.recentExposure({state:observed,cardId:id,now:now+1000}),true);
 let summary=memory.summarize({state:observed,events,history,now:now+1000,day});
 assert.equal(summary.rows.find(x=>x.cardId===id).autonomous,0);assert.equal(summary.rows.find(x=>x.cardId===other).autonomous,0);
 assert.equal(summary.rows.find(x=>x.cardId===id).status,'assisted');
 // Existing D35 evidence can eventually recognize a real later autonomous success;
 // neither descriptor nor recurrence itself records or decides mastery.
 events=jan.record({events,cardId:id,day:tomorrow,ok:true,assisted:false,mode:'practice'});
 summary=memory.summarize({state:observed,events,history,now:now+86400000,day:tomorrow});
 assert.equal(summary.rows.find(x=>x.cardId===id).autonomous,1);assert.notEqual(summary.rows.find(x=>x.cardId===id).status,'consolidated');
});
const tokens=x=>x.normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").match(/[\p{L}\p{M}]+/gu)||[];
const contained=(a,b)=>{const x=tokens(a),y=tokens(b);return y.length&&x.some((_,i)=>y.every((t,j)=>x[i+j]===t));};
const bodyOf=x=>x.toLowerCase().replace(/^(je |tu |il |nous |vous |ils |j[’'])/u,'');
const shown=h=>[h.title,h.where,h.why,h.rule,h.how,h.example.label,h.example.answer,h.example.operation,...h.miniTable.flatMap(e=>[e.label,e.answer,e.operation])];
const examples=priority.map(c=>({id:c.id,label:c.verb+' · '+study.card(c.id).tense+' · '+study.card(c.id).person,answer:c.a}));
function noLeak(h,c){for(const x of shown(h)){assert.equal(typeof x,'string');assert.ok(!contained(x,c.a),c.id+' full leak '+x);assert.ok(!contained(x,bodyOf(c.a)),c.id+' body leak '+x);}}
function verifiedExample(e,c){const found=examples.find(x=>x.label===e.label&&x.answer===e.answer);assert.ok(found,c.id+' exemple non vérifié');assert.notEqual(found.id,c.id);assert.equal(e.cardId,found.id);assert.ok(e.operation);return found.id;}
test('D48 : 392 guidages sur les 196 formes, deux méthodes et exemples distincts vérifiés, aucune forme-cible visible',()=>{
 let total=0;
 for(const c of priority){
  const first=api.hint(c.id,'ZZFICTIF123',1),second=api.hint(c.id,'ZZFICTIF123',2);
  assert.ok(first&&second,c.id);assert.equal(first.strategy,1);assert.equal(second.strategy,2);assert.equal(first.assisted,true);assert.equal(second.assisted,true);assert.equal(first.persistentDifficulty,null);assert.equal(second.persistentDifficulty,null);
  assert.notEqual(first.how,second.how);assert.notEqual(first.title,second.title);assert.equal(first.miniTable.length,0);assert.ok(second.miniTable.length<=2);
  noLeak(first,c);noLeak(second,c);const seen=[verifiedExample(first.example,c),verifiedExample(second.example,c),...second.miniTable.map(e=>verifiedExample(e,c))];assert.equal(new Set(seen).size,seen.length);assert.deepEqual(first.exposedCardIds,seen.slice(0,1));assert.deepEqual(second.exposedCardIds,seen.slice(1));
  assert.ok(!JSON.stringify({first,second}).includes('ZZFICTIF123'));total+=2;
 }
 assert.equal(total,392);
});
test('D48 : règles ciblées pour les erreurs réelles, quatre verbes, temps composés, terminaisons, accents et ambiguïté',()=>{
 const cases=[
  ['cueillir|futur simple|0','je cueillirai','radical',/cueiller-.*e devant le r/],
  ['voir|imparfait|3','nous voions','radical',/nous.*-ons.*voy-/],
  ['tenir|passé simple|0','je tiens','temps',/série en in.*présent en ien/],
  ['recevoir|passé composé|0','je suis reçu','auxiliaire',/avoir.*présent de l’indicatif/],
  ['voir|plus-que-parfait|4','vous étiez vu','auxiliaire',/avoir.*imparfait/],
  ['tenir|infinitif passé|0','être tenu','auxiliaire',/avoir.*infinitif/],
  ['tenir|passé composé|0',"j'ai tenir",'participe-passe',/finit par u/],
  ['recevoir|passé composé|0',"j’ai reçus",'accord',/complément d’objet direct placé avant/],
  ['recevoir|participe passé|0','recu','accent',/cédille.*devant o ou u.*devant e/],
  ['tenir|passé simple|3','nous tinmes','accent',/accent circonflexe/],
  ['cueillir|indicatif présent|3','nous cueillez','terminaison',/-e, -es, -e, -ons, -ez, -ent/],
  ['tenir|indicatif présent|0','tiens','presentation',/écris le pronom/],
  ['recevoir|passé composé|0','tu es reçue','a-revoir',/avoir.*présent de l’indicatif/],
  ['voir|indicatif présent|3','vous voyez','personne',/six personnes/],
  ['cueillir|impératif présent|0','tu cueille','pronom',/sans pronom/]
 ];
 for(const [cardId,response,category,rule] of cases){
  const first=api.hint(cardId,response,1),second=api.hint(cardId,response,2),c=byId.get(cardId);assert.ok(first&&second,cardId);assert.equal(first.category,category);assert.match(first.rule,rule,cardId);assert.equal(second.category,category);assert.notEqual(first.how,second.how);noLeak(first,c);noLeak(second,c);assert.notEqual(verifiedExample(first.example,c),verifiedExample(second.example,c));
 }
 assert.match(api.hint('recevoir|passé composé|0','tu es reçue').where,/ne peux pas isoler/);
 for(const [cardId,a] of [['tenir|indicatif présent|0','je tiens'],['pouvoir|indicatif présent|0','je puis'],['naître|passé composé|0','je suis née']])assert.equal(api.hint(cardId,a,1),null);
 assert.equal(api.hint(id,'être tenu',3),null);assert.equal(api.hint(id,'',1),null);
});
test('D48 : méthodes non personnelles exactes et indices distincts pour le participe passé',()=>{
 for(const cardId of ['tenir|infinitif passé|0','voir|infinitif passé|0','recevoir|infinitif passé|0','cueillir|infinitif passé|0']){
  const wrong=byId.get(cardId).a.replace('avoir','être');
  for(const n of [1,2]){const h=api.hint(cardId,wrong,n);assert.match(h.rule,/à l’infinitif, sans sujet/);assert.doesNotMatch(h.how,/personne demandée|temps et au sujet|conjugue d’abord/i);}
 }
 const p=api.hint('tenir|passé composé|0',"j'ai tenir",2);assert.match(p.rule,/radical ten-/);
 const noAccent=api.hint('recevoir|indicatif présent|3','nous reçevons');assert.match(noAccent.rule,/sans cédille.*n’a pas de marque d’accent/);assert.match(noAccent.how,/retire-le/);assert.ok(!/\p{M}/u.test(noAccent.example.answer.normalize('NFD')));
 for(const [cardId,response] of [['tenir|participe passé|0','tenue'],['voir|participe présent|0','???'],['tenir|infinitif présent|0','???']]){
  for(const n of [1,2]){const h=api.hint(cardId,response,n);assert.doesNotMatch(h.how,/personne demandée|compare les sujets|retrouve sa place/i);noLeak(h,byId.get(cardId));}
 }
});
test('D48 : 2015 autres erreurs de forme plausibles sur toutes les 196 cibles, 4030 guidages sans fuite',()=>{
 let cases=0,forms=new Set();
 for(const c of priority){
  const wrong=new Set([c.a.normalize('NFD').replace(/\p{M}/gu,'').normalize('NFC'),bodyOf(c.a),c.a+'s',c.a.slice(0,-1),c.a+'.',c.a.replace(/(ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient|avoir)(?= )/u,'être')]);
  for(const other of priority.filter(x=>x.verb===c.verb&&x.id!==c.id).slice(0,6))wrong.add(other.a);
  for(const response of wrong){if(!response||jan.classify(c.id,response).ok)continue;if(api.describe(c.id,response).status!=='error')continue;
   cases++;forms.add(c.id);const one=api.hint(c.id,response,1),two=api.hint(c.id,response,2);assert.ok(one&&two,c.id);noLeak(one,c);noLeak(two,c);
   assert.notEqual(verifiedExample(one.example,c),verifiedExample(two.example,c));
  }
 }
 assert.equal(forms.size,196);assert.equal(cases,2015);
});
test('D48 : exemple du temps cible avant contraste vérifié, aucun remplissage hors du modèle non personnel',()=>{
 const target='tenir|passé simple|0',first=api.hint(target,'je tiens',1),second=api.hint(target,'je tiens',2);
 assert.equal(study.card(first.example.cardId).tense,'passé simple');assert.equal(study.card(first.example.cardId).verb,'tenir');assert.equal(second.example.cardId,'tenir|indicatif présent|0');assert.match(second.how,/temps de ta réponse.*temps demandé/);
 assert.ok(second.miniTable.length&&second.miniTable.every(e=>study.card(e.cardId).tense==='passé simple'));
 for(const cardId of ['tenir|infinitif passé|0','voir|infinitif passé|0','recevoir|infinitif passé|0','cueillir|infinitif passé|0']){
  const wrong=byId.get(cardId).a.replace('avoir','être'),a=api.hint(cardId,wrong,1),b=api.hint(cardId,wrong,2);
  assert.equal(study.card(a.example.cardId).tense,'infinitif passé');assert.equal(study.card(b.example.cardId).tense,'infinitif passé');
  assert.equal(b.miniTable.length,1);assert.ok(b.miniTable.every(e=>study.card(e.cardId).tense==='infinitif passé'));
 }
 const accent=api.hint('recevoir|participe passé|0','recu',2);assert.equal(study.card(accent.example.cardId).verb,'recevoir');assert.ok(!accent.example.answer.includes('ç'));
});
