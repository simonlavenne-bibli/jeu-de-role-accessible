/**
 * sons-creatures.js — Les sons propres à chaque créature, enregistrés (jeu/sons/<créature>/).
 *
 * Une créature qui en a les nomme dans sa fiche (« sons »). Les autres, et celles dont les fichiers
 * ne sont pas encore chargés, gardent les sons fabriqués (essais/combats/interface/signes-sonores.js).
 * La forme est la même pour toutes, comme l'expliquent les règles du jeu :
 *   tourner   un grattement qui passe trois fois d'une oreille à l'autre
 *   bondir    un souffle qui monte
 *   proteger  deux coups sourds
 */
import { CREATURES } from '../contenu/creatures/index.js';
import { jouerSigne as signeFabrique } from '../../essais/combats/interface/signes-sonores.js';

// Départ de chaque répétition, en secondes, et côté où elle s'entend (0 : au centre).
var FORMES = {
  tourner: [[0, 1], [0.36, -1], [0.72, 1]],
  bondir: [[0, 0]],
  proteger: [[0, 0], [0.38, 0]]
};
var COTE = 0.9;

var tampons = {};     // 'loup-garou/bondir' : son décodé
var demandes = {};    // fichiers demandés ou déjà là ; un échec est redemandé à l'appui suivant

// À appeler pendant un appui : iPhone n'autorise le son qu'à ce moment-là.
export function chargerSons() {
  if (!window.Mixeur || !window.fetch || !Mixeur.preparer()) { return; }
  Object.keys(CREATURES).forEach(function (id) {
    (CREATURES[id].sons || []).forEach(function (nom) { charger(id + '/' + nom); });
  });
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
export function jouerSigne(creature, intention, v) {
  var tampon = tampons[creature + '/' + intention];
  if (!tampon || !Mixeur.preparer()) { signeFabrique(creature, intention, v); return; }
  if (window.Sons) { Sons.attenuer(2500); }
  var t = Mixeur.contexte().currentTime + 0.05;
  FORMES[intention].forEach(function (f) { lancer(tampon, 'indices', t + f[0] * v.d, v.h, f[1] * v.cote * COTE); });
}

// Le cri d'attaque. Rend faux si la créature n'a pas encore le sien.
export function attaquer(creature) {
  var tampon = tampons[creature + '/attaque'];
  if (!tampon) { return false; }
  Sons.definir('attaque-' + creature, function (t) { lancer(tampon, 'bruitages', t, 0.94 + Math.random() * 0.12, 0); });
  Sons.jouer('attaque', creature);   // muet si les bruitages sont coupés
  return true;
}
