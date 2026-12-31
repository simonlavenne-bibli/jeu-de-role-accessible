/**
 * memoire.js — Ce qui est gardé sur l'appareil : la partie en cours, le carnet, les réglages.
 * Si le stockage est refusé (navigation privée), le jeu marche quand même.
 */
import { INFORMATIONS } from '../contenu/informations.js';
import { LIEUX } from '../contenu/lieux/index.js';
import { TEXTES } from '../contenu/textes.js';
import { VERSION } from '../moteur/partie.js';

export var FINS = ['sans-preuve', 'verite', 'compagnon', 'delivree', 'marche'];

export function lire(cle, defaut) {
  try { var v = localStorage.getItem(cle); return v === null ? defaut : v; } catch (e) { return defaut; }
}
export function ecrire(cle, valeur) {
  try { if (valeur === null) { localStorage.removeItem(cle); } else { localStorage.setItem(cle, valeur); } } catch (e) { /* stockage refusé */ }
}
function lireObjet(cle) { try { return JSON.parse(lire(cle, 'null')); } catch (e) { return null; } }

// --- La partie : { partie, secondes } ------------------------------------
// Une sauvegarde d'une ancienne version, ou dont une phrase n'existe plus, est ignorée.
export function lirePartie() {
  var s = lireObjet('jeu-partie');
  if (!s || !s.partie || s.partie.version !== VERSION) { return null; }
  var e = s.partie.ecran;
  var connues = e.lignes.every(function (l) { return typeof l !== 'string' || l in TEXTES; }) && e.choix.every(function (c) { return c.texte in TEXTES; });
  return connues ? s : null;
}
export function garderPartie(partie, secondes) { ecrire('jeu-partie', JSON.stringify({ partie: partie, secondes: secondes })); }
export function effacerPartie() { ecrire('jeu-partie', null); }

// --- Le carnet, gardé d'une partie à l'autre ------------------------------
export function lireCarnet() {
  var c = lireObjet('jeu-carnet') || {};
  function connus(liste, tous) { return (liste || []).filter(function (x) { return tous.indexOf(x) >= 0; }); }
  return {
    infos: connus(c.infos, Object.keys(INFORMATIONS)),
    lieux: connus(c.lieux, Object.keys(LIEUX)),
    fins: connus(c.fins, FINS),
    parties: c.parties || 0
  };
}
// Ajoute au carnet ce que cette partie a révélé.
export function completerCarnet(partie) {
  var c = lireCarnet();
  function ajouter(liste, nouveaux) { nouveaux.forEach(function (x) { if (liste.indexOf(x) < 0) { liste.push(x); } }); }
  ajouter(c.infos, partie.infos);
  ajouter(c.lieux, partie.lieux);
  if (FINS.indexOf(partie.fin) >= 0) {   // la mort n'est pas une fin de l'histoire
    ajouter(c.fins, [partie.fin]);
  }
  ecrire('jeu-carnet', JSON.stringify(c));
  return c;
}
export function compterPartie() {
  var c = lireCarnet();
  c.parties += 1;
  ecrire('jeu-carnet', JSON.stringify(c));
}
