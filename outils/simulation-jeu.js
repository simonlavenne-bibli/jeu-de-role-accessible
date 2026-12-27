/**
 * simulation-jeu.js — Joue beaucoup de parties entières et résume : victoires, fins, informations, longueur.
 *
 *   npm run simulation-jeu          (3 000 parties par joueur)
 *
 * Objectif de Simon : 5 ou 6 parties gagnées sur 10 pour un joueur qui écoute bien.
 * Les réglages sont dans jeu/moteur/outils.js (karma), jeu/moteur/partie.js (héros au départ),
 * jeu/contenu/creatures/ (chiffres) et jeu/contenu/lieux/ (épreuves).
 */
import { jouerPartie } from '../tests/robot-jeu.js';

var N = parseInt(process.argv[2], 10) || 3000;
[['écoute au hasard', 0], ['écoute juste 3 fois sur 4', 0.75], ['écoute parfaite', 1]].forEach(function (j) {
  var fins = {}, gagnees = 0, infos = 0, ecrans = 0, tours = 0, karma = 0;
  for (var g = 1; g <= N; g += 1) {
    var r = jouerPartie({ graine: g * 7, choisir: 'joueur', ecoute: j[1] }), s = r.partie.stats;
    fins[r.partie.fin] = (fins[r.partie.fin] || 0) + 1;
    if (r.partie.fin !== 'mort') { gagnees += 1; }
    infos += r.partie.infos.length; ecrans += r.ecrans.length; tours += s.tours; karma += s.karmaDepense;
  }
  console.log('\n' + j[0]);
  console.log('  parties gagnées : ' + Math.round(100 * gagnees / N) + ' %');
  console.log('  informations : ' + (infos / N).toFixed(1) + ' · écrans : ' + Math.round(ecrans / N) + ' · assauts : ' + (tours / N).toFixed(1) + ' · karma dépensé : ' + (karma / N).toFixed(1));
  console.log('  fins : ' + Object.keys(fins).sort().map(function (f) { return f + ' ' + Math.round(100 * fins[f] / N) + ' %'; }).join(', '));
});
