/**
 * robot-jeu.js — Joue une partie entière du jeu, sans navigateur.
 *
 *   jouerPartie({ graine: 3, choisir: 'hasard' })            n'importe quel choix
 *   jouerPartie({ graine: 3, choisir: 'joueur', ecoute: 0.75 })
 *     un joueur crédible : il reconnaît le son trois fois sur quatre, paie avec son karma,
 *     tente sa chance, ne fuit pas et refuse le marché.
 */
import { nouvellePartie, agir, compter } from '../jeu/moteur/partie.js';
import { creerHasard } from '../essais/combats/moteur/hasard.js';

var REPONSES = { bondir: 'esquiver', proteger: 'attaquer', tourner: 'parer' };

export function jouerPartie(o) {
  var h = creerHasard((o.graine || 0) + 4001);
  var p = nouvellePartie({ graine: o.graine, connus: o.connus, lieuxVus: o.lieuxVus });
  var ecrans = [p.ecran], actions = [], parties = o.garder ? [p] : null;
  function auHasard(l) { return l[Math.floor(h() * l.length)]; }
  while (!p.fin) {
    if (ecrans.length > 3000) { throw new Error('Partie sans fin, graine ' + o.graine); }
    var ids = p.ecran.choix.map(function (c) { return c.id; });
    if (!ids.length) { throw new Error('Aucun choix, graine ' + o.graine + ' : ' + JSON.stringify(p.ecran)); }
    var id;
    if (o.choisir !== 'joueur') { id = auHasard(ids); }
    else if (ids.includes('faiblesse')) { id = 'faiblesse'; }   // il s'en sert dès qu'il peut
    else if (p.ecran.signe) { id = h() < (o.ecoute === undefined ? 0.75 : o.ecoute) ? REPONSES[p.ecran.signe] : auHasard(['attaquer', 'esquiver', 'parer']); }
    else if (p.combat && p.combat.phase === 'faiblesse') { id = ids[0]; }
    else if (ids.includes('karma')) { id = 'karma'; }
    else if (ids.includes('chance')) { id = 'chance'; }
    // Deux traces pour libérer Isaure, puis des preuves.
    else if (ids.includes('piste-trace') && compter(p, 'trace') < 2) { id = 'piste-trace'; }
    else if (ids.includes('piste-preuve')) { id = 'piste-preuve'; }
    else if (ids.includes('refuser')) { id = 'refuser'; }
    // Un bouclier neuf si l'ancien va céder, sinon l'amulette.
    else if (ids.includes('amulette')) { id = p.heros.bouclier <= 1 ? 'bouclier-neuf' : 'amulette'; }
    else if (ids.includes('combattre')) { id = 'combattre'; }
    else { id = auHasard(ids); }
    actions.push(id);
    p = agir(p, id);
    ecrans.push(p.ecran);
    if (parties) { parties.push(p); }
  }
  return { partie: p, ecrans: ecrans, actions: actions, parties: parties };
}
