/**
 * avis.js — L'avis de fin de partie, envoyé seulement si le joueur donne une note.
 * Rangé dans l'onglet Avis de la feuille des testeurs, sans changer le script Google :
 * « Jeu · Note 4/5 · fin verite · 14 min · … »
 */
import { ADRESSE_COLLECTE } from '../../essais/combats/interface/adresse-collecte.js';
import { lire, ecrire } from './memoire.js';

export function envoyerAvis(note, partie, secondes) {
  if (!ADRESSE_COLLECTE) { return Promise.resolve(false); }
  var seance = lire('seance-essai', '');
  if (!seance) { seance = 'S-' + Math.random().toString(36).slice(2, 8).toUpperCase(); ecrire('seance-essai', seance); }
  var s = partie.stats;
  var profil = [lire('profil-vue', ''), lire('profil-lecteur', '') === 'oui' ? 'lecteur d\'écran' : ''].filter(Boolean).join(', ');
  var resume = [
    profil ? 'Profil : ' + profil : '', 'Jeu', 'Note ' + note + '/5', 'fin ' + partie.fin, Math.max(1, Math.round(secondes / 60)) + ' min',
    'mode ' + lire('jeu-mode', '?'), 'lieux ' + partie.lieux.join(', '), 'combats gagnés ' + s.victoires, 'fuites ' + s.fuites, 'dés de feu ' + (partie.heros.desDeFeu ? 'oui' : 'non'), 'frère hospitalier ' + (partie.arrete ? 'arrêté' : 'libre'), 'compagnons libérés ' + (partie.liberes || []).length,
    'bonnes écoutes ' + s.justes + '/' + s.lectures, 'karma dépensé ' + s.karmaDepense
  ].filter(Boolean).join(' · ');
  return fetch(ADRESSE_COLLECTE, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ type: 'avis', testeur: lire('testeur-essai', ''), seance: seance, apprecies: '', prefere: '', commentaire: resume, combats: '' })
  }).then(function () { return true; }, function () { return false; });
}
