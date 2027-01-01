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
 * et le bouclier répond. Il se brise après quelques coups arrêtés ; sans lui, il faut un 6 pour éviter le coup.
 * Contre le démon, chaque faiblesse découverte sert une fois, pendant l'écoute, sans prendre le tour du héros.
 * Sans épée, toucher demande 1 de plus au dé, et un 6 ne compte pas double. Mauvaise réponse : elle surprend le héros, son attaque part à coup sûr.
 */
import { CREATURES, BOSS } from '../contenu/creatures/index.js';
import { KARMA_MAX } from './outils.js';

var REPONSES = { bondir: 'esquiver', proteger: 'attaquer', tourner: 'parer' };
export var INTENTIONS = Object.keys(REPONSES);
var SEUIL_BOUCLIER = 4, SEUIL_SANS_BOUCLIER = 6;
var MALUS_MAINS = 1;       // à mains nues : ce qu'il faut de plus au dé pour toucher
var VIE_AFFAIBLIE = 1;     // et ce que la créature a de points de vie en moins (pas le démon)
var VIE_PAR_AMI = 1, VIE_ARRESTATION = 2;   // ce que chaque aide enlève au démon, qui a 6 points de vie
var VIE_REFUS = 1;         // et le refus dit à voix haute, quand on connaît cette faiblesse
var BONUS_CLOCHE = 1;      // les cloches : ce qu'il faut de moins au dé pour le toucher, jusqu'à la fin

// Les faiblesses à exploiter pendant le combat. La quatrième, le refus, sert au moment du marché (partie.js).
//   flamme  il rate son attaque de cet assaut     nom  le coup de cet assaut touche à coup sûr     cloche  voir BONUS_CLOCHE
var COUPS = ['faiblesse-flamme', 'faiblesse-nom', 'faiblesse-cloche'];
// Celles que le héros connaît et n'a pas encore utilisées.
export function coupsPossibles(p) {
  return COUPS.filter(function (x) { return p.infos.indexOf(x) >= 0 && !(p.combat && utilisees(p.combat).indexOf(x) >= 0); });
}
// Une partie enregistrée avant les faiblesses n'a pas cette liste.
function utilisees(k) { return k.utilisees || []; }

function chiffres(c) { return CREATURES[c.p.combat.creature].chiffres; }
function seuilPourToucher(c) { return Math.min(6, chiffres(c).seuil + (c.h.epee ? 0 : MALUS_MAINS) - (utilisees(c.p.combat).indexOf('faiblesse-cloche') >= 0 ? BONUS_CLOCHE : 0)); }
function seuilPourParer(c) { return c.h.bouclier ? SEUIL_BOUCLIER : SEUIL_SANS_BOUCLIER; }
function phrase(c, cle) { return 'creature.' + c.p.combat.creature + '.' + cle; }
function variante(c, cle) {
  var n = CREATURES[c.p.combat.creature].textes[cle].length;
  return phrase(c, cle + '.' + (1 + Math.floor(c.tirer() * n)));
}

// aides (démon seulement) : { amis: compagnons libérés, arrestation: le frère hospitalier est arrêté,
// refus: le héros connaît le pouvoir du refus }.
export function commencer(c, creature, aides) {
  var affaiblie = !c.h.epee && creature !== BOSS;
  var a = aides || { amis: 0, arrestation: false, refus: false };
  var vie = CREATURES[creature].chiffres.vie - (affaiblie ? VIE_AFFAIBLIE : 0) - a.amis * VIE_PAR_AMI - (a.arrestation ? VIE_ARRESTATION : 0) - (a.refus ? VIE_REFUS : 0);
  c.p.combat = { creature: creature, vie: Math.max(1, vie), tour: 0, intention: null, surprise: false, utilisees: [], aveugle: false, obeit: false, phase: 'arrivee', issue: null };
  arrivee(c, a);
}

function arrivee(c, a) {
  c.titre(phrase(c, 'nom'));
  c.evenement('arrivee', c.p.combat.creature);
  c.dire(phrase(c, 'arrivee'));
  if (a.arrestation) { c.dire('aide.arrestation'); }
  if (a.amis) { c.evenement('aide', c.p.combat.creature); c.dire('aide.' + a.amis); }
  if (!c.h.epee) { c.dire(c.p.combat.creature === BOSS ? 'combat.mains' : 'combat.mains.affaiblie'); }
  c.dire('seuil.' + seuilPourToucher(c), 'seuil-fuite.' + chiffres(c).fuite);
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
  k.surprise = false;
  k.aveugle = false;
  k.obeit = false;
  k.intention = c.auHasard(INTENTIONS);
  ecouter(c);
}

