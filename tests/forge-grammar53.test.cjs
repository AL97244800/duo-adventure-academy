'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const oracle=require('./fixtures/conjugaison-reference-38.json');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync('modules/lumea/school.js','utf8'),ctx);
const School=ctx.window.AcademySchool,J=require('../modules/lumea/adaptive/jan15.js').buildAcademy(School),Study=require('../modules/lumea/adaptive/study-content.js').build(School),Forge=require('../modules/lumea/adaptive/forge-grammar53.js'),M=Forge.build(School,J,Study);
const priority=new Set(['cueillir','tenir','voir','recevoir']);
const normalize=x=>String(x).normalize('NFC').toLowerCase().replace(/’/g,"'");
const part=c=>c.segments.filter(s=>['radical','ending','auxiliary','participle','form'].includes(s.kind)).map(s=>[s.kind,s.text]);
test('D53 : groupes exacts du catalogue indépendant : 28 verbes, 323 familles, 1297 formes ; priorité 48/196',()=>{
 assert.equal(M.verbs.length,28);assert.equal(M.tenses.length,12);assert.equal(M.groups.length,323);assert.equal(M.cards.length,1297);
 assert.equal(M.groups.filter(g=>priority.has(g.verb)).length,48);assert.equal(M.cards.filter(c=>priority.has(c.verb)).length,196);
 assert.deepEqual(M.cards.map(c=>c.id).sort(),Object.keys(oracle.forms).sort());
 for(const c of M.cards){
  assert.equal(c.answer,oracle.forms[c.id],c.id);
  assert.equal(c.segments.map(x=>x.text).join(''),oracle.forms[c.id],c.id);
  assert.ok(c.segments.every(s=>['subject','radical','ending','auxiliary','participle','form','space'].includes(s.kind)&&s.text.length));
  assert.equal(M.evaluate(c.id,oracle.forms[c.id]).ok,true,c.id);
  assert.equal(M.group(c.id),M.group(c.verb,c.tense));
 }
 for(const v of ['être','avoir','placer','envoyer','jeter','appeler'])for(const t of ['passé simple','plus-que-parfait'])assert.equal(M.group(v,t),null);
 assert.equal(M.group('pouvoir','impératif présent'),null);assert.equal(M.group('absent','futur simple'),null);
});
test('D53 : segmentation des quatre verbes, irrégularités, étiquettes et accords indépendamment spécifiés',()=>{
 const exact={
  'cueillir|indicatif présent|0':[['radical','cueill'],['ending','e']],
  'cueillir|futur simple|5':[['radical','cueiller'],['ending','ont']],
  'cueillir|impératif présent|0':[['radical','cueill'],['ending','e']],
  'tenir|indicatif présent|5':[['radical','tienn'],['ending','ent']],
  'tenir|imparfait|3':[['radical','ten'],['ending','ions']],
  'tenir|passé simple|3':[['radical','t'],['ending','înmes']],
  'tenir|conditionnel présent|0':[['radical','tiendr'],['ending','ais']],
  'voir|indicatif présent|3':[['radical','voy'],['ending','ons']],
  'voir|imparfait|4':[['radical','voy'],['ending','iez']],
  'voir|futur simple|0':[['radical','verr'],['ending','ai']],
  'recevoir|indicatif présent|5':[['radical','reçoiv'],['ending','ent']],
  'recevoir|futur simple|0':[['radical','recevr'],['ending','ai']],
  'recevoir|passé simple|4':[['radical','reç'],['ending','ûtes']],
  'recevoir|passé composé|1':[['auxiliary','as'],['participle','reçu']],
  'recevoir|plus-que-parfait|5':[['auxiliary','avaient'],['participle','reçu']],
  'voir|infinitif passé|0':[['auxiliary','avoir'],['participle','vu']],
  'aller|passé composé|5':[['auxiliary','sont'],['participle','allés']],
  'naître|plus-que-parfait|4':[['auxiliary','étiez'],['participle','nés']],
  'avoir|indicatif présent|0':[['form','ai']],
  'être|impératif présent|0':[['form','sois']],
  'prendre|indicatif présent|2':[['form','prend']],
  'faire|indicatif présent|4':[['form','faites']],
  'placer|imparfait|3':[['radical','plac'],['ending','ions']],
  'placer|indicatif présent|3':[['radical','plaç'],['ending','ons']],
  'pouvoir|indicatif présent|0':[['radical','peu'],['ending','x']],
  'vouloir|impératif présent|2':[['form','veuillez']]
 };
 for(const [id,p] of Object.entries(exact))assert.deepEqual(part(M.lesson(id)),p,id);
 for(const g of M.groups){
  assert.equal(g.cards.length,/^(infinitif|participe)/.test(g.tense)?1:g.tense==='impératif présent'?3:6,g.title);
  if(g.tense==='impératif présent')assert.ok(g.cards.every(c=>!c.segments.some(s=>s.kind==='subject')&&c.gridLabel.includes('sans pronom')));
  if(/^(infinitif|participe)/.test(g.tense))assert.ok(g.cards.every(c=>!c.pronoun&&!c.segments.some(s=>s.kind==='subject')));
  if(['passé composé','plus-que-parfait','infinitif passé'].includes(g.tense)){
   assert.match(g.rule,['aller','naître'].includes(g.verb)?/s’accorde avec le sujet/:/Pas d’accord avec le sujet/);
   assert.ok(g.cards.every(c=>c.gridKind==='auxiliary'&&part(c).length===2));
  }
 }
 assert.match(M.group('recevoir','indicatif présent').rule,/Ç devant o/);
 assert.match(M.group('recevoir','futur simple').rule,/recevr-.*Sans cédille/);
 assert.match(M.group('tenir','passé simple').rule,/-înmes/);
 assert.match(M.group('cueillir','futur simple').rule,/cueiller-/);
 assert.match(M.group('voir','imparfait').rule,/yi/);
});
test('D53 : 19455 variantes, choix uniques, assemblages ordonnés, écriture sans corrigé et rappel distinct',()=>{
 let actual=0;
 for(const c of M.cards){
  const prompts=new Set();
  for(let n=0;n<3;n++)for(const st of M.stages){
   const a=M.activity(c.id,st,{variant:n});actual++;assert.ok(a,c.id+' '+st);assert.equal(a.cardId,c.id);assert.ok(a.exposedCardIds.every(id=>M.lesson(id)));
   if(st==='recognize'){assert.ok(a.options.includes(a.target));assert.equal(new Set(a.options).size,a.options.length);assert.equal(a.segments.filter(x=>x.text==='?').length,1);assert.equal(a.assisted,true);}
   if(st==='assembly'){assert.deepEqual([...a.tiles].sort(),[...a.targetTiles].sort());assert.deepEqual(a.targetTiles,c.segments.filter(s=>s.kind!=='space').map(s=>s.text));assert.equal(a.assisted,true);}
   if(st==='transform'){assert.ok(a.example||M.group(c.id).cards.length===1);if(a.example)assert.notEqual(a.example.cardId,c.id);assert.equal(a.assisted,true);}
   if(st==='immediate'||st==='nextDay'){
    assert.equal(a.laterOnly,st==='nextDay');
    assert.equal(a.assisted,st==='immediate'||c.tense==='infinitif présent');
    assert.ok(!Object.hasOwn(a,'target')&&!Object.hasOwn(a,'segments')&&!Object.hasOwn(a,'answer')&&!Object.hasOwn(a,'options'));
    assert.equal(a.recognitionOnly,c.tense==='infinitif présent');
    const text=normalize(a.prompt),ans=normalize(c.answer);
    // Exact lexical boundary, not accidental substring of another word (eu / précieux).
    const escaped=ans.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&');
    assert.equal(new RegExp('(^|[^\\p{L}\\p{M}])'+escaped+'(?=$|[^\\p{L}\\p{M}])','u').test(text),false,c.id+' '+a.prompt);
    assert.ok(!prompts.has(a.prompt),c.id+' '+a.prompt);prompts.add(a.prompt);
    if(a.recognitionOnly)assert.ok(a.exposedCardIds.some(id=>id.startsWith(c.verb+'|')&&!id.includes('|infinitif présent|')),c.id);
   }
  }
  assert.equal(prompts.size,6,c.id);
 }
 assert.equal(actual,19455);
});
test('D53 : homographes et formes visibles marqués avant exposition ; pas de crédit par simple règle ou fragment',()=>{
 const g=M.group('cueillir','indicatif présent');
 assert.ok(g.exposedCardIds.includes('cueillir|impératif présent|0'));
 assert.ok(g.cards.every(c=>g.exposedCardIds.includes(c.id)));
 assert.ok(M.group('recevoir','passé composé').exposedCardIds.includes('recevoir|participe passé|0'));
 assert.ok(M.group('recevoir','passé composé').exposedCardIds.includes('avoir|indicatif présent|0'));
 assert.ok(!M.group('recevoir','futur simple').exposedCardIds.includes('avoir|indicatif présent|0'));
 assert.ok(M.alternative('recevoir|futur simple|0').rule.includes('recevr-'));
 assert.ok(M.alternative('recevoir|passé composé|0').rule.includes('auxiliaire ai'));
 assert.ok(M.group('voir','futur simple').exposedCardIds.includes('voir|infinitif présent|0'));
});
test('D53 : variantes validées par Jan15, aucun relâchement des accents et des personnes',()=>{
 const good=[['aller|passé composé|0','je suis allée'],['pouvoir|indicatif présent|0','je puis'],['vouloir|impératif présent|0','veux'],['naître|infinitif présent|0','naitre']];
 for(const [id,a] of good)assert.equal(M.evaluate(id,a).ok,true,id);
 for(const [id,a] of [['tenir|passé simple|3','nous tinmes'],['recevoir|passé composé|0','j’ai recu'],['cueillir|impératif présent|0','tu cueilles'],['voir|futur simple|0','je verras']])assert.equal(M.evaluate(id,a).ok,false,id);
 assert.equal(M.activity('absent','immediate'),null);assert.equal(M.lesson('absent'),null);assert.equal(M.evaluate('absent','x'),null);assert.equal(M.activity('voir|futur simple|0','bad'),null);assert.equal(M.activity('voir|futur simple|0','immediate',{variant:1001}),null);
 assert.ok(Object.isFrozen(M)&&Object.isFrozen(M.cards)&&Object.isFrozen(M.groups)&&Object.isFrozen(M.lesson('voir|futur simple|0').segments));
});
test('D53 : UMD autonome sans stockage ; lecture du grimoire et du corpus ne les modifient pas',()=>{
 const original=JSON.stringify(School),source=fs.readFileSync('modules/lumea/adaptive/forge-grammar53.js','utf8'),env={AcademyStudyContent:require('../modules/lumea/adaptive/study-content.js')};
 vm.runInNewContext(source,env);
 assert.equal(env.AcademyForgeGrammar53.build(School,J).cards.length,1297);
 assert.equal(JSON.stringify(School),original);
});
