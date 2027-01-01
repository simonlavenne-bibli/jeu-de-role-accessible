/**
 * bruits.js — Les sons propres au jeu : portes, découvertes, cris des nouvelles créatures.
 * Fabriqués par le programme, avec les briques de essais/sons.js. Un enregistrement peut
 * remplacer chacun d'eux plus tard, sans rien changer d'autre.
 */
import { CREATURES } from '../contenu/creatures/index.js';
import { attaquer, mourir, parer, triompher } from './sons-creatures.js';
import { ajouterVoix } from '../../essais/combats/interface/signes-sonores.js';

// Hauteur du cri enregistré pour les créatures qui n'ont pas encore le leur.
var VITESSE = { farfadet: 1.6, macralle: 0.9, 'blanc-moussi': 1.1 };

var RECETTES = {
  // --- Ce qu'on entend derrière une porte -------------------------------
  'porte-os': function (t, s) { for (var i = 0; i < 9; i += 1) { s.clic(t + i * s.entre(0.07, 0.15), s.entre(2000, 3800), 0.4); } },
  'porte-gouttes': function (t, s) {
    [0, 0.45, 1.05].forEach(function (d, i) {
      s.note(t + d, { type: 'sine', f1: 1500 - i * 150, f2: 600, duree: 0.12, volume: 0.35 });
      s.note(t + d + 0.18, { type: 'sine', f1: 1500 - i * 150, f2: 600, duree: 0.12, volume: 0.1 });
    });
  },
  'porte-souffle': function (t, s) {
    s.souffle(t, { type: 'bandpass', f1: 400, f2: 900, q: 1.5, duree: 0.7, volume: 0.4, attaque: 0.3 });
    s.souffle(t + 0.75, { type: 'bandpass', f1: 800, f2: 300, q: 1.5, duree: 0.8, volume: 0.35, attaque: 0.2 });
  },
  'porte-chant': function (t, s) {
    [294, 440, 587].forEach(function (f) { s.note(t, { type: 'triangle', f1: f, f2: f, duree: 1.5, volume: 0.12, attaque: 0.4, vibrato: [5, 3] }); });
  },
  'porte-fioles': function (t, s) {
    [2100, 2650, 2350, 3100].forEach(function (f, i) { s.note(t + i * 0.2, { type: 'sine', f1: f, f2: f, duree: 0.45, volume: 0.16, attaque: 0.002 }); });
  },
  'porte-cloche': function (t, s) {
    [110, 220, 277, 440].forEach(function (f, i) { s.note(t, { type: 'sine', f1: f, f2: f * 0.995, duree: 1.7 - i * 0.2, volume: 0.3 - i * 0.05, attaque: 0.004 }); });
  },
  'porte-chaines': function (t, s) {
    for (var i = 0; i < 12; i += 1) { s.clic(t + i * 0.08 + s.entre(0, 0.03), s.entre(3500, 5500), 0.35); }
    s.sourd(t + 1.15, 0.3);
  },
  'porte-pieces': function (t, s) {
    for (var i = 0; i < 7; i += 1) { s.note(t + i * (0.16 - i * 0.012), { type: 'triangle', f1: s.entre(3200, 4200), f2: 3000, duree: 0.12, volume: 0.16, attaque: 0.002 }); }
  },

  // --- Événements de l'aventure -----------------------------------------
  porte: function (t, s) {
    s.note(t, { type: 'sawtooth', f1: 190, f2: 330, duree: 0.6, volume: 0.08, attaque: 0.1, filtre: 1200, vibrato: [18, 25] });
    s.sourd(t + 0.65, 0.4);
  },
  // La torche vole, tombe sur la pierre, puis un souffle l'éteint d'un coup.
  'torche-eteinte': function (t, s) {
    s.souffle(t, { type: 'bandpass', f1: 400, f2: 1400, q: 0.8, duree: 0.55, volume: 0.35, attaque: 0.15 });
    [0.6, 0.76, 0.86].forEach(function (d, i) { s.clic(t + d, s.entre(700, 1200), 0.6 - i * 0.15); });
    for (var i = 0; i < 6; i += 1) { s.clic(t + 0.95 + i * 0.07, s.entre(1800, 3600), 0.25); }
    s.souffle(t + 1.4, { type: 'lowpass', f1: 2200, f2: 120, duree: 0.7, volume: 0.9, attaque: 0.04 });
    s.sourd(t + 1.45, 0.35);
  },
  // L'obscurité avale le héros : un souffle grave qui enfle, se jette sur lui, puis un coup sourd.
  obscurite: function (t, s) {
    s.note(t, { type: 'sawtooth', f1: 45, f2: 130, duree: 1.5, volume: 0.35, attaque: 0.9, filtre: 400 });
    s.souffle(t, { type: 'lowpass', f1: 150, f2: 2400, duree: 1.5, volume: 0.8, attaque: 1.2 });
    s.sourd(t + 1.5, 0.7);
  },
  // --- L'équipement : le bouclier s'use à l'oreille ----------------------
  'bouclier-2': function (t, s) { craquer(t, s, 3, 0.35); },
  'bouclier-1': function (t, s) { craquer(t, s, 8, 0.5); s.sourd(t + 0.05, 0.25); },
  'bouclier-0': function (t, s) {
    s.sourd(t, 0.5);
    craquer(t, s, 16, 0.6);
    s.souffle(t, { type: 'bandpass', f1: 1800, f2: 300, q: 0.8, duree: 0.5, volume: 0.4, attaque: 0.003 });
    [0.45, 0.62, 0.74, 0.95].forEach(function (d) { s.clic(t + d, s.entre(500, 1100), 0.5); });   // les morceaux retombent
  },
  amulette: function (t, s) {
    [1568, 2093, 2637, 3136].forEach(function (f, i) { s.note(t + i * 0.05, { type: 'sine', f1: f, f2: f, duree: 0.9 - i * 0.1, volume: 0.14, attaque: 0.003 }); });
    for (var i = 0; i < 8; i += 1) { s.clic(t + 0.3 + i * 0.05, s.entre(4000, 6000), 0.25); }
  },
  // --- L'arrestation : un chant de messe, puis des pas qui courent et une porte qu'on verrouille ---
  messe: function (t, s) {
    [[220, 330], [247, 370], [220, 330]].forEach(function (accord, i) {
      accord.forEach(function (f) { s.note(t + i * 0.7, { type: 'triangle', f1: f, f2: f, duree: 0.9, volume: 0.13, attaque: 0.2, vibrato: [5, 3] }); });
    });
  },
  arrestation: function (t, s) {
    for (var i = 0; i < 9; i += 1) { s.sourd(t + i * 0.16, 0.18 + i * 0.03); s.clic(t + i * 0.16, 700, 0.2); }
    s.sourd(t + 1.7, 0.6);
    [1.95, 2.1].forEach(function (d) { s.clic(t + d, 1600, 0.6); });
  },
  // Trois coups de glas pour le marché accepté.
  defaite: function (t, s) {
    [0, 0.9, 1.8].forEach(function (d) { [98, 196, 233].forEach(function (f, i) { s.note(t + d, { type: 'sine', f1: f, f2: f * 0.99, duree: 1.5, volume: 0.3 - i * 0.08, attaque: 0.004 }); }); });
  },
  // --- Les compagnons : trois coups, une pause, deux coups, puis les pierres ---
  signal: function (t, s) { [0, 0.4, 0.8, 1.75, 2.15].forEach(function (d) { s.sourd(t + d, 0.5); s.clic(t + d, 900, 0.5); }); },
  liberation: function (t, s) {
    s.souffle(t, { type: 'lowpass', f1: 500, f2: 150, duree: 1.4, volume: 0.35, attaque: 0.15 });
    for (var i = 0; i < 14; i += 1) { s.clic(t + i * 0.09 + s.entre(0, 0.05), s.entre(400, 1300), 0.45); }
    [0.2, 0.65, 1.15].forEach(function (d) { s.sourd(t + d, 0.4); });
    [523, 659, 784].forEach(function (f, i) { s.note(t + 1.5 + i * 0.12, { type: 'triangle', f1: f, f2: f, duree: 0.6, volume: 0.14 }); });
  },
  // --- Les faiblesses du démon ------------------------------------------
  'faiblesse-flamme': function (t, s) {   // la torche fend l'air, puis crépite
    s.souffle(t, { type: 'bandpass', f1: 300, f2: 2200, q: 0.8, duree: 0.7, volume: 0.5, attaque: 0.12 });
    for (var i = 0; i < 12; i += 1) { s.clic(t + 0.35 + i * s.entre(0.05, 0.08), s.entre(1500, 3800), 0.35); }
  },
  'faiblesse-nom': function (t, s) {      // un accord grave, puis un silence net
    [73, 110, 147].forEach(function (f) { s.note(t, { type: 'sawtooth', f1: f, f2: f, duree: 1.1, volume: 0.16, attaque: 0.25, filtre: 700, vibrato: [4, 3] }); });
    s.sourd(t + 1.15, 0.6);
  },
  'faiblesse-cloche': function (t, s) {   // le coup sur la colonne, puis trois cloches
    s.sourd(t, 0.5);
    [0.35, 0.95, 1.55].forEach(function (d, n) {
      [131, 262, 330, 523].forEach(function (f, i) { s.note(t + d, { type: 'sine', f1: f * (n === 1 ? 1.19 : 1), f2: f * (n === 1 ? 1.185 : 0.995), duree: 1.5 - i * 0.2, volume: 0.26 - i * 0.05, attaque: 0.004 }); });
    });
  },
  brulure: function (t, s) {              // la peau qui grésille
    s.souffle(t, { type: 'highpass', f1: 3500, f2: 1800, duree: 1.1, volume: 0.3, attaque: 0.02 });
    for (var i = 0; i < 10; i += 1) { s.clic(t + i * 0.09, s.entre(2500, 5000), 0.3); }
  },
  choc: function (t, s) { s.sourd(t, 0.45); },
  // Deux dés roulent sur la pierre, puis une flamme s'élève.
  'des-de-feu': function (t, s) {
    [0, 0.09, 0.2, 0.27, 0.38, 0.5].forEach(function (d) { s.clic(t + d, s.entre(1800, 2800), 1); });
    s.souffle(t + 0.5, { type: 'bandpass', f1: 300, f2: 1500, q: 0.8, duree: 1.1, volume: 0.9, attaque: 0.35 });
    [392, 523, 659].forEach(function (f, i) { s.note(t + 0.8 + i * 0.14, { type: 'triangle', f1: f, f2: f, duree: 0.7, volume: 0.2 }); });
  },
  decouverte: function (t, s) { [523, 784, 1047].forEach(function (f, i) { s.note(t + i * 0.11, { type: 'triangle', f1: f, f2: f, duree: 0.4, volume: 0.14 }); }); },
  bienfait: function (t, s) { [659, 880].forEach(function (f, i) { s.note(t + i * 0.1, { type: 'sine', f1: f, f2: f, duree: 0.45, volume: 0.16 }); }); },
  antichambre: function (t, s) {
    s.note(t, { type: 'sawtooth', f1: 55, f2: 50, duree: 1.6, volume: 0.3, attaque: 0.4, filtre: 300 });
    s.souffle(t, { type: 'lowpass', f1: 200, f2: 700, duree: 1.6, volume: 0.25, attaque: 0.6 });
  },

  // --- Le farfadet : petit, aigu, rieur ---------------------------------
  'apparition-farfadet': function (t, s) { rire(t, s, 620, 7, 'triangle', 0.28); },
  'rage-farfadet': function (t, s) { rire(t, s, 700, 4, 'triangle', 0.28); },
  'mort-farfadet': function (t, s) { s.lame(t); s.note(t + 0.1, { type: 'triangle', f1: 900, f2: 1800, duree: 0.5, volume: 0.3, vibrato: [14, 60] }); s.clic(t + 0.75, 1200, 0.4); },
  // --- La macralle : une vieille voix qui grince ------------------------
  'apparition-macralle': function (t, s) {
    s.souffle(t, { type: 'highpass', f1: 1500, f2: 3500, duree: 0.7, volume: 0.12, attaque: 0.3 });
    rire(t + 0.5, s, 360, 6, 'sawtooth', 0.2);
  },
  'rage-macralle': function (t, s) {
    s.note(t, { type: 'sawtooth', f1: 330, f2: 560, duree: 0.45, volume: 0.22, attaque: 0.05, filtre: 1900, vibrato: [22, 40] });
    s.souffle(t, { type: 'highpass', f1: 2500, f2: 4500, duree: 0.45, volume: 0.1 });
  },
  'mort-macralle': function (t, s) {
    s.lame(t);
    s.note(t + 0.1, { type: 'sawtooth', f1: 520, f2: 90, duree: 1.4, volume: 0.24, filtre: 1500, vibrato: [15, 30] });
    s.souffle(t + 0.6, { type: 'lowpass', f1: 900, f2: 100, duree: 1.1, volume: 0.3, attaque: 0.2 });
  },
  // --- Le Blanc Moussi : un rire sous un masque, une vessie molle -------
  'apparition-blanc-moussi': function (t, s) { rire(t, s, 240, 5, 'square', 0.16); s.sourd(t + 1.0, 0.3); s.sourd(t + 1.25, 0.3); },
  'rage-blanc-moussi': function (t, s) { s.souffle(t, { type: 'bandpass', f1: 300, f2: 1400, q: 2, duree: 0.35, volume: 0.3, attaque: 0.1 }); rire(t + 0.15, s, 260, 3, 'square', 0.16); },
  'mort-blanc-moussi': function (t, s) { s.lame(t); s.souffle(t + 0.15, { type: 'bandpass', f1: 1600, f2: 200, q: 1, duree: 1.4, volume: 0.4, attaque: 0.02 }); s.clic(t + 1.5, 700, 0.5); }
};

