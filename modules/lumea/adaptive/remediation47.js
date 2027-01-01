/* D47 - Contrat pur de remédiation. Aucune écriture, récompense ou preuve NAL.
 * Le verdict Jan15 précède toute description visuelle ou pédagogique. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyRemediation47=api})(globalThis,()=>{
 'use strict';
 const LABELS=Object.freeze({
  radical:'Radical',terminaison:'Terminaison',auxiliaire:'Auxiliaire','participe-passe':'Participe passé',accord:'Accord',accent:'Graphie et accents',personne:'Personne',temps:'Temps ou mode',pronom:'Pronom',presentation:'Présentation de la réponse','a-revoir':'Écart non identifié'
 });
 // Aucun radical, suffixe, auxiliaire ou exemple corrigé dans les indices
 // automatiques. Les formes exactes ne deviennent disponibles qu'au dévoilement.
 const HINTS=Object.freeze({
  radical:'Repère le radical. Il peut changer selon le temps et la personne.',
  terminaison:'Relis le temps et la personne, puis vérifie la terminaison.',
  auxiliaire:'Vérifie quel auxiliaire et quelle forme demande ce temps composé.',
  'participe-passe':'Distingue le participe passé de l’infinitif et des formes conjuguées.',
  accord:'Relis la consigne d’accord ; dans cet exercice, quelle forme est demandée ?',
  accent:'Vérifie les accents et la cédille, sans changer les autres lettres.',
  personne:'Repère la personne dans la consigne puis vérifie la conjugaison correspondante.',
  temps:'Relis le temps ou le mode demandé avant de conjuguer.',
  pronom:'Vérifie la présence, la personne et l’élision du pronom selon la consigne.',
  presentation:'Relis la présentation demandée : sujet, élision et ponctuation.',
  'a-revoir':'Relis la consigne et compare les éléments de la forme demandée. Plusieurs explications restent possibles.'
 });
 const note='Différences visuelles avec la forme présentée, et non liste certaine de toutes les fautes. Le verdict tient compte des variantes acceptées par la consigne.';
 const normalize=v=>typeof v!=='string'||v.length>256||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(v)?null:v.normalize('NFC').toLowerCase().trim().replace(/[’‘]/g,"'").replace(/\s+/gu,' ').replace(/\s+([!?,.;:])/g,'$1');
 const body=v=>v.replace(/^(?:je |tu |il |nous |vous |ils |j')/u,'');
 function build(school,Jan15,StudyContent,Diagnostic37){
  if(!Array.isArray(school?.cards)||typeof Jan15?.buildAcademy!=='function'||typeof StudyContent?.build!=='function'||typeof Diagnostic37?.build!=='function')throw Error('Catalogue et vérificateurs D47 requis.');
  const jan=Jan15.buildAcademy(school),study=StudyContent.build(school),diagnostic=Diagnostic37.build(school,Jan15,StudyContent),rows=new Map();
  for(const card of school.cards){if(!card?.verb)continue;const row=study.card(card.id);if(!row||!jan.classify(card.id,row.answer).ok||row.segments.map(x=>x.text).join('')!==row.answer)throw Error('Forme D47 incohérente.');rows.set(card.id,row);}
  const priority=Array.from(rows.values()).filter(r=>Jan15.VERBS.includes(r.verb));
  if(priority.length!==196)throw Error('Corpus prioritaire D47 incomplet.');
  function describe(cardId,response){
   const row=rows.get(cardId),valid=normalize(response);
   if(!row||!valid)return Object.freeze({status:'invalid',cardId:row?cardId:null,ok:false,rule:null,category:null,label:null,hint:null});
   const verdict=jan.classify(cardId,response);
   if(verdict.ok)return Object.freeze({status:'correct',cardId,ok:true,rule:null,category:null,label:null,hint:null});
   // The existing D42 diagnostic can name visible differences, not infer
   // cognitive causes. Its feedback includes the answer: do not expose here.
   const observed=diagnostic.classify(cardId,response);
   if(observed.ok)throw Error('Verdicts pédagogiques incohérents.');
   const category=Object.hasOwn(LABELS,observed.category)?observed.category:'a-revoir';
   return Object.freeze({status:'error',cardId,ok:false,rule:verdict.rule,category,label:LABELS[category],hint:HINTS[category]});
  }
  // Explicit reveal only. Caller must first persist exposure through the
  // existing D35/D34 semantics and stop safely on failed save.
  function reveal(cardId,response){
   const observed=describe(cardId,response);if(observed.status!=='error')return null;
   const row=rows.get(cardId),table=study.table(row.verb,row.tense);
   return Object.freeze({cardId,category:observed.category,answer:row.answer,segments:row.segments,
    explanation:row.explanation,observationExplanation:diagnostic.classify(cardId,response).feedback,lesson:table.lesson,comparisonLabel:note});
  }
  // A genuinely different *catalogue form*, not a claim of prior novelty or
  // new independent proof. Do not select an identically spelled verb body.
  // Never synthesize a form, and never go outside the chosen programme.
  function similar({cardId,program=jan.defaultProgram,exclude=[]}={}){
   const row=rows.get(cardId),p=jan.validateProgram(program);
   if(!row||!p||!Array.isArray(exclude)||exclude.length>rows.size||exclude.some(id=>!rows.has(id))||!p.verbs.includes(row.verb)||!p.tenses.includes(row.tense))return null;
   const skip=new Set(exclude),answer=body(normalize(row.answer));
   const parts=['passé composé','plus-que-parfait','infinitif passé','participe passé'];
   const rank=x=>x.verb===row.verb&&x.tense===row.tense?0:x.verb===row.verb&&parts.includes(x.tense)&&parts.includes(row.tense)?1:x.verb===row.verb?2:x.tense===row.tense?3:Infinity;
   const pool=Array.from(rows.values()).filter(x=>x.cardId!==cardId&&!skip.has(x.cardId)&&p.verbs.includes(x.verb)&&p.tenses.includes(x.tense)&&body(normalize(x.answer))!==answer&&Number.isFinite(rank(x)));
   pool.sort((a,b)=>rank(a)-rank(b)||a.cardId.localeCompare(b.cardId,'fr'));
   const candidate=pool[0];if(!candidate)return null;
   const relations=['same-verb-tense','same-verb-compound','same-verb','same-tense'];
   return Object.freeze({cardId:candidate.cardId,relation:relations[rank(candidate)],assisted:true});
  }
  // D48 : encadrer le guidage de manière réellement utile sans écrire la
  // forme-cible (ni une forme synonyme d'une autre personne). Les exemples
  // sont exclusivement les lignes déjà vérifiées et leur consigne.
  const tokens=text=>typeof text==='string'?(text.normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").match(/[\p{L}\p{M}]+/gu)||[]):[];
  const contains=(text,part)=>{const a=tokens(text),b=tokens(part);return b.length>0&&a.some((_,i)=>b.every((v,j)=>a[i+j]===v));};
  const compound=new Set(['passé composé','plus-que-parfait','infinitif passé']);
  const segment=(r,kind)=>r.segments.find(s=>s.kind===kind)?.text||null;
  const tenseAux={'passé composé':'au présent de l’indicatif','plus-que-parfait':'à l’imparfait','infinitif passé':'à l’infinitif'};
  const ppClues={cueillir:'Retrouve le radical cueill- des formes du présent.',tenir:'Retrouve le radical ten- que tu connais avec nous au présent.',voir:'Mémorise le début très court v- du participe de ce verbe.',recevoir:'Retrouve le radical reç- de la série du passé simple ; la cédille reste devant u.'};
  const tenseMeaning={
   'indicatif présent':'Le présent décrit notamment une action actuelle ou habituelle.',
   imparfait:'L’imparfait décrit notamment un état ou une habitude dans le passé.',
   'futur simple':'Le futur place une action dans l’avenir.',
   'conditionnel présent':'Le conditionnel exprime notamment une éventualité ; son radical est celui du futur.',
   'passé simple':'Le passé simple raconte souvent une action achevée dans un récit écrit.',
   'impératif présent':'L’impératif donne notamment une consigne ou un conseil.'
  };
  function stemRule(row){
   const stem=segment(row,'radical');
   if(['futur simple','conditionnel présent'].includes(row.tense)){
    const msg={cueillir:'Dans ce modèle, garde e devant le r final du radical, pas i.',tenir:'Le radical change et contient dr à la fin.',voir:'Le radical change et comporte deux r.',recevoir:'Le radical ne comporte pas de cédille devant e.'}[row.verb];
    return 'Le futur et le conditionnel utilisent le même radical '+stem+'-. '+msg+' '+(row.tense==='conditionnel présent'?'Ajoute les terminaisons de l’imparfait.':'Ajoute les terminaisons du futur.');
   }
   if(['imparfait','participe présent'].includes(row.tense)){
    const present=study.card(row.verb+'|indicatif présent|3'),p=segment(present,'radical');
    return 'Prends la forme au présent avec nous, puis enlève -ons pour obtenir '+p+'-. '+(row.tense==='participe présent'?'Ajoute -ant.':'Ajoute une terminaison de l’imparfait.');
   }
   if(row.tense==='indicatif présent'||row.tense==='impératif présent'){
    const base=study.table(row.verb,'indicatif présent'),stems=[...new Set(base.rows.map(r=>segment(r,'radical')).filter(Boolean))];
    const clue=row.verb==='cueillir'?'Ce modèle en -ir suit au présent la série e, es, e au singulier.':row.verb==='recevoir'?'Le c prend une cédille devant o pour garder le son /s/, mais pas devant e.':'Le radical varie selon la personne : compare singulier et pluriel.';
    return clue+' Dans ce modèle, observe les radicaux '+stems.map(x=>x+'-').join(', ')+'. Ici, le radical à reconnaître est '+stem+'-.';
   }
   if(row.tense==='passé simple'){
    const series={cueillir:'en i',tenir:'en in',voir:'en i',recevoir:'en u'}[row.verb];
    return 'Ce modèle suit la série '+series+' du passé simple, différente de celle du présent. '+(row.verb==='tenir'?'Ne confonds pas les formes du présent en ien avec la série du passé simple en in.':'')+' Repère le radical '+stem+'- dans le tableau et choisis sa terminaison.';
   }
   return stem?'Repère d’abord le radical '+stem+'- sans encore écrire la forme entière.':null;
  }
  function mechanism(row){
   const {tense}=row,table=study.table(row.verb,tense),stem=segment(row,'radical');
   if(compound.has(tense))return tense==='infinitif passé'?'Laisse avoir à l’infinitif, sans sujet, puis retrouve le participe passé au masculin singulier.':'Pour ces quatre verbes, construis d’abord l’auxiliaire avoir '+tenseAux[tense]+', puis le participe passé au masculin singulier dans cet exercice.';
   if(tense==='participe passé')return 'La consigne demande le participe passé de base au masculin singulier, distinct de l’infinitif. Dans ce modèle, la dernière lettre est '+(row.verb==='cueillir'?'i':'u')+'.';
   if(tense==='infinitif présent')return 'Retrouve la forme du dictionnaire, sans sujet ni terminaison personnelle. Le groupe final de ce modèle est -'+(row.verb==='voir'||row.verb==='recevoir'?'oir':'ir')+'.';
   if(tense==='participe présent')return 'Le participe présent se construit ici sur le radical de la première personne du pluriel au présent, sans -ons, avec la terminaison -ant. Il reste invariable comme verbe.';
   const endings=table.rows.map(r=>segment(r,'termination')).filter(Boolean);
   const personCount=tense==='impératif présent'?'Les trois personnes de l’impératif sont tu, nous, vous, mais le sujet ne s’écrit pas.':'Les six personnes suivent l’ordre je, tu, il, nous, vous, ils.';
   if(endings.length===table.rows.length)return tenseMeaning[tense]+' '+personCount+' Terminaisons de ce modèle dans cet ordre : '+endings.map(x=>'-'+x).join(', ')+'.';
   return stem?'Repère le radical, puis choisis la terminaison en fonction du temps et de la personne.':'Observe le temps, la personne et la forme complète dans le tableau.';
  }
  function guidance(row,category,strategy){
   const stem=segment(row,'radical'),base=mechanism(row),isCompound=compound.has(row.tense),impersonal=/^(infinitif|participe)/u.test(row.tense),infPast=row.tense==='infinitif passé',pastPart=row.tense==='participe passé';
   let where,why,rule,how;
   switch(category){
   case 'radical':
    where='Le début de la forme verbale : le radical semble différent.';
    why='Le radical des verbes irréguliers peut varier selon le temps ou la personne. Coller mécaniquement une terminaison à l’infinitif ne suffit pas.';
    rule=stemRule(row)||base;
    how=strategy===1?(impersonal?'Pars du radical, retrouve la fin propre à ce mode non personnel, puis réunis les deux parties sans sujet.':'Pars de ce radical seul, repère la personne, puis retrouve sa terminaison dans la série. N’écris la forme entière qu’après ce choix.'):'Compare les exemples du tableau : repère ce qui change au début, distingue ce qui reste à la fin, puis applique la même opération à la consigne.';break;
   case 'terminaison':
    where='La fin de la forme verbale : la terminaison semble différente.';
    why=impersonal?'Ce mode n’est pas conjugué en personne. Il a sa propre terminaison.':'La terminaison code notamment le temps et la personne. Un radical correct peut être suivi de la mauvaise fin.';
    rule=base;
    how=strategy===1?(impersonal?'Garde le début de la forme et retrouve la fin de ce mode sans sujet.':'Garde le début de la forme, compte la personne dans la série des terminaisons, puis choisis la bonne fin.'):(impersonal?'Compare les modes des exemples, masque le tableau et restitue la fin propre au mode demandé.':'Cache le tableau, prononce mentalement les personnes dans l’ordre et retrouve la fin correspondante. Vérifie ensuite uniquement cette partie.');break;
   case 'auxiliaire':
    where='Le premier mot verbal du temps composé : l’auxiliaire semble différent.';
    why=infPast?'L’infinitif passé combine deux mots sans sujet : l’auxiliaire reste à l’infinitif.':'Un temps composé combine deux mots ; l’auxiliaire indique la personne et le temps de construction.';
    rule=infPast?'Pour l’infinitif passé, laisse avoir à l’infinitif, sans sujet, puis retrouve le participe passé.':isCompound?'Ces quatre verbes se construisent avec avoir. Pour '+row.tense+', mets cet auxiliaire '+tenseAux[row.tense]+'.':base;
    how=strategy===1?(infPast?'Dans le premier mot, garde l’infinitif de l’auxiliaire ; retrouve ensuite le participe passé dans le deuxième. Ne mets aucun sujet.':'Conjugue d’abord l’auxiliaire à la personne demandée ; garde ensuite le participe passé séparé.'):(infPast?'Écris mentalement deux cases : auxiliaire à l’infinitif / participe passé. Compare les deux cases des exemples ; restitue-les sans les précéder d’un sujet.':'Écris mentalement deux cases : auxiliaire / participe. Compare les auxiliaires des exemples, puis retrouve celui qui correspond au temps et au sujet dans ta première case.');break;
   case 'participe-passe':
    where='Le participe passé (seul, ou après l’auxiliaire) semble différent.';
    why='Le participe passé n’est ni l’infinitif, ni une autre forme conjuguée. Il a sa propre graphie.';
    rule=(strategy===2?ppClues[row.verb]+' Retrouve la fin du participe dans ce modèle.':'Pour ce modèle, le participe passé de base finit par '+(row.verb==='cueillir'?'i':'u')+'.')+' '+(isCompound?'Garde-le dans la deuxième case du temps composé.':'Retrouve seulement la forme de base demandée.');
    how=strategy===1?'Retrouve la forme de base du verbe, vérifie la dernière lettre puis, s’il faut deux mots, replace-la après l’auxiliaire.':'Dans les exemples, sépare le participe de l’auxiliaire et compare la fin des participes. Pense à la famille du verbe, puis retrouve sa graphie sans recopier l’autre modèle.';break;
   case 'accord':
    where='La terminaison d’accord du participe passé semble différente.';
    why=pastPart?'La forme de base demandée dans le tableau n’est pas un emploi en contexte avec un sujet ou un complément.':'Avec avoir, le participe ne s’accorde normalement pas avec le sujet ; il faut regarder si un complément direct le précède.';
    rule=row.tense==='participe passé'?'Le tableau demande explicitement la forme de base au masculin singulier.':'Ici, l’exercice ne donne pas de complément d’objet direct placé avant le verbe : conserve le participe de base au masculin singulier.';
    how=strategy===1?(pastPart?'Retranche une éventuelle marque du féminin ou du pluriel et écris seulement la forme de base demandée.':'Cherche le complément dans la consigne ; s’il n’est pas placé avant, ne rajoute pas de marque du féminin ou du pluriel.'):(pastPart?'Compare les participes de base des exemples, puis masque-les et restitue celui demandé sans ajouter de marque d’accord.':infPast?'Compare les deux mots des exemples sans sujet ; le participe demandé reste la forme de base.':'Compare les exemples : change mentalement la personne du sujet et observe que, dans ces exercices avec avoir, le participe de base reste inchangé.');break;
   case 'accent':
    where='La graphie semble différente : accent ou cédille.';
    why='Ces marques distinguent des formes et parfois des sons ; on ne peut pas les retirer comme une simple décoration.';
    rule=(row.verb==='recevoir'?'La cédille sur c conserve le son /s/ devant o ou u ; devant e, le c fait déjà /s/ sans cédille. ':'')+(!/\p{M}/u.test(row.answer.normalize('NFD'))?'La forme demandée n’a pas de marque d’accent ni de cédille.':/[îû]/u.test(row.answer)?'Dans la série du passé simple, nous et vous portent ici un accent circonflexe sur la voyelle i ou u.':row.tense==='passé simple'?'Dans cette série du passé simple, compare les marques des personnes nous et vous à celles des autres personnes.':'Vérifie les marques écrites dans le modèle de ce temps.');
    how=!/\p{M}/u.test(row.answer.normalize('NFD'))?(strategy===1?'Repère le signe ajouté sur une lettre et retire-le ; conserve les autres lettres si elles sont correctes.':'Compare une forme sans marque et une forme qui en exige une dans le modèle. Vérifie que le signe est nécessaire à cet endroit avant de le conserver.'):(strategy===1?'Relis la forme lettre par lettre : localise la voyelle ou le c qui demande une marque. Corrige seulement ce point si le reste est juste.':'Observe dans le tableau la présence ou l’absence de marque sur une autre forme : repère la lettre concernée et la raison, puis vérifie cette lettre dans ta propre réponse.');break;
   case 'personne':
    where='La forme reconnue semble correspondre à une autre personne.';
    why='À l’intérieur du même temps, le sujet peut modifier la fin ou même le radical du verbe.';
    rule=base;
    how=impersonal?'Ne choisis pas de personne ; retrouve la forme de ce mode sans sujet.':strategy===1?'Entoure mentalement le sujet demandé et retrouve sa place dans l’ordre des personnes. Choisis ensuite la forme correspondant à cette place.':'Compare deux personnes du même verbe. Repère ce qui change entre elles, puis remplace mentalement leur sujet par celui de ta consigne.';break;
   case 'temps':
    where='La forme reconnue semble appartenir à un autre temps ou mode.';
    why=impersonal?'Une forme non personnelle ne se conjugue pas selon un sujet : il faut retrouver le bon mode et sa construction.':'Un même verbe peut conserver le même sujet tout en changeant de radical, de terminaison ou de construction selon le temps.';
    rule=stemRule(row)||base;
    how=strategy===1?'Lis le nom du temps ou du mode avant le verbe. Décide si la forme comporte un ou deux mots, puis retrouve le modèle adapté.':(impersonal?'Compare la construction des modes non personnels dans les exemples, puis reviens au mode de ta consigne.':'Compare deux temps pour une personne comparable. Observe la construction (un ou deux mots) et ce qui change, puis reviens au temps de ta consigne.');break;
   case 'pronom':case 'presentation':
    where='La présentation demandée (pronom, élision ou ponctuation) semble différente.';
    why='Une forme verbale peut être correcte sans respecter exactement le format demandé par l’exercice.';
    rule=row.tense==='impératif présent'||/^(infinitif|participe)/u.test(row.tense)?'Cette consigne demande une forme sans pronom sujet.':'Dans ce tableau, écris le pronom de la personne demandée puis le verbe. Devant une voyelle, je s’élide en j’. Respecte le modèle de présentation.';
    how=strategy===1?'Vérifie la consigne de présentation avant de changer la conjugaison.':(impersonal||row.tense==='impératif présent'?'Observe que les exemples s’écrivent sans sujet : conserve la forme verbale seule si elle correspond au mode demandé.':'Compare les modèles : repère séparément le sujet écrit et le verbe. Essaie de conserver la conjugaison si seule la présentation était différente.');break;
   default:
    where='Je ne peux pas isoler un seul écart à partir de cette réponse.';
    why='Plusieurs éléments peuvent différer ; une seule tentative ne permet pas de savoir pourquoi.';
    rule=pastPart&&strategy===2?ppClues[row.verb]+' Retrouve la fin de la forme de base demandée.':base;
    how=strategy===1?(impersonal?'Relis le mode non personnel demandé. Sépare les parties de la forme, puis retravaille celle dont tu doutes.':'Relis la personne et le temps. Sépare les parties de la forme, puis essaie volontairement de retravailler celle dont tu doutes.'):(impersonal?'Utilise les exemples comme mini-tableau : compare les modes sans sujet, masque-les, puis tente la forme de mémoire. Tu peux demander la correction si tu le souhaites.':'Utilise les exemples comme mini-tableau : compare les sujets et la construction, masque-les, puis tente la forme de mémoire. Tu peux demander la correction si tu le souhaites.');
   }
   return {where,why,rule,how};
  }
  function exampleRank(row,x,category){
   const sameV=x.verb===row.verb,sameT=x.tense===row.tense,sameP=x.person===row.person;
   if(!sameV&&!sameT)return Infinity; // pas de modèle sans rapport
   if(category==='temps')return sameV&&sameT?0:sameT?1:sameV&&sameP?2:3;
   if(['auxiliaire','participe-passe','accord','terminaison'].includes(category))return !sameV&&sameT&&sameP?0:!sameV&&sameT?1:sameV&&sameT?2:3;
   if(category==='accent'){const marked=v=>/\p{M}/u.test(v.normalize('NFD')),sameMark=marked(x.answer)===marked(row.answer);return sameV&&sameT&&sameMark?0:sameV&&sameMark?1:sameT&&sameMark?2:3;}
   return sameV&&sameT?0:sameT&&!sameV?1:2;
  }
  function hint(cardId,response,strategy=1){
   if(strategy!==1&&strategy!==2)return null;
   const observed=describe(cardId,response),row=rows.get(cardId);
   if(observed.status!=='error'||!Jan15.VERBS.includes(row.verb))return null;
   const target=body(normalize(row.answer)),full=normalize(row.answer);
   const leaks=text=>contains(text,full)||contains(text,target);
   const candidate=x=>{
    const radical=segment(x,'radical'),end=segment(x,'termination'),aux=segment(x,'auxiliary'),pp=segment(x,'participle');
    const operation=radical&&end?'Radical '+radical+'- + terminaison -'+end+'.':aux&&pp?'Auxiliaire : '+aux+' ; participe passé : '+pp+'.':pp?'Forme de base du participe passé, sans accord supplémentaire.':'Observe la forme entière.';
    return {id:x.cardId,label:x.verb+' · '+x.tense+' · '+x.person,answer:x.answer,operation};
   };
   const avoidPart=observed.category==='participe-passe'||observed.category==='accord'?segment(row,'participle'):null;
   const pool=priority.filter(x=>x.cardId!==cardId&&Number.isFinite(exampleRank(row,x,observed.category))&&(!avoidPart||segment(x,'participle')!==avoidPart)).map(x=>({row:x,...candidate(x)})).filter(x=>!leaks(x.label+' '+x.answer+' '+x.operation));
   pool.sort((a,b)=>exampleRank(row,a.row,observed.category)-exampleRank(row,b.row,observed.category)||a.id.localeCompare(b.id,'fr'));
   const spelling=x=>body(normalize(x.answer)),seenBodies=new Set();
   const unique=pool.filter(x=>{const b=spelling(x);if(seenBodies.has(b))return false;seenBodies.add(b);return true;});
   if(unique.length<2)return null;
   const first=unique[0],remaining=unique.slice(1);
   // Temps : d'abord le modèle du temps demandé, ensuite l'autre temps
   // réellement reconnu (si unique), avec comparaison au modèle demandé.
   const recognized=observed.category==='temps'?pool.filter(x=>x.row.verb===row.verb&&x.row.person===row.person&&x.row.tense!==row.tense&&jan.classify(x.id,response).ok&&spelling(x)!==spelling(first)):[];
   let contrast=recognized.length===1?recognized[0]:null;
   // Accent : une seconde méthode de contraste fait apparaître la graphie
   // différente (ex. c devant e vs ç devant o/u) si une forme existe.
   if(!contrast&&observed.category==='accent'){
    const marked=x=>/\p{M}/u.test(x.normalize('NFD'));
    contrast=remaining.find(x=>x.row.verb===row.verb&&x.row.tense===row.tense&&marked(x.answer)!==marked(first.answer))||remaining.find(x=>x.row.verb===row.verb&&marked(x.answer)!==marked(first.answer))||null;
   }
   const second=contrast||remaining[0];
   const sameModel=remaining.filter(x=>spelling(x)!==spelling(second)&&x.row.tense===row.tense);
   // Jamais remplir le mini-tableau avec un temps sans rapport. Pour un
   // mode non personnel seuls trois autres verbes peuvent être disponibles.
   const selected=strategy===1?[first]:[second,...sameModel.slice(0,2)];
   const publicExample=x=>Object.freeze({cardId:x.id,label:x.label,answer:x.answer,operation:x.operation});
   let g=guidance(row,observed.category,strategy);
   if(strategy===2&&recognized.length===1&&sameModel.length)g.how='Le premier exemple appartient au temps de ta réponse ; le mini-tableau illustre le temps demandé. Compare la construction et le radical, puis retrouve la forme de ta consigne.';

   // Apply a guard even to authored instructions. Existing corpus examples
   // occasionally repeat the target in a full phrase; never show those.
   if(Object.values(g).some(leaks)){
    // Generic fallback avoids an exact target word, not a second answer.
    // The test corpus requires every D48 combination to pass this guard.
    const impersonal=/^(infinitif|participe)/u.test(row.tense);const generic={where:'Reviens à la consigne et aux parties de la forme.',why:impersonal?'Il faut distinguer le mode demandé et sa construction.':'Il faut distinguer le modèle, la personne et la construction.',rule:'Observe la construction de ce mode ou temps dans une autre forme du tableau.',how:strategy===1?(impersonal?'Repère la partie qui varie et retrouve celle qui convient au mode non personnel demandé.':'Repère la partie qui varie et retrouve celle qui convient à la personne demandée.'):'Compare les formes du mini-tableau, puis masque-les et restitue la forme de mémoire.'};
    g=Object.fromEntries(Object.keys(g).map(k=>[k,leaks(g[k])?generic[k]:g[k]]));
   }
   if(Object.values(g).some(leaks))return null;
   return Object.freeze({cardId,strategy,category:observed.category,title:strategy===1?'Comprendre la forme':'Une autre méthode',
    ...g,example:publicExample(selected[0]),miniTable:Object.freeze(strategy===1?[]:selected.slice(1).map(publicExample)),exposedCardIds:Object.freeze(selected.map(x=>x.id)),assisted:true,persistentDifficulty:null});
  }
  return Object.freeze({describe,reveal,similar,hint});
 }
 const attempts={
  initial:{assisted:false,help:null,mode:'practice',autonomyCandidate:true},
  retry:{assisted:true,help:null,mode:'practice',autonomyCandidate:false},
  hint:{assisted:true,help:'hint',mode:'practice',autonomyCandidate:false},
  reveal:{assisted:true,help:'explanation',mode:'practice',autonomyCandidate:false},
  'masked-recall':{assisted:true,help:'explanation',mode:'memorize',autonomyCandidate:false},
  similar:{assisted:true,help:null,mode:'practice',autonomyCandidate:false},
  'later-independent':{assisted:false,help:null,mode:'practice',autonomyCandidate:true}
 };
 Object.values(attempts).forEach(Object.freeze);Object.freeze(attempts);
 // Flags for the existing runtime only; autonomyCandidate is never a proof.
 // The D34 persisted same-day error/help, D35 exposure, exam reservation,
 // and D42 journal checks still decide. No point or state is produced here.
 function attempt(kind){return Object.hasOwn(attempts,kind)?attempts[kind]:null;}
 function observationLabel(days){
  if(!Number.isInteger(days)||days<1||days>99)return null;
  return Object.freeze({days,repeatedObservation:days>=2,label:days===1?'Un écart observé sur un jour.':'Un écart observé sur '+days+' jours distincts.',persistentDifficulty:null});
 }
 return Object.freeze({build,attempt,observationLabel,LABELS});
});
