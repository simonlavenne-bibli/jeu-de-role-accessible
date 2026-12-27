/**
 * combat.js — Le combat « karma et son ».
 *
 * L'aventure n'en connaît que deux fonctions :
 *   commencer(c, creature)   le combat s'installe
 *   agir(c, choix)           le joueur a choisi
 * Il reçoit le héros tel qu'il est (c.h) et le rend avec ses blessures et son karma.
 * À la fin, il place p.combat.issue : 'victoire', 'fuite' ou 'mort'.
 * Pour changer de système de combat, il suffit de remplacer ce fichier.
 *
 * Un assaut : la créature annonce son intention par un son, le héros répond
 * (bonne réponse : 1 karma), lance un dé pour toucher, puis la créature attaque
 * et le bouclier répond. Mauvaise réponse : elle surprend le héros, son attaque part à coup sûr.
 */
import { CREATURES } from '../contenu/creatures/index.js';
import { KARMA_MAX } from './outils.js';

var REPONSES = { bondir: 'esquiver', proteger: 'attaquer', tourner: 'parer' };
export var INTENTIONS = Object.keys(REPONSES);
var SEUIL_BOUCLIER = 4;

function chiffres(c) { return CREATURES[c.p.combat.creature].chiffres; }
function phrase(c, cle) { return 'creature.' + c.p.combat.creature + '.' + cle; }
function variante(c, cle) {
  var n = CREATURES[c.p.combat.creature].textes[cle].length;
  return phrase(c, cle + '.' + (1 + Math.floor(c.tirer() * n)));
}

export function commencer(c, creature) {
  c.p.combat = { creature: creature, vie: CREATURES[creature].chiffres.vie, tour: 0, intention: null, surprise: false, phase: 'arrivee', issue: null };
  arrivee(c, true);
}

function arrivee(c, premiere) {
  var r = chiffres(c);
  c.titre(phrase(c, 'nom'));
  if (premiere) {
    c.evenement('arrivee', c.p.combat.creature);
    c.dire(phrase(c, 'arrivee'));
  }
  c.dire('seuil.' + r.seuil, 'seuil-fuite.' + r.fuite);
  c.p.combat.phase = 'arrivee';
  c.proposer([['combattre', 'choix.combattre'], ['sons', 'choix.sons']]);
}

function apprendre(c) {
  c.titre('titre.apprendre');
  INTENTIONS.forEach(function (i) { c.dire({ signe: i, creature: c.p.combat.creature }, 'apprendre.' + i); });
  c.proposer([['combattre', 'choix.combattre'], ['sons', 'choix.sons']]);
}

function assaut(c) {
  var k = c.p.combat;
  k.tour += 1;
  c.p.stats.tours += 1;
  k.phase = 'ecoute';
  k.surprise = false;
  k.intention = c.auHasard(INTENTIONS);
  c.titre(phrase(c, 'nom'));
  c.dire('combat.ecoute');
  c.signe(k.intention);
  var choix = [['attaquer', 'choix.attaquer'], ['esquiver', 'choix.esquiver'], ['parer', 'choix.parer']];
  if (chiffres(c).fuite) { choix.push(['fuir', 'choix.fuir']); }
  c.proposer(choix);
}

function repondre(c, reponse) {
  var k = c.p.combat, juste = REPONSES[k.intention] === reponse;
  c.titre(phrase(c, 'nom'));
  c.p.stats.lectures += 1;
  if (juste) {
    c.p.stats.justes += 1;
    c.dire(c.h.karma >= KARMA_MAX ? 'combat.plein.' + k.intention : 'combat.' + k.intention + '.juste');
    if (c.h.karma < KARMA_MAX) { c.karma(1); }
  } else {
    k.surprise = true;
    c.dire('combat.' + k.intention + '.faux');
  }
  var d = c.de(), seuil = chiffres(c).seuil;
  c.dire('de.heros.' + d);
  if (d >= seuil) { toucher(c, d === 6 ? 2 : 1); return; }
  if (!c.rattraper({ genre: 'attaque', de: d, seuil: seuil })) { manquer(c); }
}

