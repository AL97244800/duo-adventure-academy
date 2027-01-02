const {test}=require('node:test');
const assert=require('node:assert/strict');
const {encodeLegacyId,decodeLegacyId,describeCard,buildCatalog,MAX_ID_LENGTH}=require('../modules/lumea/adaptive/skills.js');
global.window=global;
require('../modules/lumea/school.js');
require('../modules/lumea/remediation.js');
require('../modules/lumea/adaptive/mastery.js');
const school=global.AcademySchool, rem=global.AcademyRemediation;
const corpus=[...school.cards,...rem.cards];
const catalog=buildCatalog(school,rem);
test('1517 identifiants historiques exacts, réversibles, sans collision ni dépassement',()=>{
  assert.equal(corpus.length,1517);
  assert.equal(catalog.entries.length,1517);
  const keys=new Set();
  for(const card of corpus){
    const id=encodeLegacyId(card.id);
    assert.equal(decodeLegacyId(id),card.id);
    assert.match(id,/^[A-Za-z0-9][A-Za-z0-9_.:|-]{0,95}$/);
    assert.ok(id.length<=MAX_ID_LENGTH);
    assert.ok(!keys.has(id));
    keys.add(id);
    assert.equal(catalog.get(id).cardId,id);
  }
  assert.equal(keys.size,1517);
  assert.notEqual(encodeLegacyId('é'),encodeLegacyId('e\u0301'));
  assert.notEqual(encodeLegacyId('a b'),encodeLegacyId('a\u00a0b'));
});
test('refus des IDs ambigus, malformés et non canoniques',()=>{
  for(const raw of ['',null,'\ud800','é'.repeat(96),'x'.repeat(97)])assert.throws(()=>encodeLegacyId(raw));
  for(const coded of ['','c2:YQ','c1:YQ=','c1:YR','c1:_w','c1:7aCA','c1:A','c1:','c1:YW Jj'])assert.throws(()=>decodeLegacyId(coded));
  assert.equal(decodeLegacyId(encodeLegacyId('\ufeffa')),'\ufeffa');
});
test('cartes conjugaison éligibles exclusivement dès leur échéance exacte',()=>{
  const counts={conjugation:0,'word-list':0,remediation:0};
  for(const entry of catalog.entries){
    counts[entry.type]++;
    if(entry.type!=='conjugation')continue;
    const dayBefore=new Date(Date.parse(entry.introducedOn+'T00:00:00Z')-86400000).toISOString().slice(0,10);
    assert.equal(catalog.eligible(entry.cardId,dayBefore),false);
    assert.equal(catalog.eligible(entry.cardId,entry.introducedOn),true);
  }
  assert.deepEqual(counts,{conjugation:1297,'word-list':156,remediation:64});
  assert.equal(catalog.entries.filter(e=>catalog.eligible(e.cardId,'2026-09-24')).length,0);
  assert.equal(catalog.entries.filter(e=>catalog.eligible(e.cardId,'2027-05-28')).length,1297);
  for(const bad of ['2026-02-29','2026-12-00','2026-1-01',null])assert.throws(()=>catalog.eligible(catalog.entries[0].cardId,bad));
});
test('sans date de liste: choix explicite; remédiation facultative séparée',()=>{
  for(const card of catalog.entries){
    if(card.type==='word-list'){
      assert.equal(catalog.eligible(card.cardId,'2026-12-25'),false);
      assert.equal(catalog.eligible(card.cardId,'2026-12-25',{reviewLists:[card.list]}),true);
      assert.equal(catalog.eligible(card.cardId,'2026-12-25',{reviewLists:[card.list%5+1]}),false);
    }
    if(card.type==='remediation'){
      assert.equal(catalog.eligible(card.cardId,'2026-12-25'),false);
      assert.equal(catalog.eligible(card.cardId,'2026-12-25',{includeRemediation:true}),true);
    }
  }
  assert.throws(()=>catalog.eligible(catalog.entries[0].cardId,'2026-12-25',{reviewLists:[0]}));
  assert.equal(catalog.eligible('c1:eA','2026-12-25'),false);
});
test('catalogue refuse doublons, dates divergentes et types incohérents',()=>{
  assert.throws(()=>buildCatalog({...school,cards:[...school.cards,school.cards[0]]},rem));
  assert.throws(()=>buildCatalog({...school,calendar:[]},rem));
  assert.throws(()=>buildCatalog({...school,cards:[{...school.cards[0],date:'2026-09-26'}]},rem));
  assert.throws(()=>describeCard({...school.cards[0],list:1}));
  assert.throws(()=>buildCatalog(school,{cards:[school.cards[0]]}));
});
test('métadonnées acceptées par projection mastery sans preuve fabriquée',()=>{
  const {summarise}=global.AcademyAdaptiveMastery;
  const parentSkills=require('../modules/lumea/adaptive/import-schema.js').families;
  const match=new Set();
  for(const card of catalog.entries){
    const evt={eventId:'fictif',skillId:card.skillId,cardId:card.cardId,familyId:card.familyId,day:'2026-12-25',outcome:'unassessed',assistance:'unknown',firstAttempt:true};
    const result=summarise([evt],card.skillId);
    assert.equal(result.independent,0);
    if(Object.hasOwn(parentSkills,card.skillId))match.add(card.skillId);
  }
  assert.deepEqual([...match].sort(),Object.keys(parentSkills).sort());
});
