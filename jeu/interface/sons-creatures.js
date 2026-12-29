/**
 * sons-creatures.js — Les sons enregistrés des créatures (jeu/sons/).
 *
 * Les sons communs (jeu/sons/commun/) servent à toutes : chaque créature les joue à sa hauteur
 * (« sons.vitesse » dans sa fiche). Son cri d'attaque peut être à elle (« sons.attaque »).
 * Tant qu'un fichier n'est pas chargé, le son fabriqué par le programme le remplace.
 * La forme suit l'explication donnée au joueur :
 *   tourner   trois grattements qui passent d'une oreille à l'autre
 *   bondir    un seul élan, vif et bref
 *   proteger  deux coups sourds
 */
import { CREATURES } from '../contenu/creatures/index.js';
import { jouerSigne as signeFabrique } from '../../essais/combats/interface/signes-sonores.js';

// Les sons à enchaîner, et le côté où chacun s'entend (0 : au centre).
var FORMES = {
  tourner: [['commun/tourner-1', 1], ['commun/tourner-2', -1], ['commun/tourner-3', 1]],
  bondir: [['commun/bondir', 0]],
  proteger: [['commun/proteger', 0], ['commun/proteger', 0]]
};
var MORT = 'commun/mort';
var COTE = 0.9;
var PAUSE = 0.1;      // entre deux sons d'une même forme, en secondes

var tampons = {};     // 'commun/bondir' : son décodé
var demandes = {};    // fichiers demandés ou déjà là ; un échec est redemandé à l'appui suivant

// À appeler pendant un appui : iPhone n'autorise le son qu'à ce moment-là.
export function chargerSons() {
  if (!window.Mixeur || !window.fetch || !Mixeur.preparer()) { return; }
  Object.keys(FORMES).forEach(function (i) { FORMES[i].forEach(function (f) { charger(f[0]); }); });
  charger(MORT);
  Object.keys(CREATURES).forEach(function (id) { if (CREATURES[id].sons.attaque) { charger(id + '/attaque'); } });
}

function charger(cle) {
  if (demandes[cle]) { return; }
  demandes[cle] = true;
  function rate() { demandes[cle] = false; }
  fetch('sons/' + cle + '.mp3')
    .then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.arrayBuffer(); })
    // Forme à rappels : acceptée aussi par les anciens Safari.
    .then(function (donnees) { Mixeur.contexte().decodeAudioData(donnees, function (t) { tampons[cle] = t; }, rate); })
    .catch(rate);
}

function lancer(tampon, couche, t, vitesse, cote) {
  var audio = Mixeur.contexte(), source = audio.createBufferSource(), sortie = Mixeur.couche(couche);
  source.buffer = tampon;
  source.playbackRate.value = vitesse;
  if (cote && audio.createStereoPanner) {
    var p = audio.createStereoPanner();
    p.pan.value = cote;
    p.connect(sortie);
    sortie = p;
  }
  source.connect(sortie);
  source.start(t);
}

// v : hauteur, durée et côté tirés pour cet assaut (tirerVariante), gardés à la réécoute.
// Rend la durée totale, en secondes (0 pour un son fabriqué, toujours court).
export function jouerSigne(creature, intention, v) {
  var forme = FORMES[intention];
  if (!forme.every(function (f) { return tampons[f[0]]; }) || !Mixeur.preparer()) { signeFabrique(creature, intention, v); return 0; }
  var vitesse = CREATURES[creature].sons.vitesse * v.h, depart = Mixeur.contexte().currentTime + 0.05, t = 0;
  forme.forEach(function (f) {
    lancer(tampons[f[0]], 'indices', depart + t, vitesse, f[1] * v.cote * COTE);
    t += tampons[f[0]].duration / vitesse + PAUSE * v.d;
  });
  if (window.Sons) { Sons.attenuer(Math.max(2500, t * 1000)); }
  return t;
}

// Joue un son de créature par la couche des bruitages : muet si le joueur les a coupés.
function bruitage(nom, creature, tampon, vitesse, delai) {
  Sons.definir(nom + '-' + creature, function (t) { lancer(tampon, 'bruitages', t, vitesse, 0); });
  Sons.jouer(nom, creature, { delai: delai });
  return tampon.duration / vitesse;
}

// Le cri d'attaque. Rend sa durée en secondes, ou 0 si la créature n'a pas encore le sien.
export function attaquer(creature) {
  var tampon = tampons[creature + '/attaque'];
  return tampon ? bruitage('cri-attaque', creature, tampon, 0.94 + Math.random() * 0.12, 0) : 0;
}

// La mort de la créature, après le coup de lame. Rend sa durée en secondes, ou 0 si le son manque.
export function mourir(creature, delai) {
  if (!tampons[MORT]) { return 0; }
  Sons.jouer('lame', null, { delai: delai });
  return bruitage('fin-creature', creature, tampons[MORT], CREATURES[creature].sons.vitesse, delai);
}
