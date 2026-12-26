/**
 * reglages.js — Les réglages du jeu. Chacun est un bouton : l'activer passe à la valeur suivante.
 * Ainsi ils se disent, se parcourent et se touchent comme tous les autres choix.
 * Les couleurs, la taille, les volumes et plusieurs cases sont communs avec l'essai des combats.
 */
import { lire, ecrire } from './memoire.js';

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
    suivant: function () { var v = Math.round(Mixeur.lireVolume(couche) * 4) - 1; Mixeur.volume(couche, (v < 0 ? 4 : v) / 4); }
  };
}
function liste(cle, attribut, texte, prefixe, valeurs) {
  function actuel() { var v = lire(cle, valeurs[0]); return valeurs.indexOf(v) < 0 ? valeurs[0] : v; }
  return {
    texte: texte,
    lire: function () { return prefixe + actuel(); },
    suivant: function () {
      var v = valeurs[(valeurs.indexOf(actuel()) + 1) % valeurs.length];
      ecrire(cle, v);
      document.documentElement.setAttribute(attribut, v);
    }
  };
}

export function reglage(cle, defaut) { return lire(cle, defaut || 'oui') !== 'non'; }

// Transmet les réglages de son aux modules concernés.
export function appliquerSons() {
  Voix.activer(reglage('jeu-voix'));
  Sons.activer(reglage('sons'));
  if (!reglage('musique')) { Musique.arreter(); }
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
    liste('couleurs', 'data-couleurs', 'reglage.couleurs', 'couleur.', ['blanc-sur-noir', 'noir-sur-blanc', 'jaune-sur-noir', 'orange-sur-noir']),
    liste('taille', 'data-taille', 'reglage.taille', 'taille.', ['100', '125', '150', '175']),
    ouiNon('des', 'reglage.des', 'oui'),
    ouiNon('illustrations', 'reglage.images', 'oui'),
    ouiNon('jeu-mouvements', 'reglage.mouvements', 'oui')
  ];
  if (navigator.vibrate) { r.push(ouiNon('vibrations', 'reglage.vibrations', 'oui')); }
  return r;
}
