const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const api=require('../modules/lumea/adaptive/jan15.js');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync('modules/lumea/school.js','utf8'),ctx);const school=ctx.window.AcademySchool,J=api.build(school),day='2026-12-31';
const card=(v,t,i)=>school.cards.find(c=>c.id===`${v}|${t}|${i}`);
const base=()=>({history:{},events:[],seen:[],day});
test('corpus exact, calendrier volontaire explicite sans mutation',()=>{
 assert.equal(J.cardCount,196);assert.equal(J.reservedIds.length,16);assert.equal(new Set(J.reservedIds).size,16);
 const original=JSON.stringify(school.calendar);assert.deepEqual(['2026-12-31','2027-01-03','2027-01-04','2027-01-08','2027-01-09','2027-01-10','2027-01-11','2027-01-13','2027-01-14','2027-01-15'].map(d=>J.plan(d).phase),['vacation','vacation','school','school','consolidation','consolidation','targeted','targeted','exam','deadline']);
 assert.equal(J.plan('2026-12-30').quantity,0);assert.equal(J.plan('2027-01-00').quantity,0);assert.equal(J.plan('2027-01-16').phase,'free');assert.equal(J.plan('2027-01-16').quantity,8);assert.ok(J.select({day:'2027-02-01'}));assert.equal(J.plan('2027-01-14').quantity,24);
 const seen=[],cards=[];for(let i=0;i<20;i++){const c=J.select({day,seen,previousId:seen.at(-1)});assert.ok(c);cards.push(c);seen.push(c.id)}assert.equal(seen.length,new Set(seen).size);assert.equal(new Set(cards.slice(0,8).map(c=>c.verb)).size,4);assert.ok(new Set(cards.slice(0,8).map(c=>c.id.split('|')[1])).size>=3);assert.ok(cards.some(c=>c.verb==='voir'));assert.ok(cards.some(c=>c.verb==='recevoir'));assert.ok(cards.every(c=>!J.reservedIds.includes(c.id)));assert.equal(JSON.stringify(school.calendar),original);assert.equal(card('voir','indicatif présent',0).date,'2027-01-15');
});
test('blanc inédit selon traces, équilibre et déficit honnête',()=>{
 const exam=J.exam();assert.equal(exam.length,24);const verbs={},tenses={};for(const c of exam){verbs[c.verb]=(verbs[c.verb]||0)+1;const t=c.id.split('|')[1];tenses[t]=(tenses[t]||0)+1;}assert.deepEqual(Object.values(verbs).sort(),[6,6,6,6]);assert.deepEqual(Object.values(tenses).sort(),Array(12).fill(2));
 const prior=exam.find(c=>c.id.includes('|indicatif présent|')),history={[prior.id]:{ok:false,tries:1}};const next=J.exam({history});assert.equal(next.length,24);assert.ok(!next.some(c=>c.id===prior.id));
 const family=school.cards.filter(c=>c.verb===prior.verb&&c.id.includes('|indicatif présent|'));const exhausted=Object.fromEntries(family.map(c=>[c.id,{ok:false,tries:1}]));assert.equal(J.exam({history:exhausted}).length,23);
 const onScreen=exam[0];assert.ok(!J.exam({seen:[onScreen.id]}).some(c=>c.id===onScreen.id));assert.equal(J.exam({history:Object.fromEntries(school.cards.map(c=>[c.id,{ok:true,tries:1}]))}).length,0);
});
test('variante proche après difficulté et aucun identifiant déjà présenté',()=>{
 const focus=card('tenir','futur simple',1);const events=J.record({cardId:focus.id,day,ok:false,assisted:false,rule:'temps'});
 const next=J.select({...base(),events,seen:[focus.id],focusId:focus.id,previousId:focus.id});assert.ok(next);assert.equal(next.verb,focus.verb);assert.equal(next.id.split('|')[1],'futur simple');assert.notEqual(next.id,focus.id);assert.ok(!J.reservedIds.includes(next.id));
 const all=school.cards.filter(c=>c.verb==='tenir'&&c.id.includes('|futur simple|')).map(x=>x.id);const other=J.select({...base(),events,seen:all,focusId:focus.id,previousId:focus.id});assert.ok(other);assert.ok(!all.includes(other.id));assert.equal(other.id.split('|')[1],'futur simple');
});
test('nature prudente : accents significatifs, pronom omis, personne ou temps seulement non ambigu',()=>{
 const q=card('recevoir','indicatif présent',0);assert.deepEqual(J.classify(q.id,q.a.toUpperCase()),{ok:true,rule:null});assert.deepEqual(J.classify(q.id,'je recois'),{ok:false,rule:'accent'});assert.deepEqual(J.classify(q.id,'reçois'),{ok:false,rule:'pronom'});assert.deepEqual(J.classify(q.id,'nous recevons'),{ok:false,rule:'personne'});assert.deepEqual(J.classify(q.id,'je recevrai'),{ok:false,rule:'temps'});assert.deepEqual(J.classify(q.id,'mot inconnu'),{ok:false,rule:'a-revoir'});assert.deepEqual(J.classify(q.id,'je\u202ereçois'),{ok:false,rule:'a-revoir'});
 // Homographies : les formes exactes du corpus (pas une analyse libre).
 assert.deepEqual(J.classify(card('tenir','participe passé',0).id,'tenu'),{ok:true,rule:null});
});
test('traces récentes distinctes des preuves historiques indatées',()=>{
 const c=card('tenir','indicatif présent',0),other=card('voir','futur simple',2),history={[c.id]:{ok:true,tries:5,errors:2,independent:true},[other.id]:{ok:true,tries:3,errors:1}};const raw=JSON.stringify(history);
 let events=J.record({events:[],cardId:c.id,day,ok:false,assisted:false,rule:'personne'});events=J.record({events,cardId:c.id,day,ok:true,assisted:true,rule:null});events=J.record({events,cardId:other.id,day:'2027-01-14',ok:true,assisted:false,mode:'exam'});
 const r=J.summarize({history,events,day:'2027-01-14'});assert.equal(r.totals.errors,1);assert.equal(r.totals.assisted,1);assert.equal(r.totals.autonomous,1);assert.equal(r.totals.examAutonomous,1);assert.equal(r.totals.historicalErrors,3);assert.equal(r.totals.historicalAutonomous,1);assert.equal(r.totals.historicalUnclassified,1);assert.ok(r.weaknesses.some(w=>w.verb==='tenir'&&w.tense==='indicatif présent'&&w.person==='1re personne du singulier'));assert.equal(r.rules.personne,1);assert.equal(JSON.stringify(history),raw);
 assert.equal(J.record({events,cardId:c.id,day,ok:true,assisted:false,mode:'exam'}).length,events.length);assert.equal(J.record({events,cardId:c.id,day:'2027-01-00',ok:true,assisted:false}).length,events.length);assert.equal(J.clean([{...events[0],day:'2027-01-00'},{...events[2],day:'2027-01-13'}]).length,0);assert.equal(J.record({events,cardId:c.id,day:'2027-01-14',ok:true,assisted:true,mode:'exam'}).length,events.length);assert.equal(J.record({events,cardId:c.id,day:'2027-02-01',ok:true,assisted:false,mode:'exam'}).length,events.length);assert.equal(J.record({events,cardId:c.id,day:'2027-02-01',ok:true,assisted:false}).length,events.length+1);
 const clean=J.clean([{...events[0],sourceText:'CANARI'}, {...events[0],rule:'arbitrary'}, ...events.slice(1)]);assert.equal(clean.length,events.length);assert.ok(!JSON.stringify(clean).includes('CANARI'));
});
test('révision J+1/+3/+7 et répétition précoce ou aide ne donne pas crédit de rappel',()=>{
 const q=card('cueillir','indicatif présent',0),args={cardId:q.id,ok:true,assisted:false};let events=J.record({...args,day});
 const due=d=>J.summarize({events,day:d}).totals.due;assert.equal(due(day),0);assert.equal(due('2027-01-01'),1);
 events=J.record({...args,day,events});assert.equal(due('2027-01-01'),1);
 events=J.record({...args,day:'2027-01-01',events});assert.equal(due('2027-01-03'),0);assert.equal(due('2027-01-04'),1);
 events=J.record({...args,day:'2027-01-04',events});assert.equal(due('2027-01-10'),0);assert.equal(due('2027-01-11'),1);
 events=J.record({...args,day:'2027-01-05',events,assisted:true});assert.equal(due('2027-01-06'),1);
});

test('toutes les 48 familles accessibles avant blanc et les 196 formes en programme complet ou après échéance',()=>{
 const run=options=>{const seen=[],families=new Set();for(let i=0;i<196;i++){const c=J.select({day,seen,previousId:seen.at(-1),...options});if(!c)break;seen.push(c.id);families.add(c.id.split('|').slice(0,2).join('|'))}return {seen,families}};
 const normal=run({});assert.equal(normal.seen.length,180);assert.equal(normal.families.size,48);
 const full=run({includeReserved:true});assert.equal(full.seen.length,196);assert.equal(full.families.size,48);assert.equal(new Set(full.seen).size,196);
 const free=run({day:'2027-01-16'});assert.equal(free.seen.length,196);assert.equal(free.families.size,48);
 // A previously trained unique form cannot be presented as an unseen exam.
 const unique=J.exam().find(c=>c.id.includes('|infinitif présent|'));assert.ok(!J.reservedIds.includes(unique.id));
 assert.equal(J.exam({history:{[unique.id]:{ok:true,tries:1}}}).length,23);
});
