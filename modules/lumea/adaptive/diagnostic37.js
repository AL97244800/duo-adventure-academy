/* D37 : observations sur les formes de conjugaison vérifiées.
 * Pur, sans journal, ni points, ni déduction de maîtrise.
 * Les conseils décrivent une différence visible, jamais sa cause cognitive.
 */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyDiagnostic37=api})(globalThis,()=>{
 'use strict';
 const CATEGORIES=Object.freeze(['radical','terminaison','auxiliaire','participe-passe','accord','accent','personne','temps','pronom','presentation','a-revoir']);
 const normalize=v=>typeof v!=='string'||v.length>256||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(v)?null:v.normalize('NFC').toLowerCase().trim().replace(/[’‘]/g,"'").replace(/\s+/gu,' ').replace(/\s+([!?,.;:])/g,'$1');
 const word=v=>typeof v==='string'&&/^[\p{L}\p{M}]+$/u.test(v);
 function split(v) {
  const match=v.match(/^(je |tu |il |elle |on |nous |vous |ils |elles |j')/u);
  const prefix=match?.[0]||'';
  return {prefix,subject:prefix==="j'"||prefix==='je '?'je':prefix.trim(),body:v.slice(prefix.length)};
 }
 const near=(a,b)=>{
  // Une seule insertion, suppression, substitution ou transposition adjacente.
  if(!a||!b||a===b||Math.abs(a.length-b.length)>1)return false;
  let i=0;while(i<Math.min(a.length,b.length)&&a[i]===b[i])i++;
  if(a.length===b.length)return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
  return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
 };
 const compound=new Set(['passé composé','plus-que-parfait','infinitif passé']);
 const descriptions={
  accent:'Observe les accents et la cédille : ils font partie de la forme demandée.',
  personne:'La personne demandée n’est pas celle de cette forme. Repère le sujet avant de conjuguer.',
  temps:'Cette forme appartient à un autre temps ou mode du verbe. Relis le temps demandé.',
  presentation:'La forme verbale correspond au modèle demandé ; seul le format de la réponse diffère. Recopie la présentation de l’exercice.',
  pronom:'Vérifie le pronom sujet et son élision. À l’impératif et dans les formes non personnelles, aucun pronom sujet n’est demandé.',
  'a-revoir':'Compare la consigne à la forme attendue : plusieurs explications restent possibles.'
 };
 const result=(ok,rule,category,feedback)=>Object.freeze({ok,rule,category,feedback});
 function build(school,Jan15,Study){
  if(!Jan15||typeof Jan15.buildAcademy!=='function'||!Study||typeof Study.build!=='function')throw Error('Corpus et évaluateur D37 requis');
  const legacy=Jan15.buildAcademy(school),study=Study.build(school),priority=new Set(Jan15.VERBS),rows=new Map(),byVerb=new Map(),auxForms=new Set(),auxComplete=new Set(),knownParts=new Set();
  for(const card of school.cards){
   if(!card?.verb)continue;
   const row=study.card(card.id),target=normalize(card.a);
   if(row.tense==='participe passé')knownParts.add(target);
   if(['être','avoir'].includes(row.verb)&&!compound.has(row.tense)&&!row.tense.startsWith('participe')){auxForms.add(split(target).body);auxComplete.add(target);}
   if(!priority.has(row.verb))continue;
   const segments=Object.fromEntries(row.segments.map(s=>[s.kind,normalize(s.text)]));
   const entry={row,target,segments,...split(target)};
   rows.set(card.id,entry);
   if(!byVerb.has(row.verb))byVerb.set(row.verb,[]);
   byVerb.get(row.verb).push(entry);
  }
  const feedback=(category,e)=>{
   const {row,segments:s}=e;
   let hint=descriptions[category];
   if(category==='radical')hint='Observe le radical '+s.radical+'-. Il peut changer selon le temps et la personne.';
   if(category==='terminaison')hint='Observe la terminaison -'+s.termination+' pour le temps et la personne demandés.';
   if(category==='auxiliaire')hint='Pour ce verbe, la construction demandée emploie avoir : ici '+s.auxiliary+', suivi du participe passé.';
   if(category==='participe-passe')hint='La forme du participe passé attendue ici est '+s.participle+'. Ne la confonds pas avec l’infinitif ou une forme conjuguée.';
   if(category==='accord')hint=row.tense==='participe passé'?'Le tableau demande le masculin singulier.':'Dans cet exercice, aucun complément d’objet direct placé avant le verbe n’est donné : la forme attendue avec avoir est celle de base.';
   return hint+' Forme attendue : '+row.answer+'.';
  };
  function classify(id,response){
   const old=legacy.classify(id,response);
   if(old.ok)return result(true,null,null,null);
   const e=rows.get(id),actual=normalize(response);
   if(!e||!actual)return result(false,old.rule,old.rule,descriptions[old.rule]||descriptions['a-revoir']);
   const done=c=>result(false,old.rule,c,feedback(c,e));
   if(old.rule==='pronom')return done('presentation');
   if(old.rule!=='a-revoir')return done(old.rule);
   const family=byVerb.get(e.row.verb),a=split(actual),s=e.segments;
   // Une forme canonique concurrente dont le temps et la personne ne sont pas
   // univoques reste indéterminée ; ne pas la requalifier par simple suffixe.
   if(family.some(other=>other.target===actual))return done('a-revoir');
   if(actual.replace(/[.!?]$/u,'')===e.target)return done('presentation');
   if(a.body===e.body&&a.prefix!==e.prefix){
    if(e.subject==='il'&&['elle','on'].includes(a.subject)||e.subject==='ils'&&a.subject==='elles')return done('presentation');
    return done('pronom');
   }
   if(a.prefix===e.prefix&&a.prefix&&split(a.body).prefix===a.prefix&&split(a.body).body===e.body)return done('presentation');
   // Un pronom différent et une forme différente signalent potentiellement
   // deux écarts. L'élision je/j' est tolérée ici pour reconnaître l'auxiliaire.
   if(a.subject!==e.subject)return done('a-revoir');
   if(compound.has(e.row.tense)){
    const parts=a.body.split(' ');
    if(parts.length!==2||!parts.every(word)||!s.auxiliary||!s.participle)return done('a-revoir');
    const [aux,pp]=parts;
    if(aux!==s.auxiliary&&pp===s.participle&&auxForms.has(aux)&&(a.subject!=='je'||(a.prefix==="j'")===/^[aàâeéèêëiîïoôuùûü]/u.test(aux))&&(a.prefix===e.prefix||auxComplete.has(a.prefix+aux)))return done('auxiliaire');
    if(a.prefix===e.prefix&&aux===s.auxiliary&&pp!==s.participle){
     if(['e','s','es'].some(end=>pp===s.participle+end))return done('accord');
     if(knownParts.has(pp)||family.some(other=>other.body===pp)||near(pp,s.participle))return done('participe-passe');
    }
    return done('a-revoir');
   }
   if(a.prefix!==e.prefix||!word(a.body))return done('a-revoir');
   if(e.row.tense==='participe passé'){
    if(s.participle&&['e','s','es'].some(end=>a.body===s.participle+end))return done('accord');
    if(s.participle&&(knownParts.has(a.body)||near(a.body,s.participle)))return done('participe-passe');
    return done('a-revoir');
   }
   const {radical:r,termination:t}=s;
   if(!r||!t)return done('a-revoir');
   const stems=family.map(x=>x.segments.radical).filter(Boolean),endings=family.map(x=>x.segments.termination).filter(Boolean);
   // Une région inchangée et l'autre variation identifiable. Ne pas
   // inventer un radical/une terminaison quand les deux lectures concordent
   // ou quand un découpage alternatif est également possible.
   const candidateStem=a.body.endsWith(t)?a.body.slice(0,-t.length):'';
   const candidateEnd=a.body.startsWith(r)?a.body.slice(r.length):'';
   const stemDiff=word(candidateStem)&&candidateStem!==r&&(stems.includes(candidateStem)||r.length>=2&&near(candidateStem,r));
   const endDiff=word(candidateEnd)&&candidateEnd!==t&&(endings.includes(candidateEnd)||near(candidateEnd,t));
   if(stemDiff!==endDiff)return done(stemDiff?'radical':'terminaison');
   return done('a-revoir');
  }
  return Object.freeze({classify});
 }
 return Object.freeze({build,CATEGORIES});
});
