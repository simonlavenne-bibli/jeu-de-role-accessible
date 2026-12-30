/**
 * reglages.js — Les réglages du jeu. Chacun est un bouton : l'activer passe à la valeur suivante.
 * Ainsi ils se disent, se parcourent et se touchent comme tous les autres choix.
 * Les couleurs, la taille, les volumes et plusieurs cases sont communs avec l'essai des combats.
 */
import { lire, ecrire } from './memoire.js';

export var COULEURS = ['blanc-sur-noir', 'noir-sur-blanc', 'jaune-sur-noir', 'orange-sur-noir'];
export var TAILLES = ['100', '125', '150', '175', '200', '250'];
var ATTRIBUTS = { couleurs: 'data-couleurs', taille: 'data-taille' };

// Change les couleurs ou la taille du texte : l'écran suit aussitôt.
export function mettre(cle, valeur) {
  ecrire(cle, valeur);
  document.documentElement.setAttribute(ATTRIBUTS[cle], valeur);
}

function ouiNon(cle, texte, defaut, appliquer) {
  return {
    texte: texte,
    lire: function () { return lire(cle, defaut) === 'non' ? 'etat.non' : 'etat.oui'; },
    suivant: function () { ecrire(cle, lire(cle, defaut) === 'non' ? 'oui' : 'non'); if (appliquer) { appliquer(); } }
  };
}
function volume(couche, texte) {
  return {
    texte: texte,
    lire: function () { return 'volume.' + Math.round(Mixeur.lireVolume(couche) * 4) * 25; },
    suivant: function () { var v = Math.round(Mixeur.lireVolume(couche) * 4) - 1; Mixeur.volume(couche, (v < 0 ? 4 : v) / 4); },
    // Un son au nouveau volume, pour juger.
    essai: couche === 'bruitages' || couche === 'indices' ? function () { Sons.jouer('parade'); } : null
  };
}
function liste(cle, texte, prefixe, valeurs) {
  function actuel() { var v = lire(cle, valeurs[0]); return valeurs.indexOf(v) < 0 ? valeurs[0] : v; }
  return {
    texte: texte,
    lire: function () { return prefixe + actuel(); },
    suivant: function () {
      mettre(cle, valeurs[(valeurs.indexOf(actuel()) + 1) % valeurs.length]);
    }
  };
}

// Qui joue avec l'écran peut lancer lui-même le dé. À l'oreille ou avec un lecteur d'écran, il part toujours
// tout seul : le glissement d'un doigt y sert déjà à parcourir l'écran.
export function peutLancer() {
  return reglage('des') && reglage('illustrations') && ['vue', 'agrandi'].indexOf(lire('jeu-mode', '')) >= 0 && !reglage('jeu-double', 'non');
}
export function lancerAuto() { return lire('jeu-lancer', 'doigt') === 'auto'; }

export function reglage(cle, defaut) { return lire(cle, defaut || 'oui') !== 'non'; }

// Transmet les réglages de son aux modules concernés.
export function appliquerSons() {
  Voix.activer(reglage('jeu-voix'));
  Sons.activer(reglage('sons'));
  if (!reglage('musique')) { Musique.arreter(); }
}

// Remet tout au départ, pour un nouveau joueur sur le même appareil.
export function reglagesDeDepart() {
  ['sons', 'musique', 'des', 'jeu-lancer', 'illustrations', 'jeu-mouvements', 'vibrations'].forEach(function (cle) { ecrire(cle, null); });
  Mixeur.COUCHES.forEach(function (couche) { Mixeur.volume(couche, 1); });
  mettre('couleurs', COULEURS[0]);
  mettre('taille', TAILLES[0]);
}

export function listeDesReglages() {
  var r = [
    ouiNon('jeu-voix', 'reglage.voix', 'oui', appliquerSons),
    ouiNon('jeu-double', 'reglage.double', 'non'),
    volume('voix', 'reglage.volume-voix'),
    volume('indices', 'reglage.volume-indices'),
    volume('bruitages', 'reglage.volume-bruitages'),
    volume('ambiance', 'reglage.volume-ambiance'),
    ouiNon('sons', 'reglage.bruitages', 'oui', appliquerSons),
    ouiNon('musique', 'reglage.musique', 'oui', appliquerSons),
    liste('couleurs', 'reglage.couleurs', 'couleur.', COULEURS),
    liste('taille', 'reglage.taille', 'taille.', TAILLES),
    ouiNon('des', 'reglage.des', 'oui'),
    ouiNon('illustrations', 'reglage.images', 'oui'),
    ouiNon('jeu-mouvements', 'reglage.mouvements', 'oui')
  ];
  // Placé après les réglages dont il dépend : changer l'un d'eux ne déplace pas le bouton touché.
  if (peutLancer()) {
    r.push({
      texte: 'reglage.lancer',
      lire: function () { return lancerAuto() ? 'lancer.auto' : 'lancer.doigt'; },
      suivant: function () { ecrire('jeu-lancer', lancerAuto() ? 'doigt' : 'auto'); }
    });
  }
  if (navigator.vibrate) { r.push(ouiNon('vibrations', 'reglage.vibrations', 'oui')); }
  return r;
}
