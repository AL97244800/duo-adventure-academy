/* D36 : reformulations contextualisées de connaissances déjà vérifiées.
 * Pas de nouveau paradigme, de donnée personnelle ni de crédit. Le catalogue
 * de formes et le vérificateur de D35 restent les seules sources de réponses.
 * L'identifiant de formulation et l'identifiant de forme restent distincts.
 */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyTransfer36=api})(globalThis,()=>{'use strict';
 const VERBS=Object.freeze(['cueillir','tenir','voir','recevoir']);
 const TENSES=Object.freeze(['indicatif présent','imparfait','futur simple','conditionnel présent','passé simple','passé composé','plus-que-parfait','infinitif présent','infinitif passé','participe présent','participe passé','impératif présent']);
 const PERSONS=Object.freeze(['1re personne du singulier','2e personne du singulier','3e personne du singulier (masculin)','1re personne du pluriel','2e personne du pluriel','3e personne du pluriel (masculin)']);
 const contexts={
  cueillir:[['des mûres dans le fossé','une branche de thym pour le repas','des jonquilles près du moulin','quelques pommes au pied du coteau','les fleurs jaunes du jardin','des poires près du mur'],['des figues mûres derrière la tour','un bouquet de violettes sur le talus','des fraises sauvages sous les sapins','les groseilles du vieux potager','des noisettes au bord du lac','des cerises rouges près de la grange']],
  tenir:[['la barre de la passerelle','le manche du marteau','une boussole entre les doigts','la toile du canot','le panier par son anse','les drapeaux de la fête'],['le fil de la bobine','un livre contre la poitrine','le gouvernail de la barque','les boucliers côte à côte','la perche du pêcheur','les rubans de la procession']],
  voir:[['les frises du pavillon','un bateau au large','les lampions du quai','un arc-en-ciel au loin','le sommet du clocher','des empreintes dans le sable'],['la roue du moulin','une étoile au-dessus du village','un héron sur la rive','les cloches de la tour','un troupeau de chèvres au col','les toits du hameau']],
  recevoir:[['un colis de la messagère','une lettre de la bibliothèque','un panier du boulanger','un plan du sentier','un cordon en récompense','des talismans de bois'],['un paquet de semences','une invitation au banquet','un billet pour le spectacle','des nouvelles du capitaine','un diplôme de l’atelier','les outils du forgeron']]
 };
 // Chaque temps est imposé dans la consigne : le contexte n'est pas utilisé
 // comme seul indice temporel (imparfait/passé simple, etc.). Les deux structures
 // sont différentes du grimoire D35 et leurs compléments aussi.
 const starts={
  'indicatif présent':['Au pied de la vieille tour','En ce jour de fête'],
  'imparfait':['Autrefois, à la lisière du village','À cette époque, tous les soirs'],
  'futur simple':['Lorsque l’aube se lèvera','Dès le prochain départ'],
  'conditionnel présent':['Si un chemin plus court existait','Si la saison était plus clémente'],
  'passé simple':['Soudain, à la sortie du défilé','Au début de cette aventure'],
  'passé composé':['Hier, au retour du marché','La semaine dernière, pendant la fête'],
  'plus-que-parfait':['Lorsque le courrier arriva','Quand la pluie se mit à tomber']
 };
 const prefixRe=/^(je |tu |il |nous |vous |ils |j[’'])/iu;
 const blank='___';
 const finite=tense=>Object.hasOwn(starts,tense);
 const norm=v=>v.normalize('NFC').toLocaleLowerCase('fr-FR').replace(/[’‘]/g,"'").trim().replace(/\s+/gu,' ');
 // Mots délimités : « cueille » ne se compare pas à « cueillir » par sous-chaîne.
 const tokens=v=>norm(v).match(/[\p{L}\p{M}]+/gu)||[];
 function containsAnswer(display,answer){const d=tokens(display),a=tokens(answer);return a.length>0&&d.some((_,i)=>a.every((t,j)=>d[i+j]===t));}
 const frozen=arr=>Object.freeze(arr.slice());
 function build(school,janApi){
  if(!school||!Array.isArray(school.cards)||!janApi||typeof janApi.buildAcademy!=='function')throw Error('Catalogue et vérificateur D35 requis');
  // La construction elle-même vérifie la complétude du corpus D35 et ses IDs.
  const verifier=janApi.buildAcademy(school),forms=school.cards.filter(c=>VERBS.includes(c.verb)),byForm=new Map(forms.map(c=>[c.id,c]));
  if(forms.length!==196||byForm.size!==196)throw Error('Corpus prioritaire incomplet');
  const bank=[],byId=new Map(),answers=new Map();
  for(const verb of VERBS)for(const tense of TENSES){
   const n=finite(tense)?6:tense==='impératif présent'?3:1;
   for(let i=0;i<n;i++){
    const cardId=verb+'|'+tense+'|'+i,c=byForm.get(cardId);
    if(!c||typeof c.a!=='string'||!verifier.classify(cardId,c.a).ok)throw Error('Forme source invalide : '+cardId);
    const m=finite(tense)?c.a.match(prefixRe):null;
    if(finite(tense)&&!m)throw Error('Pronom attendu : '+cardId);
    const prefix=m?m[0]:'',expected=c.a.slice(prefix.length);
    if(!expected||!verifier.classify(cardId,prefix+expected).ok)throw Error('Découpage source incohérent : '+cardId);
    const person=finite(tense)?PERSONS[i]:tense==='impératif présent'?PERSONS[[1,3,4][i]]:tense==='participe passé'?'masculin singulier':'forme non personnelle';
    const familyId=verb+'|'+tense;
    for(let v=0;v<2;v++){
     const object=contexts[verb][v][(i+TENSES.indexOf(tense))%6];
     let sentence,cue='Verbe : '+verb,instruction='Écris seulement la ou les formes manquantes.';
     // Les groupes nominaux ne sont utilisés qu'aux personnes équivalentes
     // du corpus. Pour « j’ », le sujet élidé reste hors de la zone saisie.
     if(finite(tense)){
      const subject=v===1&&i===2?'le cartographe ':v===1&&i===5?'les gardiens ':prefix;
      sentence=starts[tense][v]+', '+subject+blank+' '+object+'.';
      instruction='Complète la phrase sans recopier le sujet. Pour un temps composé, écris les deux mots manquants.';
     }else switch(tense){
      case 'impératif présent':sentence=(v===0?'Le guide donne cette consigne':'La gardienne propose ce défi')+' : « '+blank+' '+object+' ! »';instruction='Écris la forme demandée, sans sujet.';break;
      case 'infinitif présent':{
       const indic=byForm.get(verb+'|indicatif présent|'+(v===0?2:3));
       if(!indic||norm(indic.a)===norm(expected))throw Error('Indice infinitif invalide');
       cue='Indice au présent de l’indicatif : '+indic.a;
       sentence=(v===0?'Avant de partir, il faudra ':'Pour terminer cette mission, on doit ')+blank+' '+object+'.';
       instruction='Retrouve l’infinitif du verbe conjugué dans l’indice et complète la phrase.';break;
      }
      case 'infinitif passé':sentence=v===0?'Après '+blank+' '+object+', le passeur longea le rivage.':'La voyageuse se réjouit d’'+blank+' '+object+'.';instruction='Écris les deux mots de l’infinitif passé.';break;
      case 'participe présent':sentence=v===0?'Le botaniste, '+blank+' '+object+', poursuit sa route.':'On aperçoit un apprenti '+blank+' '+object+'.';instruction='Écris le participe présent.';break;
      case 'participe passé':sentence=v===0?'Au dernier relais, le messager a '+blank+' '+object+'.':'Pour raconter son voyage, Noki dit : « J’ai '+blank+' '+object+'. »';instruction='Écris le participe passé au masculin singulier ; l’auxiliaire est déjà écrit.';break;
      default:throw Error('Temps non prévu');
     }
     const variantId='d36v1|'+cardId+'|'+(v===0?'a':'b');
     const display=[cue,tense,person,sentence,instruction].join(' ');
     if(sentence.split(blank).length!==2||containsAnswer(display,expected))throw Error('Formulation donnant la réponse : '+variantId);
     const row=Object.freeze({variantId,cardId,familyId,verb,tense,person,cue,sentence,instruction,format:'phrase-lacunaire-guidee',kind:'transfert-proche',variant:v===0?'a':'b'});
     if(byId.has(variantId))throw Error('Identifiant de formulation dupliqué');
     bank.push(row);byId.set(variantId,row);answers.set(variantId,Object.freeze({expected,prefix,full:c.a}));
    }
   }
  }
  if(bank.length!==392||new Set(bank.map(q=>q.sentence)).size!==392)throw Error('Banque de formulations incomplète ou répétitive');
  const questions=frozen(bank),validSeen=seen=>Array.isArray(seen)&&seen.length<=questions.length&&Array.from(seen).every(id=>typeof id==='string'&&byId.has(id))&&new Set(seen).size===seen.length;
  function markSeen(seen,variantId){
   if(!validSeen(seen)||!byId.has(variantId))return null;
   return frozen(seen.includes(variantId)?seen:[...seen,variantId]);
  }
  function classify(variantId,response){
   const d=answers.get(variantId),q=byId.get(variantId);
   if(!d||!q||typeof response!=='string'||response.length>256||!response.trim()||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(response))return {ok:false,rule:'a-revoir'};
   // Le pronom canonique n'appartient PAS à la réponse attendue dans cette
   // interface. Ne pas tolérer son insertion en double même si le reste est bon.
   const value=response.trim();
   if(d.prefix&&prefixRe.test(value))return {ok:false,rule:'pronom'};
   return verifier.classify(q.cardId,d.prefix+value);
  }
  // Séparation intentionnelle : la correction n'est pas dans la fiche de la
  // question. Une UI d'évaluation ne doit l'appeler qu'après le contrôle.
  function correction(variantId){const a=answers.get(variantId);return a?a.expected:null;}
  function plan({program=verifier.defaultProgram,seen=[],count=24,mode='novel',repeatOffset=0}={}){
   const p=verifier.validateProgram(program);
   const invalid=!p||!validSeen(seen)||!Number.isInteger(count)||count<1||count>24||!['novel','repeat'].includes(mode)||!Number.isSafeInteger(repeatOffset)||repeatOffset<0;
   const result=(status,selected=[],available=0,formsAvailable=0,unsupportedFamilies=[])=>Object.freeze({status,mode,questions:frozen(selected),available,formsAvailable,requested:count,formulationNovel:selected.length>0&&mode==='novel',ordered:true,unsupportedFamilies:frozen(unsupportedFamilies)});
   if(invalid)return result('invalid');
   const unsupported=[];
   for(const v of p.verbs)for(const t of p.tenses)if(!VERBS.includes(v)||!TENSES.includes(t))unsupported.push(v+'|'+t);
   const scope=questions.filter(q=>p.verbs.includes(q.verb)&&p.tenses.includes(q.tense));
   if(!scope.length)return result('unsupported',[],0,0,unsupported);
   const used=new Set(seen);let pool=scope.filter(q=>mode==='novel'?!used.has(q.variantId):used.has(q.variantId));
   if(mode==='repeat'&&pool.length){const offset=repeatOffset%pool.length;pool=[...pool.slice(offset),...pool.slice(0,offset)];}
   const available=pool.length,formsAvailable=new Set(pool.map(q=>q.cardId)).size;
   if(!available)return result(mode==='novel'?'exhausted':'no-repeat',[],0,0,unsupported);
   const selected=[],chosenForms=new Set(),byVerb=new Map(),byTense=new Map(),byFamily=new Map(),byPerson=new Map(),byVariant=new Map();
   const visible=q=>[q.cue,q.tense,q.person,q.sentence,q.instruction].join(' ');
   const admissible=q=>!chosenForms.has(q.cardId)&&!selected.some(prev=>containsAnswer(visible(prev),answers.get(q.variantId).expected));
   function choose(candidates){
    let best=null,high=-Infinity;
    for(const q of candidates){if(!admissible(q))continue;
     // Équilibre déterministe, sans fuite de réponse depuis un énoncé antérieur.
     const score=-(byTense.get(q.tense)||0)*100-(byVerb.get(q.verb)||0)*90-(byFamily.get(q.familyId)||0)*45-(byPerson.get(q.person)||0)*4-(byVariant.get(q.variant)||0);
     if(score>high){high=score;best=q;}
    }
    if(!best)return false;
    selected.push(best);chosenForms.add(best.cardId);
    for(const [map,k] of [[byVerb,best.verb],[byTense,best.tense],[byFamily,best.familyId],[byPerson,best.person],[byVariant,best.variant]])map.set(k,(map.get(k)||0)+1);
    return true;
   }
   // L'infinitif présent est à placer en premier, avant les énoncés qui
   // nomment le verbe. Pas de retour ni d'aperçu des questions futures.
   const defaultScope=count===24&&VERBS.every(v=>p.verbs.includes(v))&&TENSES.every(t=>p.tenses.includes(t));
   if(defaultScope){
    for(const t of ['infinitif présent',...TENSES.filter(t=>t!=='infinitif présent')]){
     const shift=TENSES.indexOf(t);
     for(const v of [VERBS[shift%4],VERBS[(shift+1)%4]])choose(pool.filter(q=>q.tense===t&&q.verb===v));
    }
   }else while(selected.length<count&&choose(pool.filter(q=>q.tense==='infinitif présent'))){}
   while(selected.length<count&&choose(pool)){}
   const partial=selected.length<count||unsupported.length>0;
   return result(partial?'partial':'ready',selected,available,formsAvailable,unsupported);
  }
  return Object.freeze({questions,get:variantId=>byId.get(variantId)||null,markSeen,classify,correction,plan});
 }
 return Object.freeze({build,VERBS,TENSES});
});
