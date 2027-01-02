const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../modules/lumea/adaptive/mastery.js');
const {summarise,MAX_EVENTS}=globalThis.AcademyAdaptiveMastery;
const skill='orthographe.fictive';
function event(n,day,card='a',family='f1',extra={}){
  return {eventId:'e'+n,skillId:skill,cardId:card,familyId:family,day,outcome:'correct',assistance:'none',firstAttempt:true,...extra};
}
const summary=e=>summarise(e,skill);
test('aucune preuve : données insuffisantes ; abandon sans sanction',()=>{
  assert.equal(summary([]).status,'donnees-insuffisantes');
  const s=summary([event(1,'2026-12-24','a','f1',{outcome:'unassessed'})]);
  assert.equal(s.status,'donnees-insuffisantes');assert.equal(s.errors,0);assert.equal(s.nextDue,null);
});
test('succès précoce et répétition le même jour ne repoussent pas le rappel',()=>{
  const s=summary([event(1,'2026-12-24'),event(2,'2026-12-24','b'),event(3,'2026-12-24','b')]);
  assert.equal(s.independent,2);assert.equal(s.repeated,1);assert.equal(s.nextDue,'2026-12-25');assert.equal(s.delayed,0);
});
test('révisions à échéance espacées 1/3/7/14/30, un stade par jour, rattrapage sans pénalité',()=>{
  const e=[event(1,'2026-12-24')];
  for(const [i,d,next,interval] of [[2,'2026-12-27','2026-12-30',3],[3,'2026-12-30','2027-01-06',7],[4,'2027-01-06','2027-01-20',14],[5,'2027-01-20','2027-02-19',30],[6,'2027-02-19','2027-03-21',30]]){
    e.push(event(i,d));const s=summary(e);assert.equal(s.nextDue,next);assert.equal(s.intervalDays,interval);assert.equal(s.delayed,i-1);
  }
  e.push(event(7,'2027-02-19','b'),event(8,'2027-02-19','b'));
  assert.equal(summary(e).delayed,5);assert.equal(summary(e).intervalDays,30);assert.equal(summary(e).nextDue,'2027-03-21');
});
test('aide inconnue ou réponse après correction ne constitue aucune preuve autonome',()=>{
  const s=summary([event(1,'2026-12-24','a','f1',{outcome:'incorrect'}),event(2,'2026-12-24','a'),event(3,'2026-12-24','b','f1',{assistance:'unknown'}),event(4,'2026-12-24','c','f1',{firstAttempt:false}),event(5,'2026-12-24','d','f1',{assistance:'helped'})]);
  assert.equal(s.independent,0);assert.equal(s.errors,1);assert.equal(s.aided,2);assert.equal(s.repeated,1);assert.equal(s.unknown,1);assert.equal(s.nextDue,'2026-12-25');
  const first=summary([event(1,'2026-12-24','a','f1',{outcome:'incorrect'}),event(2,'2026-12-25')]);
  assert.equal(first.delayed,0);assert.equal(first.nextDue,'2026-12-26');
});
test('transfert exige trois items autonomes, deux familles et item inédit de famille déjà travaillée',()=>{
  const base=[event(1,'2026-12-24'),event(2,'2026-12-24','b'),event(3,'2026-12-24','c','f2')];
  assert.equal(summary([...base,event(4,'2026-12-25','d','f3')]).transfer,0);
  assert.equal(summary([...base,event(4,'2026-12-25','a')]).transfer,0);
  const skipped=[...base,event(4,'2026-12-24','d','f2',{outcome:'unassessed'}),event(5,'2026-12-25','d','f2')];
  assert.equal(summary(skipped).transfer,0);
  const trained=[...base,event(4,'2026-12-24','d','f2')];
  assert.equal(summary(trained).transfer,1);assert.equal(summary(trained).status,'en-cours');
  const final=summary([...trained,event(5,'2026-12-25','a')]);
  assert.equal(final.status,'probablement-maitrisee');assert.equal(final.distinctAutonomous,4);
});
test('échec après preuve: à revoir, rappel rapproché sans effacer les preuves ; rattrapage indépendant ultérieur',()=>{
  const base=[event(1,'2026-12-24'),event(2,'2026-12-24','b'),event(3,'2026-12-24','c','f2'),event(4,'2026-12-25','d','f2')];
  base.push(event(5,'2026-12-26','x','f1',{outcome:'incorrect'}));
  const s=summary(base);assert.equal(s.status,'a-revoir');assert.equal(s.transfer,1);assert.equal(s.nextDue,'2026-12-27');
  assert.equal(summary([...base,event(6,'2026-12-27','a')]).status,'probablement-maitrisee');
});
test('journal chronologique, format strict, borné, sans propriété de proposition Parent',()=>{
  const e=event(1,'2026-12-24');
  for(const invalid of [[e,e],[e,event(2,'2026-12-23')],[{...e,day:'2026-02-30'}],[{...e,response:'fictif'}],[{...e,origin:'parent'}],[{...e,firstAttempt:'true'}],[{...e,skillId:'constructor'}],[e,event(2,'2026-12-25','a','f2')],Array(MAX_EVENTS+1).fill(e)])assert.throws(()=>summary(invalid));
});
test('projection sans mutation ni fuite entre compétences',()=>{
  const e=Object.freeze([Object.freeze(event(1,'2026-12-24')),Object.freeze(event(2,'2026-12-25','b','f2',{skillId:'autre'}))]);
  const s=summary(e);assert.equal(s.independent,1);assert.equal(s.delayed,0);
  assert.equal(summarise(e,'autre').independent,1);assert.equal(summarise(e,'inconnue').independent,0);
});
test('jours civils : échéances inchangées au changement d’heure et en année bissextile',()=>{
  let s=summary([event(1,'2027-03-27'),event(2,'2027-03-28')]);
  assert.equal(s.nextDue,'2027-03-31');assert.equal(s.delayed,1);
  s=summary([event(1,'2028-02-28')]);assert.equal(s.nextDue,'2028-02-29');
  s=summary([event(1,'2027-10-30'),event(2,'2027-10-31')]);assert.equal(s.nextDue,'2027-11-03');
});
test('succès sur d’autres cartes le jour de l’erreur n’effacent pas le besoin de consolidation',()=>{
  const base=[event(1,'2026-12-24'),event(2,'2026-12-24','b'),event(3,'2026-12-24','c','f2'),event(4,'2026-12-25','d','f2')];
  base.push(event(5,'2026-12-28','x','f1',{outcome:'incorrect'}),event(6,'2026-12-28','y','f1'),event(7,'2026-12-28','z','f1'));
  const s=summary(base);assert.equal(s.status,'a-revoir');assert.equal(s.delayed,1);assert.equal(s.nextDue,'2026-12-28');
  assert.equal(summary([...base,event(8,'2026-12-29','a')]).status,'probablement-maitrisee');
});
