/**
 * outils.js — Ce que l'aventure et le combat utilisent pour construire un écran,
 * et la règle commune à tous les dés du héros : le rattrapage.
 */
import { tirer, de, auHasard } from './hasard.js';

export var VIE_MAX = 3;
export var KARMA_MAX = 3;
export var CHANCE_MAX = 5;
export var SEUIL_CHANCE = 4;
export var SOLIDITE = 3;   // coups que le bouclier arrête avant de se briser

export function creerOutils(p) {
  var e = { titre: '', lignes: [], choix: [], evenements: [], des: [], signe: null };
  p.ecran = e;
  var c = {
    p: p,
    h: p.heros,
    titre: function (id) { e.titre = id; },
    // Une ligne : l'identifiant d'une phrase, ou un son à faire entendre { son, cote } ou { signe, creature }.
    dire: function () { e.lignes.push.apply(e.lignes, arguments); },
    // mains : le héros n'a pas d'épée, ses coups font un autre bruit.
    evenement: function (nom, creature) { e.evenements.push({ nom: nom, creature: creature || null, mains: !c.h.epee }); },
    signe: function (intention) { e.signe = intention; },
    // liste : [[identifiant du choix, identifiant de la phrase], …]
    proposer: function (liste) { e.choix = liste.map(function (x) { return { id: x[0], texte: x[1] }; }); },
    continuer: function (etape) { p.etape = etape; c.proposer([['continuer', 'choix.continuer']]); },
    de: function () { var v = de(p); e.des.push(v); return v; },
    tirer: function () { return tirer(p); },
    auHasard: function (liste) { return auHasard(p, liste); },

    vie: function (delta) { c.h.vie = Math.max(0, Math.min(VIE_MAX, c.h.vie + delta)); },
    karma: function (delta) {
      c.h.karma = Math.max(0, Math.min(KARMA_MAX, c.h.karma + delta));
      if (delta > 0) { p.stats.karmaGagne += delta; } else { p.stats.karmaDepense -= delta; }
    },

    /**
     * Un dé du héros est trop bas : propose le karma et, si le cas est grave, un dé de chance.
     * essai = { genre, de, seuil, grave, mortel }. Rend faux s'il n'y a rien à proposer.
     * Quand c'est réglé, partie.js rappelle l'aventure ou le combat avec le résultat.
     */
    rattraper: function (essai) {
      var manque = essai.seuil - essai.de;
      var parKarma = c.h.karma >= manque;
      var parChance = essai.grave && c.h.chance > 0;
      if (!parKarma && !parChance) { return false; }
      c.dire('manque.' + manque);
      if (essai.mortel) { c.dire('rattrapage.mortel'); }
      if (parKarma) { c.dire('rattrapage.karma'); }
      if (parChance) { c.dire('rattrapage.chance'); }
      p.essai = essai;
      p.etape = 'rattrapage';
      var choix = [];
      if (parKarma) { choix.push(['karma', 'choix.karma.' + manque]); }
      if (parChance) { choix.push(['chance', 'choix.chance']); }
      choix.push(['accepter', 'choix.accepter']);
      c.proposer(choix);
      return true;
    }
  };
  return c;
}