function craquer(t, s, eclats, volume) {
  for (var i = 0; i < eclats; i += 1) { s.clic(t + i * s.entre(0.02, 0.045), s.entre(700, 1900), volume); }
}

function rire(t, s, base, eclats, onde, volume) {
  for (var i = 0; i < eclats; i += 1) {
    var f = base * (1.15 - i * 0.05);
    s.note(t + i * 0.13, { type: onde, f1: f * 1.15, f2: f * 0.85, duree: 0.1, volume: volume, attaque: 0.008, filtre: 2400 });
  }
}

export function installerBruits() {
  if (!window.Sons) { return; }
  Object.keys(RECETTES).forEach(function (cle) { Sons.definir(cle, RECETTES[cle]); });
  Object.keys(VITESSE).forEach(function (id) {
    Sons.definir('douleur-' + id, function (t, s) {
      s.lame(t);
      if (!s.enregistrement('cri-monstre', t + 0.08, { vitesse: VITESSE[id] })) { s.note(t + 0.1, { type: 'sawtooth', f1: 500 * VITESSE[id], f2: 250, duree: 0.3, volume: 0.2, filtre: 1800 }); }
    });
  });
  Object.keys(CREATURES).forEach(function (id) { ajouterVoix(id, CREATURES[id].signe); });
}

