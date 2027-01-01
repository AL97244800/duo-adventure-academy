const test=require('node:test');
const assert=require('node:assert/strict');
global.window=global;require('../modules/lumea/school.js');
const Study=require('../modules/lumea/adaptive/study-content.js');
const corpus=AcademySchool.cards.filter(c=>c.verb),grimoire=Study.build(AcademySchool);
const cardinality=t=>/^(infinitif|participe)/.test(t)?1:t==='impératif présent'?3:6;
test('D35 : 28 verbes et 1297 formes exactement issues du catalogue, aucune forme inventée',()=>{
 assert.equal(grimoire.verbs.length,28);assert.equal(corpus.length,1297);assert.equal(grimoire.tenses.length,12);
 const all=[];
 for(const v of grimoire.verbs)for(const t of grimoire.tenses){
  const table=grimoire.table(v,t),source=corpus.filter(c=>c.id.startsWith(v+'|'+t+'|'));
  assert.equal(table.available,source.length>0);
  assert.equal(table.rows.length,source.length);
  if(!source.length){assert.match(table.lesson,/n’est pas disponible/);continue}
  assert.equal(table.rows.length,cardinality(t));
  for(let i=0;i<source.length;i++){
   const row=table.rows[i];assert.equal(row.cardId,source[i].id);assert.equal(row.answer,source[i].a);assert.equal(row.prompt,source[i].prompt);
   assert.equal(row.segments.map(x=>x.text).join(''),source[i].a);
   assert.equal(grimoire.card(row.cardId),row);all.push(row.cardId);
  }
 }
 assert.equal(all.length,1297);assert.equal(new Set(all).size,1297);
 assert.equal(grimoire.table('verbe inventé','imparfait'),null);assert.equal(grimoire.table('voir','subjonctif futur'),null);
 assert.equal(grimoire.card('introuvable'),null);
 assert.equal(grimoire.table('pouvoir','impératif présent').available,false);
 assert.equal(grimoire.table('être','passé simple').available,false);
});
test('D35 : toutes les 196 formes prioritaires ont une explication, un exemple original et un découpage exact',()=>{
 const seen=new Set(),ex=new Set();
 for(const v of Study.PRIORITY)for(const t of Study.TENSES){
  const table=grimoire.table(v,t);assert.equal(table.rows.length,cardinality(t));assert.ok(table.family);assert.ok(table.note);assert.ok(table.lesson);
  for(const row of table.rows){
   const parts=row.segments;assert.equal(parts.map(x=>x.text).join(''),row.answer);
   assert.ok(parts.every(x=>['prefix','radical','termination','auxiliary','participle','whole'].includes(x.kind)));
   assert.ok(row.explanation&&row.example);assert.ok(row.example.toLowerCase().includes(row.answer.toLowerCase()),row.cardId);
   assert.ok(!parts.some(x=>x.kind==='whole'&&x.text.trim()),row.cardId);
   assert.ok(!seen.has(row.cardId));seen.add(row.cardId);ex.add(row.example);
   if(t==='impératif présent')assert.ok(!parts.some(x=>x.kind==='prefix'));
   if(['passé composé','plus-que-parfait','infinitif passé'].includes(t))assert.deepEqual(parts.filter(x=>['auxiliary','participle'].includes(x.kind)).map(x=>x.kind),['auxiliary','participle']);
   else if(t==='participe passé')assert.deepEqual(parts.map(x=>x.kind),['participle']);
   else assert.deepEqual(parts.filter(x=>x.kind!=='prefix').map(x=>x.kind),['radical','termination']);
  }
 }
 assert.equal(seen.size,196);assert.equal(ex.size,196);
});
test('D35 : découpages critiques et irrégularités orthographiques vérifiés',()=>{
 const verify=(id,segments)=>assert.deepEqual(grimoire.card(id).segments.map(x=>[x.kind,x.text]),segments);
 verify('tenir|passé simple|0',[['prefix','je '],['radical','t'],['termination','ins']]);
 verify('tenir|passé simple|3',[['prefix','nous '],['radical','t'],['termination','înmes']]);
 verify('tenir|indicatif présent|5',[['prefix','ils '],['radical','tienn'],['termination','ent']]);
 verify('cueillir|futur simple|0',[['prefix','je '],['radical','cueiller'],['termination','ai']]);
 verify('cueillir|impératif présent|0',[['radical','cueill'],['termination','e']]);
 verify('voir|imparfait|3',[['prefix','nous '],['radical','voy'],['termination','ions']]);
 verify('voir|futur simple|0',[['prefix','je '],['radical','verr'],['termination','ai']]);
 verify('recevoir|indicatif présent|0',[['prefix','je '],['radical','reçoi'],['termination','s']]);
 verify('recevoir|passé simple|3',[['prefix','nous '],['radical','reç'],['termination','ûmes']]);
 verify('recevoir|passé composé|0',[['prefix','j’'],['auxiliary','ai'],['whole',' '],['participle','reçu']]);
 verify('voir|infinitif passé|0',[['auxiliary','avoir'],['whole',' '],['participle','vu']]);
 assert.match(grimoire.table('tenir','passé simple').lesson,/tînmes.*tîntes/);
 assert.match(grimoire.table('voir','imparfait').lesson,/voyions.*voyiez/);
 assert.match(grimoire.table('recevoir','indicatif présent').lesson,/cédille/);
 assert.match(grimoire.table('cueillir','futur simple').lesson,/cueiller-/);
});
test('D35 : les autres verbes ne portent pas un radical inventé ; les temps composés séparent les deux formes',()=>{
 assert.deepEqual(grimoire.card('être|indicatif présent|0').segments.map(s=>s.kind),['prefix','whole']);
 assert.equal(grimoire.card('être|indicatif présent|0').example,null);
 assert.deepEqual(grimoire.card('aller|passé composé|0').segments.map(s=>s.kind),['prefix','auxiliary','whole','participle']);
 assert.equal(grimoire.card('aller|passé composé|0').segments.find(s=>s.kind==='auxiliary').text,'suis');
 assert.equal(grimoire.table('pouvoir','impératif présent').rows.length,0);
});
test('D35 : le grimoire refuse un catalogue incohérent et n’extrapole pas une découpe qui ne correspond plus',()=>{
 assert.throws(()=>Study.build({cards:[]}),/prioritaires incomplets/);
 assert.throws(()=>Study.build({cards:[...AcademySchool.cards,corpus[0]]}),/Forme invalide/);
 const cards=AcademySchool.cards.map(c=>c.id==='tenir|passé simple|0'?{...c,a:'je tinsse'}:c);
 const altered=Study.build({cards});assert.deepEqual(altered.card('tenir|passé simple|0').segments.map(s=>s.kind),['prefix','whole']);
 assert.equal(altered.card('tenir|passé simple|0').segments.map(s=>s.text).join(''),'je tinsse');
 assert.ok(Object.isFrozen(grimoire.card('tenir|passé simple|0').segments));
});
test('D35 : les 28 indices pour retrouver l’infinitif sont distincts et ne révèlent pas la réponse',()=>{
 const norm=x=>x.normalize('NFC').toLowerCase().replace(/’/g,"'");
 const clues=new Set();
 for(const verb of grimoire.verbs){
  const inf=corpus.find(c=>c.id===verb+'|infinitif présent|0'),present=corpus.find(c=>c.id===verb+'|indicatif présent|2');
  assert.ok(inf&&present,verb);assert.equal(inf.a,verb);assert.ok(!norm(present.a).includes(norm(inf.a)),verb+': '+present.a);
  assert.ok(!clues.has(present.a),present.a);clues.add(present.a);
  const collisions=corpus.filter(c=>c.a===present.a&&c.verb!==verb).map(c=>c.id);
  // « il vit » est vivre au présent et voir au passé simple ; la consigne
  // doit expliciter que chaque forme indice appartient à l'indicatif présent.
  assert.deepEqual(collisions,verb==='vivre'?['voir|passé simple|2']:[]);
 }
 assert.equal(clues.size,28);
 const exposed=[];
 for(const c of corpus){
  const escaped=norm(c.a).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  if(new RegExp('(^|[^\\p{L}])'+escaped+'(?=$|[^\\p{L}])','u').test(norm(c.prompt)))exposed.push(c.id);
 }
 assert.equal(exposed.length,28);assert.ok(exposed.every(id=>id.includes('|infinitif présent|')));
});

test('D42 — les 196 lignes et exemples prioritaires reprennent les formes de la référence grammaticale indépendante',()=>{
 const ref=require('./fixtures/conjugaison-reference-38.json').forms;
 let count=0;
 for(const verb of ['cueillir','tenir','voir','recevoir']){
  const ids=Object.keys(ref).filter(id=>id.startsWith(verb+'|'));
  assert.equal(ids.length,49);
  for(const id of ids){
   const row=grimoire.card(id),expected=ref[id];
   assert.equal(row.answer,expected,id);
   assert.equal(row.segments.map(s=>s.text).join(''),expected,id);
   // Exacte forme lexicale dans une phrase, avec limites de mots et casse
   // seulement neutralisée (pour l'impératif en début de réplique).
   const escaped=expected.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
   assert.match(row.example,new RegExp('(^|[^\\p{L}\\p{M}])'+escaped+'(?=$|[^\\p{L}\\p{M}])','iu'),id);
   count++;
  }
 }
 assert.equal(count,196);
});
