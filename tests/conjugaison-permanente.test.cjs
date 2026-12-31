const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const api=require('../modules/lumea/adaptive/jan15.js'),ctx={window:{}};
vm.runInNewContext(fs.readFileSync('modules/lumea/school.js','utf8'),ctx);
const school=ctx.window.AcademySchool,J=api.buildPermanent(school),day='2027-01-01';
const P=(verbs,tenses,deadline=null,objective='balanced')=>({verbs,tenses,deadline,objective});
const card=(v,t,i)=>school.cards.find(c=>c.id===`${v}|${t}|${i}`);
const pick=(program,day= '2027-01-01',extra={})=>J.select({program,day,...extra});
const checkProgram=(c,p)=>assert.ok(p.verbs.includes(c.verb)&&p.tenses.includes(c.id.split('|')[1]));
test('Catalogue vérifié par familles complètes, calendrier et corpus existants inchangés',()=>{
 const raw=JSON.stringify(school);assert.equal(J.cardCount,1297);assert.equal(J.verbs.length,28);assert.equal(J.tenses.length,12);assert.equal(J.catalog.length,28);assert.equal(J.programSize(J.defaultProgram),196);assert.equal(J.reservedIds.length,16);
 for(const row of J.catalog){const p=P([row.verb],row.tenses);assert.ok(J.validateProgram(p));assert.equal(J.programSize(p),school.cards.filter(c=>c.verb===row.verb).length);assert.equal(row.tenses.includes('impératif présent'),row.verb!=='pouvoir');assert.equal(row.tenses.includes('passé simple'),!['être','avoir','placer','envoyer','jeter','appeler'].includes(row.verb));}
 assert.equal(J.programSize(P(J.verbs,J.tenses)),1297);assert.equal(JSON.stringify(school),raw);
 const partial={...school,cards:school.cards.filter(c=>c.id!=='aller|indicatif présent|0')};assert.throws(()=>api.buildPermanent(partial),/incomplète/);
 const duplicate={...school,cards:[...school.cards,card('aller','indicatif présent',0)]};assert.throws(()=>api.buildPermanent(duplicate),/invalide/);
 assert.equal(api.build(school).cardCount,196);
});
test('programmes invalides refusés et choix canoniques indépendants de l’ordre',()=>{
 const p=P(['voir','cueillir'],['futur simple','indicatif présent'],'2027-02-28','revision');
 assert.deepEqual(J.validateProgram(p),P(['cueillir','voir'],['indicatif présent','futur simple'],'2027-02-28','revision'));
 for(const invalid of [null,{},[],P([],['imparfait']),P(['voir'],[]),P(['voir','voir'],['imparfait']),P(['voir'],['imparfait','imparfait']),P(['prototype'],['imparfait']),P(['voir'],['subjonctif']),P(['voir'],['imparfait'],'2027-02-29'),P(['voir'],['imparfait'],'2027-02-00'),P(['voir'],['imparfait'],'2100-01-01'),P(['voir'],['imparfait'],null,'private phrase'),P(['pouvoir'],['impératif présent']),P(['être'],['passé simple']),P(['pouvoir','voir'],['impératif présent']),P(['être'],['imparfait','passé simple']),P(['voir',,'tenir'],['imparfait']),{...p,childName:'fictif'}]){assert.equal(J.validateProgram(invalid),null);assert.equal(J.programSize(invalid),0);assert.equal(pick(invalid),null);assert.deepEqual(J.exam({program:invalid}),[]);}
 assert.ok(J.validateProgram(P(['voir','pouvoir'],['impératif présent','indicatif présent'])));assert.equal(J.programSize(P(['voir','pouvoir'],['impératif présent','indicatif présent'])),15);
 assert.ok(J.validateProgram(P(['voir'],['imparfait'],'2028-02-29')));assert.ok(J.validateProgram(P(['voir'],['imparfait'],'2000-01-01')));
});
test('entraînement personnalisé renouvelable, réserve limitée, jour du blanc et après échéance libres',()=>{
 const p=P(['voir','aller'],['passé composé','participe passé'],'2027-01-07');assert.equal(J.plan(day,p).phase,'consolidation');assert.equal(J.plan('2027-01-06',p).exam,true);assert.ok(pick(p,'2027-01-06'));assert.equal(J.plan('2027-01-08',p).phase,'free');assert.equal(J.plan(day,P(['voir'],['imparfait'])).phase,'free');
 const run=(p,d,includeReserved=false)=>{const seen=[];for(let i=0;i<200;i++){const c=pick(p,d,{seen,previousId:seen.at(-1),includeReserved});if(!c)break;checkProgram(c,p);seen.push(c.id)}assert.equal(seen.length,new Set(seen).size);return seen};
 assert.equal(run(p,day).length,12);assert.equal(run(p,day,true).length,14);assert.equal(run(p,'2027-01-08').length,14);
 const single=P(['voir'],['participe passé'],'2027-01-07');const c=pick(single);assert.equal(c.id,'voir|participe passé|0');assert.equal(pick(single,day,{seen:[c.id]}),null);assert.equal(pick(single,day,{seen:[],previousId:c.id,focusId:c.id}).id,c.id);
 const def=J.defaultProgram;const seen=run(def,day);assert.equal(seen.length,180);assert.equal(new Set(seen.map(id=>id.split('|').slice(0,2).join('|'))).size,48);assert.equal(run(def,'2027-01-14').length,180);assert.equal(run(def,'2027-01-16').length,196);
});
test('tous les corrigés fournis, variantes ciblées et accents significatifs',()=>{
 for(const c of school.cards.filter(c=>c.verb)){assert.deepEqual(J.classify(c.id,c.a),{ok:true,rule:null},c.id);assert.deepEqual(J.classify(c.id,c.a.toUpperCase()),{ok:true,rule:null},c.id)}
 const ok=(id,a)=>assert.deepEqual(J.classify(id,a),{ok:true,rule:null},id+' '+a),bad=(id,a)=>assert.equal(J.classify(id,a).ok,false,id+' '+a);
 ok('pouvoir|indicatif présent|0','je puis');bad('pouvoir|indicatif présent|1','tu puis');ok('vouloir|impératif présent|0','veux');ok('vouloir|impératif présent|1','voulons');ok('vouloir|impératif présent|2','voulez');bad('vouloir|impératif présent|2','vous voulez');
 ok('aller|passé composé|0','je suis allée');ok('aller|plus-que-parfait|3','nous étions allées');bad('aller|passé composé|2','il est allée');ok('naître|passé composé|4','vous êtes nées');bad('naître|passé composé|4','vous êtes née');
 ok('naître|infinitif présent|0','naitre');ok('naître|indicatif présent|2','il nait');ok('naître|futur simple|0','je naitrai');ok('naître|conditionnel présent|5','ils naitraient');bad('naître|passé simple|3','nous naquimes');bad('devoir|participe passé|0','du');bad('recevoir|indicatif présent|0','je recois');
});
test('historique global et distinction erreur/aide/autonomie conservés en changeant de programme',()=>{
 const a=P(['voir'],['indicatif présent']),b=P(['tenir'],['futur simple']),idA=card('voir','indicatif présent',0).id,idB=card('tenir','futur simple',0).id;
 let events=J.record({program:a,cardId:idA,day,ok:false,assisted:false,rule:'accent'});events=J.record({program:a,events,cardId:idA,day,ok:true,assisted:true});events=J.record({program:b,events,cardId:idB,day,ok:true,assisted:false});const saved=JSON.stringify(events);
 const summarize=program=>J.summarize({program,events,day});assert.equal(summarize(a).totals.errors,1);assert.equal(summarize(a).totals.assisted,1);assert.equal(summarize(a).totals.autonomous,0);assert.equal(summarize(b).totals.autonomous,1);assert.equal(summarize(null).totals.autonomous,1);assert.equal(summarize(null).totals.errors,1);assert.equal(summarize(null).totals.assisted,1);assert.equal(JSON.stringify(events),saved);
 assert.equal(J.record({program:a,events,cardId:idB,day,ok:true,assisted:false}).length,3);assert.equal(J.record({program:b,events,cardId:idB,day:'2027-02-30',ok:true,assisted:false}).length,3);assert.ok(!JSON.stringify(J.clean([{...events[0],source:'CANARI'},...events.slice(1)])).includes('CANARI'));assert.deepEqual(J.cleanSeen([idA,idA,idB,'bad',null]),[idA,idB]);
});
test('blanc personnalisé inédit sur programme choisi, y compris les traces d’un autre programme',()=>{
 const p=P(['tenir','voir'],['futur simple','imparfait']);const q=J.exam({program:p});assert.equal(q.length,24);assert.equal(q.filter(c=>c.verb==='tenir').length,12);assert.equal(q.filter(c=>c.id.includes('|futur simple|')).length,12);for(const c of q)checkProgram(c,p);
 let events=J.record({program:p,cardId:q[0].id,day,ok:false,assisted:false,rule:'temps'});const history={[q[1].id]:{ok:true,tries:1}};const seen=[q[2].id];const remaining=J.exam({program:p,events,history,seen});assert.equal(remaining.length,21);assert.ok(!remaining.some(c=>q.slice(0,3).some(x=>x.id===c.id)));
 const id=remaining[0].id;events=J.record({program:p,events,cardId:id,day,ok:true,assisted:false,mode:'exam'});assert.equal(events.length,2);assert.equal(events[1].mode,'exam');assert.equal(J.record({program:p,events,cardId:id,day,ok:true,assisted:false,mode:'exam'}).length,2);assert.equal(J.record({program:p,events,cardId:remaining[1].id,day,ok:true,assisted:true,mode:'exam'}).length,2);assert.equal(J.summarize({program:p,events,day}).totals.examAutonomous,1);
 assert.equal(J.exam({program:J.defaultProgram}).length,24);
});
test('remédiation similaire puis révision espacée, recommandations sans prétention de maîtrise',()=>{
 const p=P(['voir','tenir'],['indicatif présent','futur simple'],null,'targeted'),c=card('voir','futur simple',0);
 const events=J.record({program:p,cardId:c.id,day,ok:false,assisted:false,rule:'temps'});let next=pick(p,day,{events,seen:[c.id],focusId:c.id,previousId:c.id});assert.equal(next.verb,'voir');assert.ok(next.id.startsWith('voir|futur simple|'));assert.notEqual(next.id,c.id);
 const correct=J.record({program:p,events,cardId:c.id,day,ok:true,assisted:true});let r=J.summarize({program:p,events:correct,day});assert.equal(r.revisions[0].nextDay,'2027-01-02');assert.equal(r.revisions[0].stage,0);let autonomous=J.record({program:p,events:correct,cardId:c.id,day:'2027-01-02',ok:true,assisted:false});r=J.summarize({program:p,events:autonomous,day:'2027-01-03'});assert.equal(r.revisions[0].nextDay,'2027-01-03');assert.equal(r.revisions[0].stage,1);
 autonomous=J.record({program:p,events:autonomous,cardId:c.id,day:'2027-01-03',ok:true,assisted:false});r=J.summarize({program:p,events:autonomous,day:'2027-01-03'});assert.equal(r.revisions[0].nextDay,'2027-01-06');assert.equal(r.revisions[0].stage,2);
});
test('journal borné permanent 4096 sans écrasement par enregistrement, D32 encore 1024',()=>{
 const p=P(['voir'],['participe passé']),cardId='voir|participe passé|0';const e={cardId,day,outcome:'assisted',mode:'practice',rule:null},events=Array(J.maxEvents).fill(e);
 assert.equal(J.maxEvents,4096);assert.equal(J.clean(events).length,4096);assert.equal(J.record({program:p,events,cardId,day,ok:true,assisted:false}).length,4096);assert.equal(J.summarize({program:p,events,day}).remainingCapacity,0);assert.equal(J.summarize({program:null,events,day}).totals.assisted,4096);assert.equal(JSON.stringify(events[0]),JSON.stringify(e));
 assert.equal(api.build(school).clean(events).length,1024);assert.ok(pick(p,day,{events}));
});
test('blanc permanent conserve les 24 cartes initiales et explore ensuite ailleurs sans réutilisation',()=>{
 const p=J.defaultProgram,original=api.build(school).exam().map(c=>c.id);assert.deepEqual(J.exam({program:p}).map(c=>c.id),original);
 const families=new Set(original.map(id=>id.split('|').slice(0,2).join('|'))),seen=school.cards.filter(c=>families.has(c.id.split('|').slice(0,2).join('|'))).map(c=>c.id);
 const fallback=J.exam({program:p,seen});assert.equal(fallback.length,24);assert.equal(new Set(fallback.map(c=>c.id)).size,24);assert.ok(fallback.every(c=>!seen.includes(c.id)));for(const c of fallback)checkProgram(c,p);
 const onlyUnseen=fallback[0].id,history=Object.fromEntries(school.cards.filter(c=>c.verb&&c.id!==onlyUnseen).map(c=>[c.id,{ok:true,tries:1}]));assert.deepEqual(J.exam({program:p,history}).map(c=>c.id),[onlyUnseen]);history[onlyUnseen]={ok:false,tries:0,reward34:{help:'explanation'}};assert.deepEqual(J.exam({program:p,history}),[]);
});
