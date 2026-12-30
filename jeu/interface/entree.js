/**
 * entree.js — Le premier pas du joueur : trouver ses réglages, une question par écran.
 *
 *   question → (selon la réponse) geste, volume, taille, couleurs, voix → résumé
 *
 * Chaque réponse s'applique tout de suite. Depuis le résumé, le joueur valide, change
 * l'affichage, découvre les autres options une par une, ou recommence.
 * Rien n'est envoyé : tout reste sur l'appareil.
 */
import { lire, ecrire } from './memoire.js';
import { reglage, listeDesReglages, appliquerSons, reglagesDeDepart, mettre, TAILLES, COULEURS } from './reglages.js';

var montrer = null;      // montrerMenu, de principal.js
var fin = null;          // où aller quand le joueur a validé
var dejaRepondu = false; // un profil a déjà été choisi : le suivant repart de zéro

export function dejaRegle() { return lire('jeu-regle', 'non') === 'oui'; }
export function parcoursEnCours() { return !!fin; }

// options.mode : saute la question (« J'utilise un lecteur d'écran » sur la couverture).
export function parcours(afficherMenu, apres, options) {
  montrer = afficherMenu;
  fin = apres;
  dejaRepondu = dejaRegle();
  if (options && options.mode) { choisirMode(options.mode); } else { question(); }
}

function question() {
  montrer({
    titre: 'titre.entree', lignes: ['mode.question'], deuxAppuis: true,
    choix: ['voix', 'agrandi', 'vue', 'lecteur'].map(function (mode) {
      return { texte: 'mode.' + mode, agir: function () { choisirMode(mode); } };
    })
  });
}

function choisirMode(mode) {
  if (dejaRepondu) { reglagesDeDepart(); }
  dejaRepondu = true;
  ecrire('jeu-mode', mode);
  ecrire('jeu-voix', mode === 'lecteur' ? 'non' : 'oui');
  ecrire('jeu-double', mode === 'voix' ? 'oui' : 'non');
  if (mode === 'agrandi' && TAILLES.indexOf(lire('taille', '100')) < TAILLES.indexOf('150')) { mettre('taille', '150'); }
  appliquerSons();
  if (mode === 'voix') { geste(); }
  else if (mode === 'agrandi') { taille(function () { couleurs(voix); }); }
  else if (mode === 'vue') { voix(); }
  else { resume(); }
}

// --- Les questions ----------------------------------------------------------
function geste() {
  montrer({ titre: 'titre.geste', lignes: ['entree.geste'], choix: [{ texte: 'entree.geste.bouton', agir: function () { volume(); } }] });
}

// Un écran où l'on compare : choisir une valeur l'applique et reste sur place.
function comparer(e, valeurs, actuelle, choisir, suite) {
  function ecran(focus) {
    var choix = valeurs.map(function (v, i) {
      return {
        texte: v.valeur === actuelle() ? [v.texte, 'etat.actuel'] : v.texte,
        apercu: v.apercu,
        agir: function () { choisir(v.valeur); ecran(i); }
      };
    });
    choix.push({ texte: 'choix.continuer', agir: suite });
    montrer({ titre: e.titre, lignes: e.lignes, choix: choix }, focus === undefined ? {} : { focus: focus, voirLaFin: true });
  }
  ecran();
}

function volume() {
  comparer({ titre: 'reglage.volume-voix', lignes: ['entree.volume'] },
    [100, 75, 50, 25].map(function (v) { return { valeur: v, texte: 'volume.' + v }; }),
    function () { return Math.round(Mixeur.lireVolume('voix') * 4) * 25; },
    function (v) { Mixeur.volume('voix', v / 100); }, resume);
}

function taille(suite) {
  comparer({ titre: 'reglage.taille', lignes: ['entree.taille'] },
    TAILLES.map(function (v) { return { valeur: v, texte: 'taille.' + v, apercu: { taille: v } }; }),
    function () { return lire('taille', '100'); }, function (v) { mettre('taille', v); }, suite);
}

function couleurs(suite) {
  comparer({ titre: 'reglage.couleurs', lignes: ['entree.couleurs'] },
    COULEURS.map(function (v) { return { valeur: v, texte: 'couleur.' + v, apercu: { couleurs: v } }; }),
    function () { return lire('couleurs', COULEURS[0]); }, function (v) { mettre('couleurs', v); }, suite);
}

function voix() {
  function repondre(v) { return function () { ecrire('jeu-voix', v); appliquerSons(); resume(); }; }
  montrer({ titre: 'reglage.voix', lignes: ['entree.voix'], choix: [
    { texte: 'entree.voix.oui', agir: repondre('oui') }, { texte: 'entree.voix.non', agir: repondre('non') }
  ] });
}

// --- Le résumé ----------------------------------------------------------------
function resume() {
  var mode = lire('jeu-mode', 'vue'), parNom = {};
  listeDesReglages().forEach(function (r) { parNom[r.texte] = r; });
  // À l'oreille, on dit ce qui s'entend ; sinon, ce qui se voit.
  var utiles = mode === 'voix' ? ['reglage.voix', 'reglage.volume-voix', 'reglage.double'] : ['reglage.voix', 'reglage.taille', 'reglage.couleurs'];
  var lignes = ['mode.' + mode].concat(utiles.map(function (t) { return [t, parNom[t].lire()]; }));
  if (mode === 'lecteur') { lignes.push('entree.lecteur'); }
  lignes.push('entree.resume');
  montrer({ titre: 'titre.resume', lignes: lignes, choix: [
    { texte: 'entree.valider', agir: valider },
    { texte: 'entree.affichage', agir: function () { taille(function () { couleurs(resume); }); } },
    { texte: 'entree.autres', agir: function () { autres(0); } },
    { texte: 'entree.recommencer', agir: question }
  ] });
}

function valider() {
  var apres = fin;
  ecrire('jeu-regle', 'oui');
  fin = null;
  apres();
}

// --- Les autres options, une par écran, avec ce à quoi elles servent -------------
function autres(rang, focus) {
  var tous = listeDesReglages();
  function trouver(noms) { return tous.filter(function (r) { return noms.indexOf(r.texte) >= 0; }); }
  var ecrans = ['images', 'mouvements', 'des', 'lancer', 'vibrations', 'double', 'bruitages', 'musique']
    .filter(function (nom) { return nom !== 'double' || reglage('jeu-voix'); })   // n'agit qu'avec la voix du jeu
    .map(function (nom) { return { titre: 'reglage.' + nom, ligne: 'explique.' + nom, reglages: trouver(['reglage.' + nom]) }; })
    .filter(function (x) { return x.reglages.length; });
  ecrans.push({ titre: 'titre.volumes', ligne: 'explique.volumes',
    reglages: trouver(['reglage.volume-indices', 'reglage.volume-bruitages', 'reglage.volume-ambiance'].concat(reglage('jeu-voix') ? ['reglage.volume-voix'] : [])) });
  var x = ecrans[rang];
  var choix = x.reglages.map(function (r, i) {
    return { texte: [r.texte, r.lire()], agir: function () { r.suivant(); if (r.essai) { r.essai(); } autres(rang, i); } };
  });
  if (rang + 1 < ecrans.length) { choix.push({ texte: 'entree.option-suivante', agir: function () { autres(rang + 1); } }); }
  choix.push({ texte: 'entree.revenir', agir: resume });
  montrer({ titre: x.titre, lignes: [x.ligne], choix: choix }, focus === undefined ? {} : { focus: focus });
}
