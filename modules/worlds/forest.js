/* Graphe de la forêt, révision 1 (géométrie historique adaptée 7). Aucune simulation ni mutation. */
(function(root){'use strict';
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
// Les positions sont [centreX, piedsY], jamais le coin du rectangle du héros.
const rooms=freeze([
 {id:'A',name:'Clairière',map:[0,0],bounds:{minX:0,maxX:680,depth:0},spawn:[38,420]},
 {id:'R',name:'Ruines centrales',map:[1,0],bounds:{minX:680,maxX:2200,depth:0},spawn:[705,420]},
 {id:'C',name:'Falaise',map:[1,1],bounds:{minX:2200,maxX:3840,depth:0},spawn:[2240,125]},
 {id:'H',name:'Canopée des anciens',map:[2,1],bounds:{minX:5940,maxX:6740,depth:0},spawn:[5975,420],legacyBranch:0,features:[{id:'guardian',kind:'guardian',anchor:[6340,420],reward:'branch:0:0:guardian',optional:true},{id:'relic',kind:'relic',anchor:[6630,115],reward:'branch:0:0:relic',optional:true}]},
 {id:'G',name:'Grottes des racines',map:[1,-1],bounds:{minX:7540,maxX:8340,depth:460},spawn:[7575,420],legacyBranch:1,features:[{id:'relic',kind:'relic',anchor:[8230,875],reward:'branch:0:1:relic',optional:true}]},
 {id:'S',name:'Sanctuaire oublié',map:[3,0],bounds:{minX:9140,maxX:9940,depth:0},spawn:[9175,420],legacyBranch:2,features:[{id:'weight',kind:'mechanism',anchor:[9400,420],reward:'branch:0:2:weight',optional:true},{id:'plate',kind:'mechanism',anchor:[9315,330],reward:'branch:0:2:plate',optional:true},{id:'seal',kind:'mechanism',anchor:[9485,245],reward:'branch:0:2:mechanism',requiredPower:'dive',optional:true},{id:'relic',kind:'relic',anchor:[9830,115],reward:'branch:0:2:relic',requiredPower:'dive',optional:true}]},
 {id:'D',name:'Donjon',map:[4,0],bounds:{minX:3840,maxX:5140,depth:0},spawn:[3860,420]}
]);
const getRoom=id=>typeof id==='string'?rooms.find(r=>r.id===id)||null:null;
const walk=(from,to,threshold,extra={})=>({id:from+'-'+to,from,to,kind:'walk',threshold,arrival:getRoom(to).spawn,...extra});
const portal=(id,from,to,at,arrival,extra={})=>({id,from,to,kind:'portal',at,arrival,...extra});
const edges=freeze([
 // Les passages continus sont des seuils de carte, pas des téléporteurs ni des murs invisibles.
 walk('A','R',680),walk('R','A',680),
 walk('R','C',2200,{requiredPower:'jump',physical:true}),walk('C','R',2200,{physical:true}),
 walk('C','D',3840),walk('D','C',3840),
 portal('R-H','R','H',[810,330],[5975,420],{requiredPower:'jump',seenReward:'branch:0:0:seen',visitReward:'branch:0:0:visit'}),
 portal('H-R','H','R',[5988,420],[810,330]),
 portal('C-G','C','G',[2485,100],[7575,420],{requiredPower:'dash',seenReward:'branch:0:1:seen',visitReward:'branch:0:1:visit'}),
 portal('G-C','G','C',[7588,420],[2485,100]),
 portal('G-C-secours','G','C',[7588,875],[2485,100],{emergency:true}),
 portal('D-S','D','S',[4070,420],[9175,420],{requiredPower:'dive',seenReward:'branch:0:2:seen',visitReward:'branch:0:2:visit'}),
 portal('S-D','S','D',[9188,420],[4070,420]),
 // Les raccourcis à relique sont des retours facultatifs; le retour bas reste toujours libre.
 portal('H-R-relique','H','R',[6630,115],[810,330],{requiredReward:'branch:0:0:relic',hiddenUntilReward:true}),
 portal('G-C-relique','G','C',[8230,875],[2485,100],{requiredReward:'branch:0:1:relic',hiddenUntilReward:true}),
 portal('S-D-relique','S','D',[9830,115],[4070,420],{requiredReward:'branch:0:2:relic',hiddenUntilReward:true}),
 // Ancien cycle directionnel : explicitement distinct d'un passage bilatéral.
 portal('H-G-cycle','H','G',[6675,245],[7588,420],{oneWay:true,legacyCycle:true,requiredReward:'branch:0:0:relic',requiredPower:'dash',visitReward:'branch:0:1:visit'}),
 portal('G-S-cycle','G','S',[8275,745],[9188,420],{oneWay:true,legacyCycle:true,requiredReward:'branch:0:1:relic',requiredPower:'dive',visitReward:'branch:0:2:visit'}),
 portal('S-H-cycle','S','H',[9875,245],[5988,420],{oneWay:true,legacyCycle:true,requiredReward:'branch:0:2:relic',requiredPower:'jump',visitReward:'branch:0:0:visit'})
]);
// Variante cible adulte: même géométrie, mais parcours accessible avec la seule Plume.
// Aucun changement d'indices, aucune activation implicite dans le moteur.
const adultRooms=freeze(rooms.map(r=>r.id==='S'?{...r,features:[...r.features,{id:'mainGate',kind:'mechanism',anchor:[9485,245],reward:'forest:gate:opened',optional:false,requiresRewards:['branch:0:2:weight','branch:0:2:plate']}]}:r));
const adultEdges=freeze([
 ...edges.filter(e=>e.kind==='walk').map(e=>e.id==='C-D'?{...e,physical:true,requiredReward:'forest:gate:opened',alternativeReward:'cleared:0'}:e),
 portal('R-G','R','G',[810,330],[7575,420],{seenReward:'branch:0:1:seen',visitReward:'branch:0:1:visit'}),
 portal('G-R','G','R',[7588,420],[810,330]),
 portal('G-R-secours','G','R',[7588,875],[810,330],{emergency:true}),
 portal('G-R-relique','G','R',[8230,875],[810,330],{requiredReward:'branch:0:1:relic',hiddenUntilReward:true}),
 portal('C-H','C','H',[2485,100],[5975,420],{requiredPower:'jump',seenReward:'branch:0:0:seen',visitReward:'branch:0:0:visit'}),
 portal('H-C','H','C',[5988,420],[2485,100]),
 portal('H-C-relique','H','C',[6630,115],[2485,100],{requiredReward:'branch:0:0:relic',hiddenUntilReward:true}),
 portal('C-S','C','S',[3000,420],[9175,420],{requiredPower:'jump',seenReward:'branch:0:2:seen',visitReward:'branch:0:2:visit'}),
 portal('S-C','S','C',[9188,420],[3000,420]),
 portal('S-C-relique','S','C',[9830,115],[3000,420],{requiredReward:'branch:0:2:relic',hiddenUntilReward:true}),
 portal('H-R-raccourci','H','R',[6675,245],[1500,420],{requiredReward:'branch:0:0:relic',shortcut:true}),
 portal('R-H-raccourci','R','H',[1500,420],[6675,245],{requiredReward:'branch:0:0:relic',shortcut:true}),
 portal('G-S-option','G','S',[8275,745],[9875,245],{requiredPower:'jump',requiredReward:'branch:0:1:relic',shortcut:true,visitReward:'branch:0:2:visit'}),
 portal('S-G-option','S','G',[9875,245],[8275,745],{requiredReward:'branch:0:1:relic',shortcut:true,visitReward:'branch:0:1:visit'})
]);
// Intentions P1-B uniquement : ne sont jamais consultées par les helpers de transition.
const nextPlan=freeze([
 {between:['R','G'],goal:'Accès libre aux grottes avant la falaise; niche Plongeon facultative.'},
 {between:['C','H'],goal:'Canopée après la montée physique par la Plume.'},
 {between:['C','S'],goal:'Sanctuaire avant le verrou du donjon, sans Plongeon obligatoire.'},
 {between:['H','R'],goal:'Raccourci mécanique bidirectionnel ouvert depuis H.'},
 {between:['H','S'],goal:'Pont restauré par levier.'},
 {between:['G','S'],goal:'Connexion optionnelle déverrouillable.'},
 {between:['S','D'],goal:'Porte physique par mécanismes; ne pas bloquer les anciens profils terminés.'}
]);
const contains=(collection,id)=>Array.isArray(collection)?collection.includes(id):collection instanceof Set?collection.has(id):typeof collection?.has==='function'?collection.has(id):false;
const locate=centerX=>Number.isFinite(centerX)?rooms.find(r=>centerX>=r.bounds.minX&&centerX<r.bounds.maxX)?.id||null:null;
function makeAPI(edgeList,revision,roomList=rooms){
 const localGetRoom=id=>typeof id==='string'?roomList.find(r=>r.id===id)||null:null;
 const crossing=(fromId,toId)=>edgeList.find(e=>e.kind==='walk'&&e.from===fromId&&e.to===toId)||null;
 function doorAt(roomId,x,y,rewards){
  if(!Number.isFinite(x)||!Number.isFinite(y)||locate(x)!==roomId)return null;
  return edgeList.find(e=>e.kind==='portal'&&e.from===roomId&&Math.abs(x-e.at[0])<38&&Math.abs(y-e.at[1])<18&&(!e.hiddenUntilReward||contains(rewards,e.requiredReward)))||null;
 }
 function canTraverse(edge,state={}){
  if(!edge||!edgeList.includes(edge))return false;
  const {owned,rewards,devMode=false}=state||{};
  // Pour les arêtes walk, c'est une indication de carte; la collision réelle décide du mouvement.
  // Le mode dev dispense du pouvoir mais ne crée jamais les reliques requises.
  return (!edge.requiredReward||contains(rewards,edge.requiredReward)||!!edge.alternativeReward&&contains(rewards,edge.alternativeReward))&&(!edge.requiredPower||devMode===true||contains(owned,edge.requiredPower));
 }
 function transition(roomId,x,y,state={}){
  const {rewards,portalCD=0}=state||{};
  if(portalCD!==0)return {status:'none'};
  const edge=doorAt(roomId,x,y,rewards);
  if(!edge)return {status:'none'};
  if(!canTraverse(edge,state))return {status:'locked',edge};
  return {status:'open',edge,roomId:edge.to,arrival:edge.arrival.slice()};
 }
 return {revision,rooms:roomList,edges:edgeList,getRoom:localGetRoom,locate,crossing,doorAt,canTraverse,transition,validate:(level,graph={rooms:roomList,edges:edgeList})=>validate(level,graph)};
}
// Vérification pure du catalogue et de la géométrie legacy. Les sauts sont testés en navigateur.
function validate(level,graph={rooms,edges}){
 const errors=[],bad=m=>errors.push(m),rs=graph?.rooms,es=graph?.edges;
 if(!Array.isArray(rs)||!Array.isArray(es)||!Array.isArray(level?.p)||!Number.isFinite(level?.w))return {ok:false,errors:['Catalogue ou géométrie absent']};
 const ids=new Set(),mapKeys=new Set(),validRooms=new Map();
 const pair=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite);
 const bounds=r=>r?.bounds&&Number.isFinite(r.bounds.minX)&&Number.isFinite(r.bounds.maxX)&&Number.isFinite(r.bounds.depth)&&r.bounds.minX>=0&&r.bounds.maxX>r.bounds.minX&&r.bounds.maxX<=level.w&&r.bounds.depth>=0;
 function inside(r,p){return r&&pair(p)&&p[0]-13>=r.bounds.minX&&p[0]+13<=r.bounds.maxX&&p[1]>=0&&p[1]<=460+r.bounds.depth;}
 const intersects=(a,b)=>a[0]<b[0]+b[2]&&a[0]+a[2]>b[0]&&a[1]<b[1]+b[3]&&a[1]+a[3]>b[1];
 function standable(p){if(!pair(p))return false;const [x,y]=p,body=[x-13,y-32,26,32];return level.p.some(a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite)&&a[1]===y&&x-13>=a[0]&&x+13<=a[0]+a[2])&&!(level.walls||[]).some(a=>intersects(body,a))&&!(level.spikes||[]).some(([sx,sy,sw])=>intersects(body,[sx,sy-18,sw,18]));}
 for(const r of rs){
  if(!r||typeof r.id!=='string'||!r.id||ids.has(r.id)){bad('ID salle dupliqué ou invalide');continue;}ids.add(r.id);
  if(!bounds(r)){bad('Limites invalides : '+r.id);continue;}validRooms.set(r.id,r);
  if(!pair(r.map)||mapKeys.has(r.map.join(',')))bad('Coordonnée carte invalide ou dupliquée : '+r.id);else mapKeys.add(r.map.join(','));
  if(!inside(r,r.spawn)||!standable(r.spawn))bad('Point de départ dangereux : '+r.id);
  const featureIds=new Set();for(const f of r.features||[]){if(!f||typeof f.id!=='string'||featureIds.has(f.id)||!inside(r,f.anchor)||!standable(f.anchor)||typeof f.reward!=='string')bad('Indice de salle invalide : '+r.id);else featureIds.add(f.id);}
 }
 for(const id of ['A','R','C','H','G','S','D'])if(!ids.has(id))bad('Salle manquante : '+id);
 if(ids.size!==7)bad('Nombre de salles invalide');
 const order=[...validRooms.values()].sort((a,b)=>a.bounds.minX-b.bounds.minX);
 for(let i=1;i<order.length;i++)if(order[i-1].bounds.maxX>order[i].bounds.minX)bad('Limites superposées : '+order[i-1].id+'/'+order[i].id);
 const edgeIds=new Set();
 for(const e of es){
  if(!e||typeof e.id!=='string'||!e.id||edgeIds.has(e.id)){bad('ID connexion dupliqué ou invalide');continue;}edgeIds.add(e.id);
  const from=validRooms.get(e.from),to=validRooms.get(e.to);
  if(!from||!to||from===to){bad('Destination invalide : '+e.id);continue;}
  if(!inside(to,e.arrival)||!standable(e.arrival))bad('Arrivée dangereuse : '+e.id);
  if(e.kind==='portal'){if(!inside(from,e.at)||!standable(e.at))bad('Porte dangereuse : '+e.id);}
  else if(e.kind==='walk'){const shared=from.bounds.maxX===to.bounds.minX?from.bounds.maxX:to.bounds.maxX===from.bounds.minX?to.bounds.maxX:null;if(shared===null||e.threshold!==shared)bad('Seuil non adjacent : '+e.id);}
  else bad('Type inconnu : '+e.id);
  if(e.requiredPower&&!['jump','dash','dive'].includes(e.requiredPower))bad('Pouvoir inconnu : '+e.id);
  if(e.requiredReward&&typeof e.requiredReward!=='string')bad('Récompense invalide : '+e.id);
  if(e.alternativeReward&&(!e.requiredReward||typeof e.alternativeReward!=='string'))bad('Alternative invalide : '+e.id);
  if(!e.oneWay&&!es.some(v=>v&&v.from===e.to&&v.to===e.from&&v.kind===e.kind&&!v.oneWay))bad('Retour absent : '+e.id);
  if(e.oneWay&&(!e.legacyCycle||e.kind!=='portal'||!e.requiredReward))bad('Sens unique non justifié : '+e.id);
 }
 // Toute salle doit disposer d'un chemin de secours jusqu'au départ sans nouveau pouvoir ni récompense.
 const reachable=new Set(['A']);let changed=true;
 while(changed){changed=false;for(const e of es)if(e&&reachable.has(e.to)&&validRooms.has(e.from)&&!e.requiredPower&&!e.requiredReward&&!reachable.has(e.from)){reachable.add(e.from);changed=true;}}
 for(const id of validRooms.keys())if(!reachable.has(id))bad('Retour libre impossible : '+id);
 return {ok:errors.length===0,errors};
}
// Frozen IDs from the actual revision-6 forest (e91cae6). Moving geometry must
// not renumber unique rewards. Only the two cliff gems and lowered ledge move.
const gemLayout=freeze([{"id":0,"x":853.3333333333334,"y":386},{"id":1,"x":1026.6666666666667,"y":386},{"id":2,"x":1448,"y":386},{"id":3,"x":1824,"y":386},{"id":4,"x":2012,"y":386},{"id":5,"x":2260,"y":91},{"id":6,"x":2700,"y":91},{"id":7,"x":2940,"y":386},{"id":8,"x":3060,"y":386},{"id":9,"x":3310,"y":386},{"id":10,"x":3503.3333333333335,"y":151},{"id":11,"x":3636.6666666666665,"y":151},{"id":12,"x":3993.3333333333335,"y":386},{"id":13,"x":4146.666666666667,"y":386},{"id":14,"x":4883.333333333333,"y":386},{"id":15,"x":250,"y":301},{"id":16,"x":475,"y":251},{"id":17,"x":810,"y":296},{"id":18,"x":1030,"y":216},{"id":19,"x":1400,"y":296},{"id":20,"x":1620,"y":276},{"id":21,"x":1815,"y":291},{"id":22,"x":2485,"y":66},{"id":23,"x":2995,"y":286},{"id":24,"x":3210,"y":206},{"id":25,"x":3895,"y":276},{"id":26,"x":4120,"y":191},{"id":27,"x":4330,"y":111},{"id":28,"x":4570,"y":196},{"id":29,"x":4830,"y":286},{"id":30,"x":6206.666666666667,"y":386},{"id":31,"x":6473.333333333333,"y":386},{"id":32,"x":6115,"y":296},{"id":33,"x":6285,"y":211},{"id":34,"x":6465,"y":126},{"id":35,"x":6635,"y":81},{"id":36,"x":6485,"y":296},{"id":37,"x":6650,"y":211},{"id":38,"x":7615,"y":386},{"id":39,"x":7925,"y":616},{"id":40,"x":8085,"y":711},{"id":41,"x":8250,"y":711},{"id":42,"x":7806.666666666667,"y":841},{"id":43,"x":8073.333333333333,"y":841},{"id":44,"x":7715,"y":751},{"id":45,"x":8065,"y":581},{"id":46,"x":7885,"y":496},{"id":47,"x":7715,"y":411},{"id":48,"x":9406.666666666666,"y":386},{"id":49,"x":9673.333333333334,"y":386},{"id":50,"x":9315,"y":296},{"id":51,"x":9485,"y":211},{"id":52,"x":9665,"y":126},{"id":53,"x":9835,"y":81},{"id":54,"x":9685,"y":296},{"id":55,"x":9850,"y":211}]);
const api=freeze({...makeAPI(edges,1),nextPlan,adult:{...makeAPI(adultEdges,2,adultRooms),gems:gemLayout}});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AcademyForest=api;
})(typeof window!=='undefined'?window:globalThis);
