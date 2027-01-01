/* D38 — pilote : comprendre les usages des temps, les choisir et réinvestir.
 * Les formes sont exclusivement lues dans le catalogue et vérifiées par D35.
 * Ni attribution de maîtrise, ni historique, ni récompense dans ce module.
 */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyTimeUsage38=api})(globalThis,()=>{'use strict';
 const P='indicatif présent',I='imparfait',S='passé simple',C='passé composé',Q='plus-que-parfait',F='futur simple',H='conditionnel présent';
 const lessons=[
  {id:'discours',title:'Le moment où l’on parle',idea:'Le présent peut montrer une action en cours ou une habitude actuelle. Dans une conversation, le passé composé sert souvent à rapporter un événement déjà accompli.',examples:['En ce moment, je tiens la clé.','Ce matin, j’ai tenu la clé pendant la cérémonie.'],contrast:'On parle maintenant, mais les événements ne se situent pas tous au même moment.'},
  {id:'relief',title:'Le décor et les actions du récit',idea:'Dans un récit au passé, l’imparfait présente souvent une situation en cours ou répétée ; le passé simple peut mettre en avant un événement qui fait avancer l’histoire.',examples:['Le jardinier cueillait des plantes quand la cloche sonna.','Le jardinier cueillit une dernière feuille, puis ferma la grille.'],contrast:'La durée réelle d’un événement ne suffit pas à choisir son temps : c’est la manière de le raconter qui compte.'},
  {id:'registre',title:'Raconter à quelqu’un ou écrire un récit',idea:'On emploie souvent le passé composé dans une conversation et le passé simple dans un récit littéraire construit à ce temps. Un récit écrit peut aussi employer le passé composé.',examples:['J’ai reçu une carte hier !','Le messager reçut la carte, puis partit.'],contrast:'Le même événement peut être raconté de plusieurs façons. Respecte le système temporel choisi pour l’exercice.'},
  {id:'avant',title:'Un événement avant un autre événement passé',idea:'Le plus-que-parfait sert notamment à signaler une action déjà accomplie au moment d’une autre action passée. Place les deux événements sur une frise mentale.',examples:['Quand Noki arriva, nous avions vu les étoiles.','Après son arrivée, nous vîmes le soleil se lever.'],contrast:'Premier exemple : voir précède arriver. Second exemple : voir suit arriver.'},
  {id:'hypothese',title:'Prévision ou hypothèse ?',idea:'Le futur simple situe notamment une action à venir. Une conséquence envisagée sous une condition imaginée peut se construire au conditionnel présent, avec une proposition en si à l’imparfait.',examples:['Si le brouillard se lève, nous verrons le château.','Si le brouillard se levait, nous verrions le château.'],contrast:'Compare la construction avec si : présent puis futur, imparfait puis conditionnel. Le conditionnel possède aussi d’autres emplois.'},
  {id:'transformer',title:'Changer le sujet ou le temps',idea:'Quand le sujet change, la terminaison peut changer. Dans un temps composé, pense à conjuguer l’auxiliaire. Garde le sens et vérifie aussi les autres accords.',examples:['Il tient le sceau. → Nous tenons le sceau.','Il a vu la lune. → Ils ont vu la lune.'],contrast:'Une nouvelle personne n’est pas nécessairement un nouveau temps.'}
 ];
 // id, lesson, verbe, indice de personne (sujet déjà dans la phrase),
 // cadre explicite, phrase, alternatives évaluées, explication.
 const items=[
 ['d38-disc-01','discours','cueillir',3,'Merlin vous parle pendant que vous récoltez ; oppose présent et passé composé.','En ce moment, nous ___ des plantes pour la potion.',[P,C],[P],'La cueillette est en cours au moment de la parole.'],
 ['d38-disc-02','discours','tenir',4,'Noki demande ce que vous faites maintenant et regarde vos mains. Choisis entre présent et passé composé.','Regarde : vous ___ tous la rampe de l’escalier !',[P,C],[P],'Le locuteur observe la situation actuelle.'],
 ['d38-disc-03','discours','voir',5,'Une élève raconte oralement une découverte terminée avant maintenant. Choisis entre présent et passé composé.','Hier, ils ___ une loutre près de la source.',[P,C],[C],'La découverte appartient au passé et est rapportée dans une conversation.'],
 ['d38-disc-04','discours','recevoir',2,'Le coursier vient de partir ; on raconte à l’oral ce qui vient de se terminer. Choisis entre présent et passé composé.','Il ___ un pli cacheté il y a dix minutes.',[P,C],[C],'La remise a déjà eu lieu avant le moment de parole.'],
 ['d38-rel-01','relief','cueillir',2,'Dans un récit écrit construit au passé simple, décris une action déjà en cours lorsque survient un bruit.','Il ___ tranquillement des baies lorsque le cor retentit.',[I,S],[I],'L’action est en cours lors du bruit : l’imparfait installe l’arrière-plan.'],
 ['d38-rel-02','relief','tenir',2,'Dans un récit au passé simple, indique la posture habituelle du veilleur, répétée sans événement particulier.','Chaque nuit, il ___ une torche près de la porte.',[I,S],[I],'L’imparfait montre ici l’habitude, sans isoler une nuit particulière.'],
 ['d38-rel-03','relief','voir',3,'Dans un récit au passé simple, ajoute l’événement nouveau qui interrompt le trajet.','Nous avancions dans la nuit quand, brusquement, nous ___ un éclair au loin.',[I,S],[S],'L’apparition nouvelle est le changement qui fait avancer ce récit.'],
 ['d38-rel-04','relief','recevoir',5,'Dans un récit au passé simple, rapporte un événement achevé qui entraîne la suite.','Le pont se leva ; ils ___ le signal, puis se mirent en route.',[I,S],[S],'La réception du signal appartient à la succession des événements du récit.'],
 ['d38-reg-01','registre','cueillir',2,'Raconte un événement terminé hier. Il n’y a pas de genre imposé : une conversation ou un récit au passé simple sont possibles.','Hier, il ___ le dernier fruit du verger.',[C,S],[C,S],'Le passé composé convient à un échange ordinaire ; le passé simple convient à un récit littéraire au passé simple. Les deux sont recevables ici.'],
 ['d38-reg-02','registre','tenir',3,'Le joueur raconte oralement une action qu’il a terminée. Choisis le temps habituel du discours oral entre ces deux propositions.','Hier, nous ___ la porte ouverte jusqu’au départ du dernier voyageur.',[C,S],[C],'Dans cet échange oral ordinaire, le passé composé convient. Un narrateur littéraire pourrait choisir le passé simple.'],
 ['d38-reg-03','registre','voir',4,'Complète un récit littéraire dont la suite des événements est racontée au passé simple.','Vous sortîtes du tunnel, vous ___ la plaine, puis vous descendîtes vers le lac.',[C,S],[S],'Le passé simple reste cohérent avec les verbes sortîtes et descendîtes.'],
 ['d38-reg-04','registre','recevoir',2,'Un journal de bord emploie le passé composé pour énumérer les actions terminées. Garde ce choix.','Il a traversé le pont, il ___ les instructions, puis il a repris le chemin.',[C,S],[C],'Le passé composé suit le système choisi dans ce journal ; un récit littéraire pourrait adopter un autre système.'],
 ['d38-ant-01','avant','cueillir',5,'Le repas commence après une cueillette terminée ; marque explicitement son antériorité au moment passé du récit.','Quand le festin commença, ils ___ les fruits tant attendus.',[Q,S],[Q],'La cueillette est terminée avant le début du festin : le plus-que-parfait exprime cette antériorité.'],
 ['d38-ant-02','avant','tenir',3,'La porte était fermée au moment où le garde arriva ; les compagnons l’avaient maintenue ouverte plus tôt. Marque cette action antérieure.','Lorsque le garde arriva, nous ___ la porte ouverte plus tôt dans la matinée.',[Q,S],[Q],'L’action de tenir précède l’arrivée du garde ; le plus-que-parfait la situe avant ce repère passé.'],
 ['d38-ant-03','avant','voir',2,'Au moment du retour de Merlin, la découverte du passage était déjà faite. Marque l’antériorité.','Quand Merlin rentra, il ___ le passage secret la veille.',[Q,S],[Q],'La découverte précède le retour ; le plus-que-parfait le rend explicite.'],
 ['d38-ant-04','avant','recevoir',4,'Dans ce récit, la remise du colis se produit ensuite, après le départ de Noki. Garde la suite d’actions au passé simple.','Noki quitta la place, puis vous ___ le colis.',[Q,S],[S],'La réception suit le départ et fait avancer le récit ; elle n’est pas antérieure.'],
 ['d38-hyp-01','hypothese','cueillir',3,'Un projet de récolte est prévu si la météo le permet. Choisis entre futur simple et conditionnel présent.','Si le temps se maintient, nous ___ des pommes demain.',[F,H],[F],'Si + présent est associé ici à une conséquence située dans l’avenir.'],
 ['d38-hyp-02','hypothese','tenir',5,'On imagine une situation qui n’est pas réalisée actuellement. Choisis entre futur simple et conditionnel présent.','Si les compagnons étaient plus nombreux, ils ___ le pont sans difficulté.',[F,H],[H],'La condition imaginée est à l’imparfait ; sa conséquence envisagée est au conditionnel présent.'],
 ['d38-hyp-03','hypothese','voir',4,'Merlin annonce l’étape à venir si les voyageurs continuent leur route.','Si vous avancez encore un peu, vous ___ la tour du sanctuaire.',[F,H],[F],'Le présent de la condition s’accorde ici avec une perspective future.'],
 ['d38-hyp-04','hypothese','recevoir',2,'L’enfant imagine ce qui se passerait si un personnage remportait un concours.','S’il remportait le concours, il ___ une coupe.',[F,H],[H],'La conséquence imaginée correspond au conditionnel présent avec si suivi de l’imparfait.'],
 ['d38-tra-01','transformer','cueillir',4,'Transforme « Nous cueillons les herbes. » en commençant par Vous, sans changer le temps.','Vous ___ les herbes.',[P,I],[P],'Le présent reste ; le sujet vous impose une autre terminaison.'],
 ['d38-tra-02','transformer','tenir',3,'Transforme « Il tint la corde. » en commençant par Nous, sans changer le temps.','Nous ___ la corde.',[S,I],[S],'Le passé simple reste ; la première personne du pluriel s’écrit avec le circonflexe.'],
 ['d38-tra-03','transformer','voir',5,'Transforme « Il a vu la lune. » en commençant par Ils, sans changer le temps.','Ils ___ la lune.',[C,Q],[C],'Au passé composé, avoir passe de a à ont ; le complément direct suit le verbe, le participe reste vu.'],
 ['d38-tra-04','transformer','recevoir',4,'Transforme « Vous recevez une carte aujourd’hui. » pour annoncer demain cette action future, au futur simple.','Demain, vous ___ une carte.',[P,F],[F],'Le repère change : le futur simple exprime cette action prévue.']
 ];
 const writing=Object.freeze({
  id:'d38-ecriture-01',title:'Le message de la forêt',
  prompt:'Sur papier, écris quatre à six phrases d’une aventure : décris le décor ou une habitude à l’imparfait, raconte une action au passé simple dans ce récit, puis précise un fait qui s’était produit auparavant au plus-que-parfait. Dans une dernière phrase, fais annoncer un projet au futur simple par Noki ou imaginer une possibilité au conditionnel présent. Emploie au moins deux des quatre verbes cueillir, tenir, voir, recevoir. Relis et entoure les verbes.',
  parentRubric:Object.freeze([
   'Le décor ou l’habitude est compréhensible ; le lecteur distingue l’action racontée du fait antérieur et peut les remettre dans l’ordre.',
   'Les temps sont choisis selon leur fonction dans le récit et le projet ou l’hypothèse exprimés.',
   'Les formes verbales respectent la personne, la terminaison et les accents ; l’auxiliaire est correctement conjugué.',
   'Inviter l’enfant à expliquer un choix de temps, puis lui proposer une reformulation si nécessaire.'
  ]),assessment:'Relecture par le parent ou l’enseignant ; aucun score automatique ni envoi de copie.'
 });
 const prefix=/^(?:je |tu |il |nous |vous |ils |j[’'])/iu;
 const freeze=a=>Object.freeze(a.slice());
 function build(school,janApi){
  if(!school||!Array.isArray(school.cards)||typeof janApi?.buildAcademy!=='function')throw Error('Catalogue et vérificateur D35 requis');
  const verifier=janApi.buildAcademy(school),cards=new Map(school.cards.map(c=>[c.id,c])),answers=new Map();
  const teaching=freeze(lessons.map(l=>Object.freeze({...l,examples:freeze(l.examples)})));
  const questions=freeze(items.map(([id,lessonId,verb,person,context,sentence,choices,accepted,explanation])=>{
   const targets=accepted.map(tense=>{
    const cardId=verb+'|'+tense+'|'+person,c=cards.get(cardId);
    if(!c||!verifier.classify(cardId,c.a).ok||!prefix.test(c.a))throw Error('Forme invalide : '+cardId);
    const subject=c.a.match(prefix)[0],form=c.a.slice(subject.length);
    // Le sujet de tous les exemples se termine ici par un espace, jamais j’.
    if(subject.endsWith('’')||subject.endsWith("'")||!sentence.toLowerCase().includes(subject.toLowerCase()+'___'))throw Error('Sujet absent : '+id);
    return Object.freeze({tense,cardId,subject,form});
   });
   if(answers.has(id)||sentence.split('___').length!==2||!accepted.every(t=>choices.includes(t)))throw Error('Énoncé invalide '+id);
   answers.set(id,Object.freeze({targets:freeze(targets),explanation}));
   return Object.freeze({id,lessonId,verb,context,sentence,choices:freeze(choices),instruction:'Choisis le temps qui convient à ce cadre, puis écris la forme manquante sans répéter le sujet.'});
  }));
  function classify(id,tense,response){
   const a=answers.get(id);
   if(!a)return {ok:false,tenseOk:false,formOk:null,rule:'inconnu'};
   const target=a.targets.find(x=>x.tense===tense);
   if(!target)return {ok:false,tenseOk:false,formOk:null,rule:'usage-du-temps'};
   if(typeof response!=='string'||response.length>256||!response.trim()||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(response))return {ok:false,tenseOk:true,formOk:false,rule:'a-revoir'};
   const value=response.trim(),result=prefix.test(value)?{ok:false,rule:'pronom'}:verifier.classify(target.cardId,target.subject+value);
   return {ok:result.ok,tenseOk:true,formOk:result.ok,rule:result.rule};
  }
  function correction(id){const a=answers.get(id);return a?Object.freeze({alternatives:a.targets,explanation:a.explanation}):null;}
  return Object.freeze({lessons:teaching,questions,writing,get:id=>questions.find(q=>q.id===id)||null,classify,correction});
 }
 return Object.freeze({build});
});
