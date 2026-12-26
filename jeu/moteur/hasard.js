/**
 * hasard.js — Le tirage au sort. Son état est un simple nombre gardé dans la partie :
 * une partie enregistrée puis reprise continue exactement la même suite de dés.
 */
// Rend un nombre entre 0 et 1, et fait avancer partie.alea (générateur « mulberry32 »).
export function tirer(partie) {
  partie.alea = (partie.alea + 0x6D2B79F5) >>> 0;
  var t = partie.alea;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function de(partie) { return 1 + Math.floor(tirer(partie) * 6); }
export function auHasard(partie, liste) { return liste[Math.floor(tirer(partie) * liste.length)]; }
