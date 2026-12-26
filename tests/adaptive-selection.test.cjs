const {test}=require('node:test');
const assert=require('node:assert/strict');
const {buildCatalog}=require('../modules/lumea/adaptive/skills.js');
const {select}=require('../modules/lumea/adaptive/selection.js');
global.window=global;
require('../modules/lumea/school.js');
require('../modules/lumea/remediation.js');
require('../modules/lumea/adaptive/mastery.js');
const catalog=buildCatalog(global.AcademySchool,global.AcademyRemediation),mastery=global.AcademyAdaptiveMastery;
const day='2026-12-25';
const eligible=catalog.entries.filter(c=>c.type==='conjugation'&&catalog.eligible(c.cardId,day));
const skill=eligible[0].skillId, pool=eligible.filter(c=>c.skillId===skill);
const a=pool[0], b=pool.find(c=>c.familyId===a.familyId&&c!==a), c=pool.find(c=>c.familyId!==a.familyId);
const evt=(card,i,d=day,extra={})=>({eventId:'e'+i,cardId:card.cardId,skillId:card.skillId,familyId:card.familyId,day:d,firstAttempt:true,outcome:'correct',assistance:'none',...extra});
const pick=(journal=[],d=day,opts={})=>select(catalog,mastery,journal,d,opts);
test('calendrier réel : aucune carte anticipée, ni liste ni remédiation implicite',()=>{
  assert.equal(pick([],'2026-09-24'),null);
  for(const d of ['2026-09-25',day,'2027-05-28']){
    const recommendation=pick([],d);
    assert.ok(catalog.eligible(recommendation.cardId,d));
    assert.equal(catalog.get(recommendation.cardId).type,'conjugation');
  }
  assert.equal(catalog.get(pick([],'2026-09-24',{reviewLists:[2]}).cardId).list,2);
  assert.equal(catalog.get(pick([],'2026-09-24',{includeRemediation:true}).cardId).type,'remediation');
});
test('rappel dû prioritaire et date originale conservée malgré retard',()=>{
  const result=pick([evt(a,1,'2026-12-20')]);
  assert.equal(result.skillId,skill);assert.equal(result.reason,'rappel-du');
  assert.equal(result.dueOn,'2026-12-21');
  assert.notEqual(result.cardId,a.cardId);
  assert.equal(mastery.summarise([evt(a,1,'2026-12-20')],skill).nextDue,'2026-12-21');
});
test('candidat de transfert inédit après trois items et deux familles',()=>{
  const j=[evt(a,1),evt(b,2),evt(c,3)];
  const result=pick(j);
  assert.equal(result.reason,'transfert-candidat');
  assert.equal(result.unseen,true);assert.equal(result.transferCandidate,true);
  assert.ok([a.familyId,c.familyId].includes(catalog.get(result.cardId).familyId));
  const abandon=evt(catalog.get(result.cardId),4,day,{outcome:'unassessed'});
  const next=pick([...j,abandon]);
  assert.notEqual(next.cardId,result.cardId);
  assert.equal(mastery.summarise([...j,abandon],skill).transfer,0);
});
test('consolidation propose un autre item et ne transforme pas aide en maîtrise',()=>{
  const j=[evt(a,1,day,{assistance:'helped'})];
  const result=pick(j);
  assert.equal(result.reason,'consolidation');assert.equal(result.skillId,skill);
  assert.notEqual(result.cardId,a.cardId);
  assert.equal(mastery.summarise(j,skill).independent,0);
});
test('recommandation déterministe immuable, exclusion et refus des journaux incohérents',()=>{
  const journal=Object.freeze([Object.freeze(evt(a,1))]);
  const first=pick(journal);assert.deepEqual(first,pick(journal));assert.ok(Object.isFrozen(first));
  assert.notEqual(first.cardId,pick(journal,day,{exclude:[first.cardId]}).cardId);
  for(const bad of [[evt(a,1,'2026-12-26')],[evt(a,1,day,{familyId:'autre'})],[evt(a,1,day,{response:'fictif'})],[evt(a,1),evt(a,1)]])assert.throws(()=>pick(bad));
  assert.throws(()=>pick([],'2026-02-29'));
  assert.throws(()=>pick([],day,{reviewLists:[6]}));
});
test('un abandon ou une réponse le même jour ne reparaît pas même lorsque tout est épuisé',()=>{
  const tiny=buildCatalog({cards:[global.AcademySchool.cards.find(x=>x.id===require('../modules/lumea/adaptive/skills.js').decodeLegacyId(a.cardId))],calendar:global.AcademySchool.calendar},{cards:[]});
  for(const outcome of ['unassessed','incorrect','correct']){
    assert.equal(select(tiny,mastery,[evt(a,1,day,{outcome})],day),null);
  }
  assert.equal(select(tiny,mastery,[evt(a,1,'2026-12-24')],day).reason,'rappel-du');
});
test('après deux difficultés le même jour, la recommandation change de compétence',()=>{
  const j=[evt(a,1,day,{outcome:'incorrect'}),evt(b,2,day,{assistance:'unknown'})];
  const result=pick(j);assert.ok(result);assert.notEqual(result.skillId,skill);
});
