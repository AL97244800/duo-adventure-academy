/* D53 — grammaire commune de la Forge. Aucune écriture, aucun score.
 * Formes lues dans AcademySchool ; vérification indépendante D38 en CI.
 * Réutilise les découpages D35 du grimoire ; complète les autres familles
 * avec convention de radicaux de conjugaison (pas d'analyse lexicale forcée).
 */
(function(root,factory){'use strict';const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyForgeGrammar53=api})(globalThis,root=>{'use strict';
const tenseList=['indicatif présent','imparfait','futur simple','conditionnel présent','passé simple','passé composé','plus-que-parfait','infinitif présent','infinitif passé','participe présent','participe passé','impératif présent'];
const pronouns=['je','tu','il','nous','vous','ils'],persons=['1re personne du singulier','2e personne du singulier','3e personne du singulier','1re personne du pluriel','2e personne du pluriel','3e personne du pluriel'];
const imperative=[1,3,4],compound=new Set(['passé composé','plus-que-parfait','infinitif passé']);
const ends={imparfait:['ais','ais','ait','ions','iez','aient'],'futur simple':['ai','as','a','ons','ez','ont'],'conditionnel présent':['ais','ais','ait','ions','iez','aient'],E:['e','es','e','ons','ez','ent'],S:['s','s','t','ons','ez','ent'],X:['x','x','t','ons','ez','ent'],A:['ai','as','a','âmes','âtes','èrent'],I:['is','is','it','îmes','îtes','irent'],U:['us','us','ut','ûmes','ûtes','urent'],IN:['ins','ins','int','înmes','întes','inrent']};
const eVerbs=new Set(['placer','envoyer','jeter','appeler','cueillir']),xVerbs=new Set(['pouvoir','valoir','vouloir']);
const irregularPresent=new Set(['être','avoir','aller']),irregularImperative=new Set(['être','avoir','savoir','vouloir']);
const labels={subject:'Sujet',radical:'Radical',ending:'Terminaison',auxiliary:'Auxiliaire',participle:'Participe passé',form:'Forme entière',space:''};
const freeze=Object.freeze,unique=xs=>[...new Set(xs)];
const segment=(kind,text)=>freeze({kind,text,label:labels[kind]});
const whole=x=>[segment('form',x)];
const splitAt=(form,end)=>typeof end==='string'&&end&&form.endsWith(end)&&form.length>end.length?[segment('radical',form.slice(0,-end.length)),segment('ending',end)]:whole(form);
const takeSubject=answer=>{const m=answer.match(/^(?:je |tu |il |nous |vous |ils |j[’'])/u);return m?[m[0],answer.slice(m[0].length)]:['',answer];};
const norm=x=>String(x).normalize('NFC').toLocaleLowerCase('fr-FR').replace(/’/g,"'").trim();
const nonPersonal=t=>/^(infinitif|participe)/u.test(t);
const groupKey=(v,t)=>v+'|'+t;
const countFor=t=>nonPersonal(t)?1:t==='impératif présent'?3:6;
const stageNames=freeze(['recognize','assembly','transform','immediate','nextDay']);
const complements={
 'être':['près du refuge','dans la clairière','au pied de la tour'],
 'avoir':['une carte ancienne','un indice précieux','un carnet de voyage'],
 placer:['une rune sur la stèle','le cristal sur son socle','une lampe près de la carte'],
 envoyer:['un message à Noki','une lettre au gardien','un signal vers le village'],
 jeter:['une pierre dans le puits','les brindilles dans le panier','une feuille morte au vent'],
 appeler:['le gardien de la grotte','les guides du village','Noki depuis la tour'],
 finir:['la quête du jour','le dessin du symbole','la restauration de la carte'],
 aller:['vers la source','au pied de la falaise','du village au refuge'],
 sentir:['le vent de la vallée','le parfum des fleurs','la chaleur du feu'],
 courir:['vers la porte','autour du verger','jusqu’au refuge'],
 cueillir:['une fleur bleue pour Merlin','des baies au pied des arbres','des herbes près du ruisseau'],
 tenir:['la corde au bord du ravin','le carnet à deux mains','la clé du sanctuaire'],
 voir:['un éclat dans les ruines','une arche au loin','les étoiles entre les branches'],
 recevoir:['un message du gardien','un cristal du village','une carte du refuge'],
 savoir:['lire les runes','reconnaître les arbres','retracer le chemin'],
 devoir:['rejoindre le refuge','préparer la traversée','protéger le grimoire'],
 pouvoir:['ouvrir le passage','traverser le pont','lire le parchemin'],
 valoir:['autant que le trésor','plus que dix pièces','autant que ce cristal'],
 vouloir:['découvrir les ruines','rejoindre la source','explorer le tunnel'],
 faire:['une halte près du puits','un plan du royaume','une carte du sentier'],
 croire:['au récit du gardien','à la légende du cristal','en la magie des runes'],
 dire:['la vérité à Noki','un mot au gardien','ce que montre la carte'],
 prendre:['le chemin des racines','une torche pour le tunnel','un livre sur la table'],
 mettre:['le cristal dans le coffre','la carte dans le sac','une lanterne sur la table'],
 craindre:['le bruit du tonnerre','une tempête au sommet','la chute des branches'],
 résoudre:['l’énigme du puits','le mystère de la carte','le problème de la serrure'],
 'naître':['dans cette vallée','au village des ruines','au pied du vieux chêne'],
 vivre:['près de la forêt','dans le vieux village','au bord du lac']
};
function splitGeneric(verb,tense,i,answer,groupForms){
 const [prefix,form]=takeSubject(answer),head=prefix?[segment('subject',prefix)]:[];
 let body;
 if(compound.has(tense)){
  const [aux,pp,...extra]=form.split(' ');
  if(!aux||!pp||extra.length)throw Error('Temps composé non analysable : '+verb+' '+tense);
  body=[segment('auxiliary',aux),segment('space',' '),segment('participle',pp)];
 }else if(tense==='participe passé')body=[segment('participle',form)];
 else if(tense==='participe présent')body=splitAt(form,'ant');
 else if(tense==='infinitif présent'){
  // Être est mémorisé entier ; -oir, -ir, -er, -re pour les autres.
  const ending=['oir','ir','er','re'].find(s=>form.endsWith(s));
  body=verb==='être'?whole(form):splitAt(form,ending);
 }else if(Object.hasOwn(ends,tense))body=splitAt(form,ends[tense][i]);
 else if(tense==='passé simple'){
  const family=['IN','A','I','U'].find(f=>groupForms.every((x,j)=>takeSubject(x.a)[1].endsWith(ends[f][j])));
  body=family?splitAt(form,ends[family][i]):whole(form);
 }else if(tense==='indicatif présent'||tense==='impératif présent'){
  const p=tense==='impératif présent'?imperative[i]:i;
  // Formes très irrégulières apprises entières, pas de fausse découpe.
  if((tense==='impératif présent'?irregularImperative:irregularPresent).has(verb))body=whole(form);
  else if((verb==='prendre'||verb==='mettre')&&p===2||['dire','faire'].includes(verb)&&p===4||verb==='faire'&&p===5)body=whole(form);
  else body=splitAt(form,ends[eVerbs.has(verb)?'E':xVerbs.has(verb)?'X':'S'][p] === 'es' && tense==='impératif présent'&&eVerbs.has(verb) ? 'e':ends[eVerbs.has(verb)?'E':xVerbs.has(verb)?'X':'S'][p]);
 }else body=whole(form);
 return [...head,...body];
}
function fromStudy(row){return row.segments.map(x=>segment(x.kind==='prefix'?'subject':x.kind==='termination'?'ending':x.kind==='whole'?(x.text===' '?'space':'form'):x.kind,x.text));}
function cardPronoun(tense,i){return nonPersonal(tense)?'':pronouns[tense==='impératif présent'?imperative[i]:i];}
function cardPerson(tense,i){return nonPersonal(tense)?tense==='participe passé'?'masculin singulier':'forme non personnelle':persons[tense==='impératif présent'?imperative[i]:i];}
function cellLabel(v,t,p){
 if(!p)return t==='participe passé'?'masculin singulier':t;
 if(t==='impératif présent')return p+' (sans pronom)';
 if(['aller','naître'].includes(v)&&compound.has(t))return p==='il'||p==='ils'?p+' (masc.)':p;
 return p==='il'?'il / elle / on':p==='ils'?'ils / elles':p;
}
function targetSegment(card){
 return card.segments.find(x=>x.kind==='auxiliary')||card.segments.find(x=>x.kind==='ending')||card.segments.find(x=>x.kind==='participle')||card.segments.find(x=>x.kind==='form');
}
function ruleFor(verb,tense,cards){
 const stems=unique(cards.map(c=>c.segments.find(s=>s.kind==='radical')?.text).filter(Boolean));
 const st=stems.length?' '+(stems.length>1?'Radicaux selon la personne : ':'Radical : ')+stems.map(x=>x+'-').join(', ')+'.':'';
 const irregular=cards.some(c=>c.segments.some(s=>s.kind==='form'));
 const wholeNote=irregular?' Mémorise les cases entières.':'';
 if(compound.has(tense)){
  const aux=['aller','naître'].includes(verb)?'être':'avoir';
  const at=tense==='passé composé'?'au présent':tense==='plus-que-parfait'?'à l’imparfait':'à l’infinitif';
  return 'Auxiliaire '+aux+' '+at+' + participe passé. '+(aux==='être'?'Le participe s’accorde avec le sujet (genre et nombre). Ici au masculin.':'Pas d’accord avec le sujet ; accord possible avec un complément d’objet direct placé avant.');
 }
 if(tense==='participe passé')return 'Mémorise le participe passé au masculin singulier. Il sert notamment à former les temps composés.';
 if(tense==='participe présent')return 'Le participe présent se termine par -ant ; il est invariable lorsqu’il est employé comme verbe.'+st;
 if(tense==='infinitif présent')return 'L’infinitif est la forme du dictionnaire : aucune personne.'+(st&&stems[0]!==verb?st:'')+wholeNote;
 if(tense==='impératif présent')return 'Trois personnes, sans pronom sujet.'+st+wholeNote+(verb==='cueillir'?' Cueille sans s.':verb==='aller'?' Va sans s dans la forme isolée.':verb==='recevoir'?' Garde la cédille de reçois.':'');
 if(tense==='futur simple')return 'Terminaisons du futur : -ai, -as, -a, -ons, -ez, -ont.'+st+(verb==='recevoir'?' Sans cédille.':stems.some(x=>x.endsWith('rr'))?' Deux r.':verb==='cueillir'?' Un e devant r.':'');
 if(tense==='conditionnel présent')return 'Radical du futur + terminaisons de l’imparfait.'+st;
 if(tense==='imparfait')return 'Terminaisons : -ais, -ais, -ait, -ions, -iez, -aient.'+st+(['voir','croire'].includes(verb)?' Garde yi dans nous et vous.':verb==='placer'?' Ç devant a, c devant i.':verb==='recevoir'?' Sans cédille.':'');
 if(tense==='passé simple')return (verb==='tenir'?'Série -ins, -ins, -int, -înmes, -întes, -inrent.':'Apprends la série du passé simple dans la grille.')+st+' Attention aux accents.'+(verb==='recevoir'?' Garde la cédille.':'');
 if(tense==='indicatif présent')return (stems.length>1?'Le radical peut changer avec la personne.':stems.length?'Repère le radical et la terminaison.':'Formes irrégulières.')+st+wholeNote+(verb==='cueillir'?' Terminaisons du singulier comme chanter.':verb==='recevoir'?' Ç devant o, c devant e.':verb==='placer'?' Ç devant o, c devant e.':verb==='voir'?' I ou y selon la personne.':verb==='jeter'?' Observe le double t.':verb==='appeler'?' Observe le double l.':'');
 throw Error('Temps inconnu');
}
function build(school,jan,study){
 if(!school||!Array.isArray(school.cards)||typeof jan?.classify!=='function')throw Error('Catalogue de la Forge indisponible');
 const studyApi=study||root.AcademyStudyContent?.build?.(school)||(typeof module==='object'&&module.exports?require('./study-content.js').build(school):null);
 if(!studyApi?.card||!studyApi?.table)throw Error('Grimoire D35 indispensable');
 const rawGroups=new Map(),index=new Map(),surfaceIndex=new Map();
 for(const raw of school.cards){if(!raw?.verb)continue;
  const [v,t,n,...extra]=String(raw.id).split('|'),i=Number(n),limit=countFor(t);
  if(extra.length||raw.verb!==v||!tenseList.includes(t)||!Number.isInteger(i)||i<0||i>=limit||String(i)!==n||index.has(raw.id)||typeof raw.a!=='string'||!jan.classify(raw.id,raw.a).ok)throw Error('Forme invalide : '+raw.id);
  index.set(raw.id,raw);
  const k=groupKey(v,t);if(!rawGroups.has(k))rawGroups.set(k,[]);rawGroups.get(k).push(raw);
  const surface=norm(takeSubject(raw.a)[1]);if(!surfaceIndex.has(surface))surfaceIndex.set(surface,[]);surfaceIndex.get(surface).push(raw.id);
 }
 if(!['cueillir','tenir','voir','recevoir'].every(v=>tenseList.every(t=>rawGroups.has(groupKey(v,t)))))throw Error('196 formes prioritaires requises');
 // Ne marquer que des formes lexicales entières effectivement visibles. Les
 // fragments de terminaisons comportant un tiret ne sont pas des réponses ;
 // l'exposition d'une forme homographe (ex cueille) vaut aussi pour l'impératif.
 function exposures(texts,ids=[]){
  const found=new Set(ids);
  for(const raw of texts){const text=norm(raw);const words=[...text.matchAll(/[\p{L}\p{M}]+/gu)].filter(m=>text[m.index-1]!=='-'&&text[m.index+m[0].length]!=='-');
   for(let i=0;i<words.length;i++){const a=words[i],b=words[i+1],pair=b&&/^\s+$/u.test(text.slice(a.index+a[0].length,b.index))?a[0]+' '+b[0]:null;for(const s of [a[0],pair])if(s&&surfaceIndex.has(s))for(const id of surfaceIndex.get(s))found.add(id);}
  }
  return freeze([...found]);
 }
 const groupsByKey=new Map(),cardsById=new Map(),groups=[];
 for(const [key,raws] of rawGroups){
  raws.sort((a,b)=>Number(a.id.split('|')[2])-Number(b.id.split('|')[2]));
  const [verb,tense]=key.split('|');if(raws.length!==countFor(tense)||raws.some((x,i)=>x.id!==key+'|'+i))throw Error('Tableau incomplet : '+key);
  const baseCards=raws.map((raw,i)=>{
   const row=studyApi.card(raw.id);if(!row||row.answer!==raw.a)throw Error('D35 incohérent : '+raw.id);
   let segments=fromStudy(row);
   // D35 laisse entiers certains verbes non prioritaires ; compléter les
   // découpages quand la série grammaticale est attestée. Ne jamais découper
   // arbitrairement une irrégularité.
   if(segments.some(s=>s.kind==='form'))segments=splitGeneric(verb,tense,i,raw.a,raws);
   if(segments.some(s=>!s.label&&s.kind!=='space')||segments.map(s=>s.text).join('')!==raw.a)throw Error('Découpage invalide : '+raw.id);
   const person=cardPerson(tense,i),pronoun=cardPronoun(tense,i),base={id:raw.id,cardId:raw.id,verb,tense,person,pronoun,answer:raw.a,segments:freeze(segments)};
   const part=targetSegment(base);if(!part)throw Error('Composant manquant '+raw.id);
   return {...base,gridLabel:cellLabel(verb,tense,pronoun),gridValue:(part.kind==='ending'?'-':'')+part.text,gridKind:part.kind,detail:row.explanation};
  });
  const rule=ruleFor(verb,tense,baseCards);
  const allExposures=exposures([verb,rule,...baseCards.map(c=>c.answer)],baseCards.map(c=>c.id));
  const rows=freeze(baseCards.map(c=>freeze({...c,rule,exposedCardIds:allExposures,assisted:true})));
  const g=freeze({verb,tense,title:verb+' · '+tense,rule,cards:rows,exposedCardIds:allExposures});
  for(const c of rows)cardsById.set(c.id,c);
  groupsByKey.set(key,g);groups.push(g);
 }
 const cards=freeze([...cardsById.values()]);
 function group(verb,tense){const c=cardsById.get(verb);return groupsByKey.get(c?groupKey(c.verb,c.tense):groupKey(verb,tense))||null;}
 function lesson(id){return cardsById.get(id)||null;}
 function alternative(id){const c=lesson(id);if(!c)return null;const p=targetSegment(c),rad=c.segments.find(s=>s.kind==='radical'),pp=c.segments.find(s=>s.kind==='participle');const rule=p.kind==='auxiliary'&&pp?'Choisis d’abord l’auxiliaire '+p.text+'. Ajoute ensuite '+pp.text+' en le séparant par un espace.':p.kind==='ending'&&rad?'Lis '+rad.text+'-, puis ajoute -'+p.text+'. Cache les morceaux et écris la forme entière.':'Lis la forme entière, cache-la puis restitue-la de mémoire.';return freeze({...c,rule,exposedCardIds:exposures([c.answer,rule,c.verb],[...c.exposedCardIds,id])});}
 function rotate(a,n){if(!a.length)return [];const k=n%a.length;return [...a.slice(k),...a.slice(0,k)];}
 function context(c,later,variant){
  const n=variant%3,offset=later?1:0,phrases=complements[c.verb]||[];
  const obj=phrases[(n+offset)%3];
  const subject=c.pronoun,masc=c.tense==='participe passé'||(subject==='il'||subject==='ils');
  let prompt,sourceIds=[],recognitionOnly=false;
  if(c.tense==='infinitif présent'){
   // Le lemme n'est pas une production à évaluer avec le titre du verbe
   // visible. À la restitution, donner uniquement une forme fléchie.
   const peers=group(c.verb,later?'imparfait':'indicatif présent')?.cards||group(c.verb,'indicatif présent')?.cards||[];
   const cue=peers[(n+(later?3:0))%peers.length];
   if(!cue)return null;
   prompt='Observe « '+cue.answer+' ». Quel est son infinitif ?';
   sourceIds.push(cue.id);recognitionOnly=true;
  }else if(!obj||c.verb==='valoir'||c.verb==='naître'&&['impératif présent','participe présent'].includes(c.tense)){
   // Formulation morphologique, sans inventer des contextes artificiels.
   prompt=(later?['Sur ton carnet de route','Pour préparer le retour','Au prochain refuge']:['Au pupitre de Merlin','Dans le grimoire','Près de la forge'])[n]+' : écris la forme demandée.';
  }else switch(c.tense){
   case 'indicatif présent':prompt=(later?['À présent','Dans la vie quotidienne','Au moment où Noki parle']:['En ce moment','Aujourd’hui','D’habitude'])[n]+', … '+obj+'.';break;
   case 'imparfait':prompt=(later?['Autrefois','Jour après jour','À l’époque']:['Chaque matin','En ce temps-là','Avant la quête'])[n]+', … '+obj+'.';break;
   case 'futur simple':prompt=(later?['La semaine prochaine','Au prochain voyage','Quand la quête commencera']:['Demain','À la prochaine étape','Plus tard'])[n]+', … '+obj+'.';break;
   case 'conditionnel présent':prompt=(later?['Si le chemin était sûr','Si Noki était là','Si la nuit était claire']:['Si la porte était ouverte','Si la quête était possible','Si nous avions du temps'])[n]+', … '+obj+'.';break;
   case 'passé simple':prompt=(later?['Soudain','Le jour suivant','Alors']:['À cet instant','Le lendemain','Ce jour-là'])[n]+', … '+obj+'.';break;
   case 'passé composé':prompt=(later?['Hier soir','Il y a une heure','Pendant la dernière quête']:['Hier','Ce matin','Tout à l’heure'])[n]+', … '+obj+'.';break;
   case 'plus-que-parfait':prompt=(later?['Avant que la pluie commence','Quand la grille s’ouvrit','Lorsque Noki revint']:['Avant cette étape','Quand la nuit tomba','Lorsque Merlin arriva'])[n]+', … '+obj+'.';break;
   case 'infinitif passé':prompt='Après … '+obj+', le héros '+(later?['ouvre son carnet','reprend la route','regagne le village']:['repart vers le refuge','fait une halte','retrouve Noki'])[n]+'.';break;
   case 'participe présent':prompt='Le héros, … '+obj+', '+(later?['prépare son voyage','retrouve le groupe','observe la vallée']:['poursuit sa quête','regarde autour de lui','se dirige vers la tour'])[n]+'.';break;
   case 'participe passé':prompt=(later?['Le gardien','Le messager','Le guide'][n]:'Le héros')+' '+(['aller','naître'].includes(c.verb)?'est':'a')+' … '+obj+'.';break;
   case 'impératif présent':prompt=(later?['Le gardien','Noki','Une guide']:['Merlin','Un guide','Le veilleur'])[n]+' donne une consigne : « … '+obj+' ! »';break;
  }
  if(!prompt)return null;
  let consigne;
  if(recognitionOnly)consigne='Écris seulement l’infinitif, sans pronom.';
  else if(c.tense==='impératif présent')consigne='Écris le verbe à l’impératif présent, '+c.person+', sans pronom sujet.';
  else if(nonPersonal(c.tense))consigne='Écris uniquement '+(c.tense.startsWith('infinitif')?'l’':'le ')+c.tense+(c.tense==='participe passé'?' au masculin singulier':'')+'.';
  else consigne='Complète '+(['indicatif présent','imparfait'].includes(c.tense)?'à l’':'au ')+c.tense+' avec le sujet « '+subject+' »'+(masc?' (masculin)':'')+'. Écris le pronom et le verbe.';
  return {prompt,consigne,sourceIds,recognitionOnly};
 }
 function activity(id,stage,options={}){
  const c=lesson(id);if(!c||!stageNames.includes(stage)||!options||typeof options!=='object'||Array.isArray(options))return null;
  const variant=options.variant??0;if(!Number.isInteger(variant)||variant<0||variant>1000)return null;
  const g=group(id),p=targetSegment(c),key=String(variant%3),base={cardId:id,stage,person:c.person,pronoun:c.pronoun,expectedFormat:'form',assisted:stage!=='nextDay',variantId:id+'|forge53|'+stage+'|'+key};
  if(stage==='recognize'){
   let values=unique(g.cards.map(x=>targetSegment(x)).filter(x=>x.kind===p.kind).map(x=>x.text));
   if(values.length<2&&p.kind==='form')values=unique([...values,...g.cards.map(x=>takeSubject(x.answer)[1])]);
   if(values.length<2&&p.kind==='auxiliary')values=unique([...values,...(c.tense==='infinitif passé'?['avoir','être']:[])]);
   if(values.length<2&&p.kind==='ending'&&c.tense==='infinitif présent')values=unique([...values,'er','ir','oir','re']);
   if(values.length<2&&p.kind==='participle'){
    values=unique([...values,...['participe présent','infinitif présent'].map(t=>group(c.verb,t)?.cards[0]?.answer).filter(Boolean)]);
   }
   const candidates=rotate(values.filter(x=>x!==p.text),variant),selected=rotate([p.text,...candidates.slice(0,5)],variant);
   const segments=freeze(c.segments.map(s=>s===p?segment(s.kind,'?'):s));
   return freeze({...base,prompt:'Quel composant complète cette forme ?',consigne:'Choisis : '+p.label.toLocaleLowerCase('fr-FR')+'.',segmentKind:p.kind,target:p.text,options:freeze(selected),segments,exposedCardIds:exposures([c.answer,...selected.map(x=>(p.kind==='ending'?'-':'')+x)],c.exposedCardIds)});
  }
  if(stage==='assembly'){
   const targetTiles=freeze(c.segments.filter(s=>s.kind!=='space').map(s=>s.text));
   const tiles=freeze(targetTiles.length>1?rotate(targetTiles,1+variant%(targetTiles.length-1)):targetTiles.slice());
   return freeze({...base,prompt:'Assemble la forme.',consigne:'Place les morceaux dans l’ordre.',targetTiles,tiles,exposedCardIds:c.exposedCardIds});
  }
  if(stage==='transform'){
   const peer=g.cards.filter(x=>x.id!==id)[variant%Math.max(1,g.cards.length-1)];
   if(!peer)return activity(id,'assembly',options);
   return freeze({...base,prompt:'Passe à '+c.person+'.',consigne:'Modifie ce qui est nécessaire sans changer le temps.',example:freeze({cardId:peer.id,label:peer.person,answer:peer.answer}),exposedCardIds:exposures([peer.answer],c.exposedCardIds)});
  }
  const task=context(c,stage==='nextDay',variant);if(!task)return null;
  return freeze({...base,prompt:task.prompt,consigne:task.consigne,recognitionOnly:task.recognitionOnly,assisted:base.assisted||task.recognitionOnly,laterOnly:stage==='nextDay',exposedCardIds:exposures([task.prompt],task.sourceIds)});
 }
 function evaluate(id,response){return cardsById.has(id)?jan.classify(id,response):null;}
 return freeze({cards,groups:freeze(groups),group,lesson,activity,alternative,evaluate,stages:stageNames,verbs:freeze(unique(cards.map(c=>c.verb))),tenses:freeze(tenseList.slice())});
}
return freeze({build});
});
