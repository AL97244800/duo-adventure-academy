const {test}=require('node:test');const assert=require('node:assert/strict');const vm=require('node:vm');const fs=require('node:fs');const path=require('node:path');
const root=process.env.ACADEMY_SOURCE_ROOT||path.resolve(__dirname,'..'),ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'modules/lumea/school.js'),'utf8'),ctx);
const api=require(path.join(root,'modules/lumea/adaptive/jan15.js')),j=api.build(ctx.window.AcademySchool),cards=ctx.window.AcademySchool.cards.filter(c=>api.VERBS.includes(c.verb));
const cue='cueillir|indicatif présent|0',ten='tenir|indicatif présent|1',voir='voir|futur simple|0',receive='recevoir|passé simple|3';
const ids=a=>a.map(c=>c.id);
const counts=(xs,key)=>xs.reduce((a,x)=>(a[key(x)]=(a[key(x)]||0)+1,a),{});
test('calendrier du 31/12 au 15/01 : périodes et dates réelles uniquement',()=>{
 for(const [day,phase,quantity] of [['2026-12-30','outside',0],['2026-12-31','vacation',20],['2027-01-03','vacation',20],['2027-01-04','school',10],['2027-01-08','school',10],['2027-01-09','consolidation',24],['2027-01-10','consolidation',24],['2027-01-11','targeted',10],['2027-01-13','targeted',10],['2027-01-14','exam',24],['2027-01-15','deadline',8],['2027-01-16','free',8],['2027-01-00','outside',0]]){assert.equal(j.plan(day).phase,phase,day);assert.equal(j.plan(day).quantity,quantity,day);assert.equal(j.plan(day).exam,day==='2027-01-14',day)}
});
test('correcteur : 196 réponses de référence, variantes typographiques mais accents/pronom/temps nécessaires',()=>{
 for(const c of cards){assert.equal(j.classify(c.id,c.a).ok,true,c.id);assert.equal(j.classify(c.id,' '+c.a.toUpperCase().replaceAll('’',"'").replaceAll(' ','  ')+' ').ok,true,c.id)}
 assert.equal(j.classify(cue,'cueille').rule,'pronom');assert.equal(j.classify(cue,'tu cueilles').rule,'personne');
 assert.equal(j.classify(voir,'je verrais').rule,'temps');assert.equal(j.classify(receive,'nous reçumes').rule,'accent');assert.equal(j.classify(receive,'nous recûmes').rule,'accent');
 assert.equal(j.classify('tenir|impératif présent|0','tu tiens').ok,false);
 assert.equal(j.classify('recevoir|indicatif présent|2','elle reçoit').ok,false); // canonical prompt asks masculine
 assert.equal(j.classify('voir|passé composé|0',"j'ai vu").ok,true);assert.equal(j.classify('voir|passé composé|0','je ai vu').ok,false);
 assert.equal(j.classify('voir|infinitif passé|0','avoir vu').ok,true);assert.equal(j.classify(ten,'\0tu tiens').ok,false);
});
test('évaluation réserve équilibrée 24, jamais reprendre les IDs examinés/enregistrés ou vus campagne',()=>{
 assert.equal(j.cardCount,196);assert.equal(new Set(j.reservedIds).size,16);
 const first=j.exam();assert.equal(first.length,24);assert.equal(new Set(ids(first)).size,24);
 assert.deepEqual(Object.values(counts(first,c=>c.verb)).sort(),[6,6,6,6]);assert.deepEqual(Object.values(counts(first,c=>c.id.split('|')[1])).sort(),Array(12).fill(2));
 const h={[first[0].id]:{tries:1,ok:false}},ev=[{cardId:first[1].id,day:'2027-01-04',outcome:'error',rule:'temps',mode:'practice'}],seen=[first[2].id];
 const filtered=j.exam({history:h,events:ev,seen});for(const id of [first[0].id,first[1].id,first[2].id])assert.ok(!ids(filtered).includes(id));
 const exhausted=j.exam({seen:cards.map(c=>c.id)});assert.equal(exhausted.length,0);
 const reserve=new Set(j.reservedIds),used=[];
 for(let i=0;i<180;i++){const c=j.select({day:'2026-12-31',seen:used});assert.ok(c);assert.ok(!reserve.has(c.id));assert.ok(!used.includes(c.id));used.push(c.id)}
 assert.equal(j.select({day:'2026-12-31',seen:used}),null);assert.equal(new Set(used.map(id=>id.split('|').slice(0,2).join('|'))).size,48);
 for(const [day,full] of [['2026-12-31',true],['2027-01-16',false]]){const all=[];for(let i=0;i<196;i++){const c=j.select({day,seen:all,includeReserved:full});assert.ok(c);assert.ok(!all.includes(c.id));all.push(c.id)}assert.equal(j.select({day,seen:all,includeReserved:full}),null)}
 const singleton=first.find(c=>c.id.includes('infinitif')||c.id.includes('participe'));assert.ok(singleton);const reduced=j.exam({seen:[singleton.id]});assert.ok(reduced.length<24);assert.ok(!ids(reduced).includes(singleton.id));
});
test('erreur → forme nouvelle comparable, aidée et autonome distinctes, pas de diagnostic ni de texte source conservé',()=>{
 let events=j.record({events:[],cardId:cue,day:'2026-12-31',ok:false,assisted:false,rule:'temps',mode:'practice'});
 events=j.record({events,cardId:cue,day:'2026-12-31',ok:true,assisted:true,mode:'practice'});
 const c=j.select({day:'2026-12-31',events,seen:[cue],previousId:cue,focusId:cue});assert.ok(c);assert.notEqual(c.id,cue);assert.equal(c.verb,'cueillir');assert.equal(c.id.split('|')[1],'indicatif présent');
 events=j.record({events,cardId:c.id,day:'2027-01-01',ok:true,assisted:false,mode:'practice'});
 const summary=j.summarize({history:{[cue]:{ok:true,tries:99,independent:true,errors:3}},events,day:'2027-01-01'});
 assert.equal(summary.totals.autonomous,1);assert.equal(summary.totals.assisted,1);assert.equal(summary.totals.errors,1);assert.equal(summary.totals.historicalAutonomous,1);assert.equal(summary.totals.historicalErrors,3);assert.equal(summary.rules.temps,1);
 assert.ok(summary.weaknesses.find(w=>w.cardId===cue));
 const cleaned=j.clean([{...events[0],source:'texte fictif non inclus',response:'réponse'}, {...events[0],cardId:'arbitrary'}]);assert.equal(cleaned.length,1);assert.deepEqual(Object.keys(cleaned[0]).sort(),['cardId','day','mode','outcome','rule']);
});
test('événements invalides : dates impossibles et évaluation blanche hors du 14 refusées',()=>{
 const base={cardId:cue,day:'2026-12-31',outcome:'autonomous',mode:'practice',rule:null};
 assert.equal(j.record({events:[],cardId:cue,day:'2027-01-00',ok:true,assisted:false}).length,0);
 assert.equal(j.record({events:[],cardId:cue,day:'2027-01-13',ok:true,assisted:false,mode:'exam'}).length,0);
 assert.equal(j.record({events:[],cardId:cue,day:'2027-01-14',ok:true,assisted:true,mode:'exam'}).length,0);
 assert.deepEqual(j.clean([{...base,day:'2027-01-00'},{...base,mode:'exam'},{...base,day:'2027-01-14',mode:'exam',outcome:'assisted'}]),[]);
 assert.doesNotThrow(()=>j.summarize({events:[{...base,day:'2027-01-00'}]}));
});
