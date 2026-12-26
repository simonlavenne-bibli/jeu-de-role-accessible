/**
 * simulation-jeu.js — Joue beaucoup de parties entières et résume : fins, morts, informations, longueur.
 *
 *   node outils/simulation-jeu.js          (3 000 parties par joueur)
 *
 * Les réglages sont dans jeu/contenu/creatures/ (chiffres) et jeu/contenu/lieux/ (épreuves).
 */
import { jouerPartie } from '../tests/robot-jeu.js';

var N = parseInt(process.argv[2], 10) || 3000;
[['écoute au hasard', 0], ['écoute juste 3 fois sur 4', 0.75], ['écoute parfaite', 1]].forEach(function (j) {
  var fins = {}, sansMort = 0, infos = 0, ecrans = 0, tours = 0, karma = 0, reprises = 0;
  for (var g = 1; g <= N; g += 1) {
    var r = jouerPartie({ graine: g * 7, choisir: 'joueur', ecoute: j[1] }), s = r.partie.stats;
    fins[r.partie.fin] = (fins[r.partie.fin] || 0) + 1;
    if (!s.reprises) { sansMort += 1; }
    infos += r.partie.infos.length; ecrans += r.ecrans.length; tours += s.tours; karma += s.karmaDepense; reprises += s.reprises;
  }
  console.log('\n' + j[0]);
  console.log('  sans mourir : ' + Math.round(100 * sansMort / N) + ' % · morts par partie : ' + (reprises / N).toFixed(2));
  console.log('  informations : ' + (infos / N).toFixed(1) + ' · écrans : ' + Math.round(ecrans / N) + ' · assauts : ' + (tours / N).toFixed(1) + ' · karma dépensé : ' + (karma / N).toFixed(1));
  console.log('  fins : ' + Object.keys(fins).sort().map(function (f) { return f + ' ' + Math.round(100 * fins[f] / N) + ' %'; }).join(', '));
});