// Un son nommé par le moteur : « porte-os », ou « creature-macralle » (elle gronde derrière la porte).
export function jouerBruit(nom, cote) {
  if (!window.Sons) { return; }
  if (nom.indexOf('creature-') === 0) { Sons.jouer('rage', CREATURES[nom.slice(9)].cri, { cote: cote, fureur: 0.3 }); return; }
  Sons.jouer(nom, null, { cote: cote });
}

// Les deux bruits d'un coup porté. LAME est le même que dans essais/sons.js.
function LAME(t, s) {
  s.souffle(t, { type: 'highpass', f1: 1200, f2: 5000, duree: 0.1, volume: 0.18, attaque: 0.02 });
  s.souffle(t + 0.08, { type: 'lowpass', f1: 1200, f2: 300, duree: 0.08, volume: 0.3 });
}
function POING(t, s) { s.sourd(t + 0.05, 0.5); }

/**
 * Ce qu'un événement du moteur fait entendre. Rend le temps (en ms) à laisser avant la voix.
 * retard : secondes avant le choc, quand le combat est animé.
 */
export function jouerEvenement(e, retard) {
  var cri = e.creature ? CREATURES[e.creature].cri : null, d = retard || 0;
  var plus = d * 1000;
  // À mains nues, un coup sourd remplace le bruit de la lame.
  if (e.creature) { Sons.definir('lame', e.mains && e.nom !== 'aide' ? POING : LAME); }
  switch (e.nom) {
    case 'arrivee': Sons.jouer('apparition', cri); return 1500;
    case 'touche': Sons.jouer('douleur', cri, { delai: d }); return 900 + plus;
    case 'aide': Sons.jouer('douleur', cri, { delai: 1.4 }); return 2400;   // après l'arrivée du démon
    case 'signal': Sons.jouer('signal'); return 2700;
    case 'liberation': Sons.jouer('liberation'); return 2100;
    case 'faiblesse-flamme': case 'faiblesse-nom': Sons.jouer(e.nom); Sons.jouer('rage', cri, { fureur: 0.8, delai: 1.2 }); return 2200;
    case 'faiblesse-cloche': Sons.jouer(e.nom); return 2600;
    case 'brulure': Sons.jouer('brulure'); Sons.jouer('rage', CREATURES.demon.cri, { fureur: 0.8, delai: 0.7 }); return 1900;
    case 'des-de-feu': Sons.jouer('des-de-feu'); return 1900;
    case 'torche-eteinte': Sons.jouer(e.nom); return 2300;
    case 'obscurite': Sons.jouer(e.nom); return 2200;
    case 'messe': Sons.jouer('messe'); return 2200;
    case 'arrestation': Sons.jouer('arrestation'); return 2400;
    case 'defaite': Sons.jouer('defaite'); return 2600;
    case 'recu': Sons.jouer('touche-heros', null, { delai: d }); return 800 + plus;
    case 'brise': case 'parade': if (!parer(d)) { Sons.jouer('parade', null, { delai: d }); } return 500 + plus;
    case 'bouclier-2': case 'bouclier-1': case 'bouclier-0': case 'amulette': Sons.jouer(e.nom, null, { delai: d + 0.12 }); return 1300 + plus;
    case 'evite': case 'rate': case 'manque': Sons.jouer('rate', null, { delai: d }); return 400 + plus;
    case 'attaque': if (attaquer(e.creature)) { return 1000; } Sons.jouer('rage', cri, { fureur: 0.6 }); return 700;
    case 'mort':
      var duree = mourir(e.creature, d);
      if (!duree) { Sons.jouer('mort', cri, { delai: d }); duree = 1.5; }
      Sons.jouer('victoire', null, { delai: d + duree });
      return 800 + duree * 1000 + plus;
    case 'mort-heros':
      Sons.jouer('touche-heros', null, { delai: d });
      var triomphe = triompher(e.creature, d + 0.5);
      if (triomphe) { return 600 + triomphe * 1000 + plus; }   // la voix attend la fin du rire
      Sons.jouer('victoire-monstre', null, { delai: d + 0.5 });
      return 1900 + plus;
    case 'fin': return 300;
    case 'fuite': case 'porte': case 'antichambre': Sons.jouer(e.nom); return 1000;
    default: Sons.jouer(e.nom); return 500;
  }
}
