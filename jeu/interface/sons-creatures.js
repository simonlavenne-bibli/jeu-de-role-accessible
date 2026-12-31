/**
 * sons-creatures.js — Les sons enregistrés des créatures (jeu/sons/).
 *
 * Les sons communs (jeu/sons/commun/) servent à toutes : chaque créature les joue à sa hauteur
 * (« sons.vitesse » dans sa fiche). Son cri d'attaque et son cri de victoire peuvent être
 * à elle (« sons.attaque », « sons.victoire »).
 * Tant qu'un fichier n'est pas chargé, le son fabriqué par le programme le remplace.
 * Chaque son est joué une seule fois : on reconnaît l'intention au bruit lui-même.
 */
import { CREATURES } from '../contenu/creatures/index.js';
import { jouerSigne as signeFabrique } from '../../essais/combats/interface/signes-sonores.js';

var COMMUNS = ['tourner', 'bondir', 'proteger', 'mort', 'parade'];

var tampons = {};     // 'commun/bondir' : son décodé
var signe = null;     // le son à reconnaître en cours
var demandes = {};    // fichiers demandés ou déjà là ; un échec est redemandé à l'appui suivant

// À appeler pendant un appui : iPhone n'autorise le son qu'à ce moment-là.
export function chargerSons() {
  if (!window.Mixeur || !window.fetch || !Mixeur.preparer()) { return; }
  COMMUNS.forEach(function (nom) { charger('commun/' + nom); });
  Object.keys(CREATURES).forEach(function (id) { 
    if (CREATURES[id].sons.attaque) { charger(id + '/attaque'); }
    if (CREATURES[id].sons.victoire) { charger(id + '/victoire'); }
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

function lancer(tampon, couche, t, vitesse) {
  var source = Mixeur.contexte().createBufferSource();
  source.buffer = tampon;
  source.playbackRate.value = vitesse;
  source.connect(Mixeur.couche(couche));
  source.start(t);
  return source;
}

// Coupe le son à reconnaître, s'il dure encore : le joueur a déjà choisi, ou le réécoute.
export function taireSigne() {
  if (signe) { signe.stop(); signe = null; }
}

// v : la hauteur tirée pour cet assaut (tirerVariante), gardée à la réécoute.
// Rend la durée, en secondes (0 pour un son fabriqué, toujours court).
export function jouerSigne(creature, intention, v) {
  var tampon = tampons['commun/' + intention];
  taireSigne();
  if (!tampon || !Mixeur.preparer()) { signeFabrique(creature, intention, v); return 0; }
  var vitesse = CREATURES[creature].sons.vitesse * v.h, duree = tampon.duration / vitesse;
  signe = lancer(tampon, 'indices', Mixeur.contexte().currentTime + 0.05, vitesse);
  if (window.Sons) { Sons.attenuer(Math.max(2500, duree * 1000)); }
  return duree;
}

// Joue un son de créature par la couche des bruitages : muet si le joueur les a coupés.
function bruitage(nom, creature, tampon, vitesse, delai) {
  Sons.definir(nom + '-' + creature, function (t) { lancer(tampon, 'bruitages', t, vitesse); });
  Sons.jouer(nom, creature, { delai: delai });
  return tampon.duration / vitesse;
}

// Le cri d'attaque. Rend sa durée en secondes, ou 0 si la créature n'a pas encore le sien.
export function attaquer(creature) {
  var tampon = tampons[creature + '/attaque'];
  return tampon ? bruitage('cri-attaque', creature, tampon, 0.94 + Math.random() * 0.12, 0) : 0;
}

// Le bouclier du héros arrête le coup : le même son pour toutes les créatures. Rend 0 si le son manque.
export function parer(delai) {
  return tampons['commun/parade'] ? bruitage('coup-sur-le-bouclier', 'commun', tampons['commun/parade'], 1, delai) : 0;
}

// La créature a vaincu le héros. Rend la durée en secondes, ou 0 si elle n'a pas son propre cri de victoire.
export function triompher(creature, delai) {
  var tampon = tampons[creature + '/victoire'];
  return tampon ? bruitage('triomphe', creature, tampon, 1, delai) : 0;
}

// La mort de la créature, après le coup de lame. Rend sa durée en secondes, ou 0 si le son manque.
export function mourir(creature, delai) {
  if (!tampons['commun/mort']) { return 0; }
  Sons.jouer('lame', null, { delai: delai });
  return bruitage('fin-creature', creature, tampons['commun/mort'], CREATURES[creature].sons.vitesse, delai);
}