// Le son de l'assaut, et la réponse à choisir. On y revient, avec le même son, après une faiblesse.
function ecouter(c) {
  var k = c.p.combat;
  k.phase = 'ecoute';
  c.titre(phrase(c, 'nom'));
  c.dire('combat.ecoute');
  c.signe(k.intention);
  var choix = [['attaquer', 'choix.attaquer'], ['esquiver', 'choix.esquiver'], ['parer', 'choix.parer']];
  if (chiffres(c).fuite) { choix.push(['fuir', 'choix.fuir']); }
  if (k.creature === BOSS && coupsPossibles(c.p).length) { choix.push(['faiblesse', 'choix.faiblesse']); }
  c.proposer(choix);
}

function choisirFaiblesse(c) {
  var coups = coupsPossibles(c.p);
  c.p.combat.phase = 'faiblesse';
  c.titre('titre.faiblesse');
  c.dire('faiblesse.question');
  c.proposer(coups.map(function (x) { return [x, 'choix.' + x]; }).concat([['reprendre', 'choix.retour']]));
}

function exploiter(c, faiblesse) {
  var k = c.p.combat;
  k.utilisees = utilisees(k).concat(faiblesse);
  if (faiblesse === 'faiblesse-flamme') { k.aveugle = true; }
  if (faiblesse === 'faiblesse-nom') { k.obeit = true; }
  c.titre(phrase(c, 'nom'));
  c.evenement(faiblesse, k.creature);
  c.dire(faiblesse + '.coup', faiblesse + '.suite');
  if (faiblesse === 'faiblesse-cloche') { c.dire('seuil.' + seuilPourToucher(c)); }
  c.proposer([['reprendre', 'choix.continuer']]);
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
  var d = c.de(), seuil = seuilPourToucher(c);
  c.dire('de.heros.' + d);
  if (d >= seuil) { toucher(c, d === 6 && c.h.epee ? 2 : 1); return; }
  if (k.obeit) { c.dire('faiblesse-nom.obeit'); toucher(c, 1); return; }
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
  c.dire(c.h.epee ? variante(c, 'touche') : 'mains.touche.' + (1 + Math.floor(c.tirer() * 2)), 'creature.reste.' + k.vie);
  auTourDeLaCreature(c);
}

function manquer(c) {
  c.evenement('rate', c.p.combat.creature);
  c.dire(c.h.epee ? phrase(c, 'rate') : 'mains.rate');
  auTourDeLaCreature(c);
}

function auTourDeLaCreature(c) {
  c.p.etape = 'combat';
  c.p.combat.phase = 'creature';
  c.proposer([['creature', 'choix.monstre']]);
}

function attaquer(c) {
  c.titre(phrase(c, 'nom'));
  if (c.p.combat.aveugle) {
    c.evenement('manque', c.p.combat.creature);
    c.dire('faiblesse-flamme.aveugle', phrase(c, 'manque'));
    finAssaut(c);
    return;
  }
  if (c.p.combat.surprise) {
    c.dire('combat.surprise');
  } else if (chiffres(c).attaque > 1) {   // à 1, elle ne rate jamais : aucun dé à lancer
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
  c.dire(phrase(c, 'attaque'), c.h.bouclier ? 'combat.leve-bouclier' : 'combat.sans-bouclier');
  c.p.combat.phase = 'bouclier';
  c.proposer([['bouclier', c.h.bouclier ? 'choix.bouclier' : 'choix.eviter']]);
}

function lever(c) {
  // L'amulette arrête d'elle-même un coup mortel : inutile de proposer la chance.
  var d = c.de(), seuil = seuilPourParer(c), mortel = c.h.vie <= chiffres(c).degats && !c.h.amulette;
  c.titre(phrase(c, 'nom'));
  c.dire((c.h.bouclier ? 'de.bouclier.' : 'de.heros.') + d);
  if (d >= seuil) { parer(c); return; }
  if (!c.rattraper({ genre: 'bouclier', de: d, seuil: seuil, grave: mortel, mortel: mortel })) { subir(c); }
}

function parer(c) {
  if (!c.h.bouclier) {
    c.evenement('evite', c.p.combat.creature);
    c.dire('combat.evite');
    finAssaut(c);
    return;
  }
  // Chaque coup arrêté use le bouclier, et cela s'entend.
  c.h.bouclier -= 1;
  c.evenement(c.h.bouclier ? 'parade' : 'brise', c.p.combat.creature);
  c.evenement('bouclier-' + c.h.bouclier);
  c.dire(phrase(c, 'parade'), 'bouclier.use.' + c.h.bouclier);
  finAssaut(c);
}

function subir(c) {
  var degats = Math.min(chiffres(c).degats, 2);
  if (c.h.amulette && c.h.vie <= degats) {
    c.h.amulette = false;
    c.evenement('evite', c.p.combat.creature);
    c.evenement('amulette');
    c.dire('combat.amulette');
    finAssaut(c);
    return;
  }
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
    case 'faiblesse': choisirFaiblesse(c); break;
    case 'faiblesse-flamme': case 'faiblesse-nom': case 'faiblesse-cloche': exploiter(c, choix); break;
    case 'reprendre': ecouter(c); break;
    case 'creature': attaquer(c); break;
    case 'bouclier': lever(c); break;
  }
}