function toucher(c, degats) {
  var k = c.p.combat;
  if (degats > 1) { c.dire('combat.critique'); }
  k.vie = Math.max(0, k.vie - degats);
  if (!k.vie) {
    c.evenement('mort', k.creature);
    c.dire(phrase(c, 'mort'));
    k.issue = 'victoire';
    return;
  }
  c.evenement('touche', k.creature);
  c.dire(variante(c, 'touche'), 'creature.reste.' + k.vie);
  auTourDeLaCreature(c);
}

function manquer(c) {
  c.evenement('rate', c.p.combat.creature);
  c.dire(phrase(c, 'rate'));
  auTourDeLaCreature(c);
}

function auTourDeLaCreature(c) {
  c.p.etape = 'combat';
  c.p.combat.phase = 'creature';
  c.proposer([['creature', 'choix.monstre']]);
}

function attaquer(c) {
  c.titre(phrase(c, 'nom'));
  if (c.p.combat.surprise) {
    c.dire('combat.surprise');
  } else {
    var d = c.de();
    c.dire('de.creature.' + d);
    if (d < chiffres(c).attaque) {
      c.evenement('manque', c.p.combat.creature);
      c.dire(phrase(c, 'manque'));
      finAssaut(c);
      return;
    }
  }
  c.evenement('attaque', c.p.combat.creature);
  c.dire(phrase(c, 'attaque'), 'combat.leve-bouclier');
  c.p.combat.phase = 'bouclier';
  c.proposer([['bouclier', 'choix.bouclier']]);
}

function lever(c) {
  var d = c.de(), mortel = c.h.vie <= chiffres(c).degats;
  c.titre(phrase(c, 'nom'));
  c.dire('de.bouclier.' + d);
  if (d >= SEUIL_BOUCLIER) { parer(c); return; }
  if (!c.rattraper({ genre: 'bouclier', de: d, seuil: SEUIL_BOUCLIER, grave: mortel, mortel: mortel })) { subir(c); }
}

function parer(c) {
  c.evenement('parade', c.p.combat.creature);
  c.dire(phrase(c, 'parade'));
  finAssaut(c);
}

function subir(c) {
  var degats = Math.min(chiffres(c).degats, 2);
  c.vie(-degats);
  if (!c.h.vie) {
    c.evenement('mort-heros', c.p.combat.creature);
    c.dire(variante(c, 'recu'), phrase(c, 'victoire'));
    c.p.combat.issue = 'mort';
    return;
  }
  c.evenement('recu', c.p.combat.creature);
  c.dire(variante(c, 'recu'), 'perte.' + degats, 'heros.vie.' + c.h.vie);
  finAssaut(c);
}

function finAssaut(c) {
  c.p.combat.phase = 'fin-assaut';
  c.continuer('combat');
}

function fuir(c) {
  var d = c.de(), seuil = chiffres(c).fuite;
  c.titre(phrase(c, 'nom'));
  c.dire('de.heros.' + d);
  if (d >= seuil) { echapper(c); return; }
  if (!c.rattraper({ genre: 'fuite', de: d, seuil: seuil, grave: true })) { rester(c); }
}

function echapper(c) {
  c.evenement('fuite');
  c.dire('combat.fuite-reussie');
  c.p.combat.issue = 'fuite';
}

function rester(c) {
  c.dire('combat.fuite-ratee');
  auTourDeLaCreature(c);
}

// Le résultat d'un dé après rattrapage (voir outils.js).
export function resoudre(c, genre, reussi) {
  c.titre(phrase(c, 'nom'));
  c.p.etape = 'combat';
  if (genre === 'attaque') { if (reussi) { toucher(c, 1); } else { manquer(c); } }
  if (genre === 'bouclier') { if (reussi) { parer(c); } else { subir(c); } }
  if (genre === 'fuite') { if (reussi) { echapper(c); } else { rester(c); } }
}

export function agir(c, choix) {
  c.p.etape = 'combat';
  switch (choix) {
    case 'sons': apprendre(c); break;
    case 'combattre': case 'continuer': assaut(c); break;
    case 'attaquer': case 'esquiver': case 'parer': repondre(c, choix); break;
    case 'fuir': fuir(c); break;
    case 'creature': attaquer(c); break;
    case 'bouclier': lever(c); break;
  }
}
