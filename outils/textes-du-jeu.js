/**
 * textes-du-jeu.js — La liste des phrases du jeu, pour les enregistrer.
 *
 *   node outils/textes-du-jeu.js liste       docs/textes-a-enregistrer.csv : fichier attendu, phrase, voix actuelle
 *   node outils/textes-du-jeu.js manquantes  les phrases sans fichier de voix, ou dont le texte a changé (JSON)
 *   node outils/textes-du-jeu.js noter       note que les fichiers de jeu/voix/ correspondent aux textes actuels
 *
 * Voir docs/voix.md.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { TEXTES } from '../jeu/contenu/textes.js';

var NOTES = 'jeu/voix/textes.json';
var notes = existsSync(NOTES) ? JSON.parse(readFileSync(NOTES, 'utf8')) : {};
var commande = process.argv[2];

if (commande === 'liste') {
  var champ = function (v) { return '"' + v.replace(/"/g, '""') + '"'; };
  writeFileSync('docs/textes-a-enregistrer.csv', '\ufeff' + ['Fichier;Phrase'].concat(Object.keys(TEXTES).map(function (id) {
    return champ(id + '.mp3') + ';' + champ(TEXTES[id]);
  })).join('\n') + '\n');
  console.log(Object.keys(TEXTES).length + ' phrases, ' + Object.values(TEXTES).join(' ').split(/\s+/).length + ' mots');
} else if (commande === 'manquantes') {
  var m = {};
  Object.keys(TEXTES).forEach(function (id) { if (!existsSync('jeu/voix/' + id + '.mp3') || notes[id] !== TEXTES[id]) { m[id] = TEXTES[id]; } });
  console.log(JSON.stringify(m, null, 1));
} else if (commande === 'noter') {
  writeFileSync(NOTES, JSON.stringify(TEXTES, null, 1) + '\n');
} else {
  console.log('Commandes : liste, manquantes, noter');
}
