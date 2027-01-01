'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../modules/lumea/school.js'),'utf8'),ctx);
const school=ctx.window.AcademySchool,J=require('../modules/lumea/adaptive/jan15.js'),R=require('../modules/lumea/adaptive/recevoir-futur52.js');
const jan=J.buildAcademy(school),r=R.build(school,jan);
// Independent grammatical facts, Académie française, active voice:
// https://www.dictionnaire-academie.fr/conjuguer/A9R0843
const verified=['je recevrai','tu recevras','il recevra','nous recevrons','vous recevrez','ils recevront'];
const id=i=>'recevoir|futur simple|'+i;
test('Six futures exacts, une cible enseignée, radical invariant et terminaisons',()=>{
 assert.equal(r.cards.length,6);assert.deepEqual(r.cards.map(c=>c.id),verified.map((_,i)=>id(i)));
 for(let i=0;i<6;i++){let lesson=r.lesson(id(i));assert.equal(lesson.answer,verified[i]);assert.equal(lesson.radical,'recevr');assert.equal(lesson.pronoun+' '+lesson.radical+lesson.ending,verified[i]);assert.equal(r.evaluate(id(i),verified[i]).ok,true);assert.ok(lesson.example.includes(verified[i]));assert.ok(lesson.assisted);assert.ok(lesson.exposedCardIds.includes(id(i)));assert.deepEqual(lesson.contrast,{je:verified[0],nous:verified[3]});assert.ok(lesson.exposedCardIds.includes(id(0))&&lesson.exposedCardIds.includes(id(3)));let alt=r.alternative(id(i));assert.equal(alt.answer,verified[i]);assert.ok(alt.assisted&&alt.exposedCardIds.includes(id(i)));}
 assert.equal(r.evaluate(id(0),'je reçe vra i').ok,false);
 assert.equal(r.evaluate(id(0),'je recevrais').ok,false);
 assert.equal(r.evaluate(id(3),'nous recevront').ok,false);
 assert.equal(r.evaluate(id(3),'recevrons').ok,false);
});
test('Reconnaissance unique, manipulation guidée, transformation réelle, restitution distinguée sans faux résultat',()=>{
 for(let i=0;i<6;i++)for(let v=0;v<30;v++){
  const choice=r.activity(id(i),'recognize',{variant:v});assert.equal(choice.options.length,3);assert.equal(new Set(choice.options).size,3);
  assert.deepEqual(choice.options.filter(x=>r.evaluate(id(i),x).ok),[verified[i]]);assert.ok(choice.assisted&&choice.exposedCardIds.includes(id(i)));
  const assemble=r.activity(id(i),'assembly',{variant:v});assert.notEqual(assemble.tiles.join(''),verified[i]);assert.deepEqual([...assemble.tiles.join('')].sort(),[...verified[i]].sort());
  assert.equal(assemble.tiles.length,3);assert.ok(assemble.assisted&&assemble.exposedCardIds.includes(id(i)));
  const transform=r.activity(id(i),'transform',{variant:v});assert.notEqual(transform.example.cardId,id(i));assert.equal(r.evaluate(transform.example.cardId,transform.example.answer).ok,true);assert.equal(r.evaluate(id(i),transform.example.answer).ok,false);assert.ok(transform.exposedCardIds.includes(transform.example.cardId));assert.ok(transform.assisted);
  const immediate=r.activity(id(i),'immediate',{variant:v}),next=r.activity(id(i),'nextDay',{variant:v});
  assert.ok(immediate.assisted);assert.equal(immediate.prompt.match(/…/gu).length,1);assert.equal(next.prompt.match(/…/gu).length,1);
  assert.equal(next.assisted,false);assert.equal(next.laterOnly,true);assert.deepEqual(next.exposedCardIds,[]);
  assert.notEqual(immediate.prompt,next.prompt);assert.ok(!JSON.stringify(next).includes(verified[i]));
 }
 for(let i=0;i<6;i++){const a=new Set([0,1,2].map(variant=>r.activity(id(i),'immediate',{variant}).prompt));assert.equal(a.size,3);for(let variant=0;variant<3;variant++)assert.ok(!a.has(r.activity(id(i),'nextDay',{variant}).prompt));}
 assert.ok(!('record' in r)&&!('reward' in r)&&!('save' in r)&&!('proof' in r));
});
test('Limite fermée à recevoir au futur, aucune extension ni réponse inventée',()=>{
 assert.equal(r.lesson('tenir|futur simple|0'),null);assert.equal(r.alternative('recevoir|passé simple|0'),null);assert.equal(r.activity('voir|futur simple|0','assembly'),null);assert.equal(r.evaluate('recevoir|imparfait|0','je recevais'),null);
 assert.equal(r.activity(id(0),'other'),null);assert.equal(r.activity(id(0),'nextDay',null),null);assert.equal(r.activity(id(0),'nextDay',{variant:-1}),null);
 const broken={...school,cards:school.cards.map(c=>c.id===id(0)?{...c,a:'je recevrais'}:c)};
 assert.throws(()=>R.build(broken,jan),/Forme de recevoir non vérifiée/);
});
