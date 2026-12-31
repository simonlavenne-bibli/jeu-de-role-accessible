/**
 * partie.js — L'aventure : deux actes à embranchements, l'antichambre, le démon, une fin.
 *
 *   var p = nouvellePartie({ graine: 12, connus: ['trace-gilles'], lieuxVus: ['puits'] });
 *   p.ecran                       // ce que l'interface montre et fait entendre
 *   p = agir(p, 'gauche');        // une nouvelle partie, l'ancienne est intacte
 *
 * La partie est un objet simple : on l'enregistre telle quelle, à chaque instant.
 * Le moteur ne contient aucune phrase et ne connaît ni la page ni le son :
 * l'écran ne porte que des identifiants (voir contenu/textes.js).
 *
 *   ecran = { titre, lignes, choix: [{ id, texte }], evenements: [{ nom, creature }], des, signe }
 */
import { CREATURES, BOSS } from '../contenu/creatures/index.js';
import { LIEUX } from '../contenu/lieux/index.js';
import { INFORMATIONS, PREUVES_UTILES, TRACES_UTILES } from '../contenu/informations.js';
import { creerOutils, VIE_MAX, KARMA_MAX, CHANCE_MAX, SEUIL_CHANCE, SOLIDITE } from './outils.js';
import * as combat from './combat.js';

export var VERSION = 3;
var LIEUX_PAR_ACTE = 2;

function copier(o) { return JSON.parse(JSON.stringify(o)); }

export function nouvellePartie(options) {
  var o = options || {};
  var p = {
    version: VERSION,
    graine: o.graine >>> 0,
    alea: o.graine >>> 0,
    connus: o.connus || [],       // informations déjà dans le carnet
    lieuxVus: o.lieuxVus || [],   // lieux des parties précédentes : les nouveaux passent d'abord
    etape: 'portes',
    acte: 1,
    lieu: null,
    lieux: [],                    // lieux visités dans cette partie
    rencontres: [],
    infos: [],
    portes: null,
    heros: { vie: VIE_MAX, karma: 1, chance: 2, epee: false, bouclier: SOLIDITE, amulette: false },
    essai: null,
    combat: null,
    fin: null,
    stats: { tours: 0, lectures: 0, justes: 0, karmaGagne: 0, karmaDepense: 0, victoires: 0, fuites: 0 }
  };
  var c = creerOutils(p);
  c.titre('titre.depart');
  c.dire('depart.1', 'depart.2', 'depart.3');
  c.continuer('portes');
  return p;
}

export function compter(p, famille) {
  return p.infos.filter(function (i) { return INFORMATIONS[i].famille === famille; }).length;
}

// ---------------------------------------------------------------------
// LES PORTES
// ---------------------------------------------------------------------
// Tire deux éléments différents ; si possible, l'un d'eux n'a jamais été vu.
function tirerDeux(c, liste, dejaVus) {
  var nouveaux = liste.filter(function (x) { return dejaVus.indexOf(x) < 0; });
  var premier = c.auHasard(nouveaux.length ? nouveaux : liste);
  var second = c.auHasard(liste.filter(function (x) { return x !== premier; }));
  return c.tirer() < 0.5 ? [premier, second] : [second, premier];
}

function deuxPortes(c, sons, phrases) {
  c.dire('portes.gauche', { son: sons[0], cote: -0.8 }, phrases[0]);
  c.dire('portes.droite', { son: sons[1], cote: 0.8 }, phrases[1]);
  c.proposer([['gauche', 'choix.gauche'], ['droite', 'choix.droite']]);
}

// Le premier combat, à mains nues, vient entre les deux premiers lieux.
function avantLeSecondLieu(p) { return p.acte === 1 && p.lieux.length < LIEUX_PAR_ACTE; }

function portes(c) {
  var p = c.p;
  if (p.lieux.length === 1 && !p.rencontres.length) { gardiens(c); return; }
  if (p.lieux.filter(function (id) { return LIEUX[id].acte === p.acte; }).length >= LIEUX_PAR_ACTE) { gardiens(c); return; }
  var libres = Object.keys(LIEUX).filter(function (id) { return LIEUX[id].acte === p.acte && p.lieux.indexOf(id) < 0; });
  p.portes = tirerDeux(c, libres, p.lieuxVus);
  p.etape = 'porte';
  c.titre('titre.portes');
  c.dire('portes.ecoute');
  deuxPortes(c, p.portes.map(function (id) { return 'porte-' + LIEUX[id].sonPorte; }), p.portes.map(function (id) { return 'lieu.' + id + '.porte'; }));
}

function gardiens(c) {
  var p = c.p;
  var libres = Object.keys(CREATURES).filter(function (id) { return CREATURES[id].actes.indexOf(p.acte) >= 0 && p.rencontres.indexOf(id) < 0; });
  p.portes = tirerDeux(c, libres, []);
  p.etape = 'gardien';
  c.titre('titre.gardiens');
  c.dire(avantLeSecondLieu(p) ? 'gardiens.0' : 'gardiens.' + p.acte);
  deuxPortes(c, p.portes.map(function (id) { return 'creature-' + id; }), p.portes.map(function (id) { return 'creature.' + id + '.porte'; }));
}

function choisie(p, choix) { return p.portes[choix === 'gauche' ? 0 : 1]; }

// ---------------------------------------------------------------------
// UN LIEU
// ---------------------------------------------------------------------
function entrer(c, id) {
  var p = c.p, lieu = LIEUX[id];
  p.lieu = id;
  p.lieux.push(id);
  p.etape = 'lieu';
  c.titre('lieu.' + id + '.titre');
  c.evenement('porte');
  c.dire('lieu.' + id + '.entree');
  c.proposer(lieu.choix.filter(function (x) { return !x.si || p.infos.indexOf(x.si) >= 0; })
    .map(function (x) { return [x.id, 'lieu.' + id + '.' + x.id]; }));
}

function action(p) { return LIEUX[p.lieu].choix.filter(function (x) { return x.id === p.action; })[0]; }

function tenter(c, choix) {
  c.p.action = choix;
  var a = action(c.p);
  c.titre('titre.resultat');
  if (!a.epreuve) { resultat(c, true); return; }
  var d = c.de();
  c.dire('de.heros.' + d);
  if (d >= a.epreuve) { resultat(c, true); return; }
  if (!c.rattraper({ genre: 'epreuve', de: d, seuil: a.epreuve, grave: true })) { resultat(c, false); }
}

function resultat(c, reussi) {
  var a = action(c.p), issue = reussi ? 'reussite' : 'echec';
  c.titre('titre.resultat');
  c.dire('lieu.' + c.p.lieu + '.' + a.id + '.' + issue);
  a[issue].effets.forEach(function (e) { appliquer(c, e); });
  c.continuer('portes');
}

// ---------------------------------------------------------------------
// LES EFFETS : toujours les mêmes, pour tous les lieux
// ---------------------------------------------------------------------
function appliquer(c, effet) {
  var morceaux = effet.split(':'), nom = morceaux[0], valeur = morceaux[1], n = parseInt(valeur, 10), avant;
  switch (nom) {
    case 'info': apprendre(c, valeur); break;
    case 'vie':
      avant = c.h.vie;
      if (n < 0 && avant <= 1) { c.evenement('choc'); c.dire('effet.vie.tenue'); break; }   // un piège ne tue pas
      c.vie(n);
      if (n < 0) { c.evenement('choc'); c.dire('effet.vie.-1'); break; }
      c.dire(c.h.vie === avant ? 'effet.vie.pleine' : c.h.vie - avant === 1 ? 'effet.vie.1' : 'effet.vie.2');
      break;
    case 'karma':
      avant = c.h.karma;
      c.karma(Math.min(n, KARMA_MAX - avant));
      if (c.h.karma > avant) { c.evenement('bienfait'); c.dire('effet.karma.' + (c.h.karma - avant)); } else { c.dire('heros.karma.' + KARMA_MAX); }
      break;
    case 'chance': c.h.chance = Math.min(CHANCE_MAX, c.h.chance + n); c.evenement('bienfait'); c.dire('effet.chance.' + n); break;
    default: throw new Error('Effet inconnu : ' + effet);
  }
}

function apprendre(c, id) {
  if (c.p.infos.indexOf(id) >= 0) { c.dire('info.deja'); appliquer(c, 'karma:1'); return; }
  c.p.infos.push(id);
  c.evenement('decouverte');
  c.dire('info.' + id, 'famille.' + INFORMATIONS[id].famille);
}

// ---------------------------------------------------------------------
// APRÈS UN COMBAT
// ---------------------------------------------------------------------
function apresCombat(c) {
  var p = c.p, k = p.combat;
  if (!k || !k.issue) { return; }
  if (k.issue === 'mort') { p.combat = null; c.continuer('mort'); return; }
  p.rencontres.push(k.creature);
  if (k.issue === 'fuite') { p.stats.fuites += 1; p.combat = null; c.continuer('acte-suivant'); return; }
  p.stats.victoires += 1;
  p.combat = null;
  if (k.creature === BOSS) { c.continuer('denouement'); return; }
  c.dire('combat.victoire');
  c.continuer('objet');
}

// L'épée d'abord. Ensuite, au choix : un bouclier neuf ou une amulette.
function objet(c) {
  var h = c.h;
  c.titre('titre.objet');
  if (!h.epee) {
    c.evenement('bienfait');
    c.dire('objet.epee');
    h.epee = true;
    c.continuer(avantLeSecondLieu(c.p) ? 'acte-suivant' : 'butin');
    return;
  }
  if (h.amulette) {
    h.bouclier = SOLIDITE;
    c.evenement('bienfait');
    c.dire('objet.bouclier-seul');
    c.continuer('butin');
    return;
  }
  c.dire('objet.choix', 'objet.offre-bouclier', 'objet.offre-amulette', 'bouclier.etat.' + h.bouclier);
  c.p.etape = 'choisir-objet';
  c.proposer([['bouclier-neuf', 'choix.bouclier-neuf'], ['amulette', 'choix.amulette']]);
}

function prendre(c, choix) {
  if (choix === 'amulette') { c.h.amulette = true; } else { c.h.bouclier = SOLIDITE; }
  c.dire('objet.' + choix);
  butin(c);
}

// La créature gardait une information, de préférence une que le carnet ne connaît pas.
function butin(c) {
  var p = c.p;
  c.titre('titre.resultat');
  var libres = Object.keys(INFORMATIONS).filter(function (i) { return p.infos.indexOf(i) < 0; });
  var nouvelles = libres.filter(function (i) { return p.connus.indexOf(i) < 0; });
  c.dire('combat.butin');
  apprendre(c, c.auHasard(nouvelles.length ? nouvelles : libres));
  c.continuer('acte-suivant');
}

function acteSuivant(c) {
  if (avantLeSecondLieu(c.p)) { portes(c); return; }
  if (c.p.acte === 2) { antichambre(c); return; }
  c.p.acte = 2;
  c.titre('titre.acte2');
  c.dire('acte2.debut');
  c.continuer('portes');
}

// ---------------------------------------------------------------------
// L'ANTICHAMBRE ET LES FINS
// ---------------------------------------------------------------------
function antichambre(c) {
  c.p.etape = 'antichambre';
  c.titre('titre.antichambre');
  c.evenement('antichambre');
  c.dire('antichambre.1');
  c.dire('antichambre.2');
  c.proposer([['refuser', 'choix.refuser'], ['marche', 'choix.marche']]);
}

function refuser(c) {
  var n = compter(c.p, 'faiblesse');
  c.titre('titre.antichambre');
  c.dire('antichambre.refus');
  if (n) { c.dire('antichambre.faiblesses'); c.karma(Math.min(n, KARMA_MAX - c.h.karma)); c.dire('heros.karma.' + c.h.karma); }
  c.continuer('demon');
}

function denouement(c) {
  var verite = compter(c.p, 'preuve') >= PREUVES_UTILES;
  var compagnon = compter(c.p, 'trace') >= TRACES_UTILES;
  if (verite && compagnon) {
    c.p.etape = 'choix-fin';
    c.titre('titre.choix-fin');
    c.dire('choix-fin.1');
    c.proposer([['sauver', 'choix.sauver'], ['temoigner', 'choix.temoigner']]);
    return;
  }
  finir(c, verite ? 'verite' : compagnon ? 'compagnon' : 'sans-preuve');
}

function finir(c, fin) {
  c.p.fin = fin;
  c.p.etape = 'fin';
  c.titre('titre.fin.' + fin);
  c.evenement('fin');
  c.dire('fin.' + fin + '.1', 'fin.' + fin + '.2');
  // Un indice sur ce qui manquait, sauf si le joueur l'avait et a choisi.
  var tout = compter(c.p, 'preuve') >= PREUVES_UTILES && compter(c.p, 'trace') >= TRACES_UTILES;
  if (fin !== 'marche' && !tout) { c.dire('fin.' + fin + '.3'); }
  c.proposer([['bilan', 'choix.continuer']]);
}

// ---------------------------------------------------------------------
// LA MORT : la partie s'arrête, le carnet garde ce qui a été appris
// ---------------------------------------------------------------------
function mourir(c) {
  c.p.fin = 'mort';
  c.p.etape = 'fin';
  c.titre('titre.mort');
  c.dire('mort.1', 'mort.2');
  c.proposer([['bilan', 'choix.continuer']]);
}

// ---------------------------------------------------------------------
// LE CHOIX DU JOUEUR
// ---------------------------------------------------------------------
export function agir(avant, choix) {
  if (!avant.ecran.choix.some(function (x) { return x.id === choix; })) { throw new Error('Choix impossible : ' + choix); }
  if (avant.etape === 'fin') { return avant; }   // la suite appartient à l'interface : bilan et carnet
  var p = copier(avant), etape = p.etape, c = creerOutils(p);
  switch (etape) {
    case 'portes': portes(c); break;
    case 'porte': entrer(c, choisie(p, choix)); break;
    case 'lieu': tenter(c, choix); break;
    case 'gardien': combat.commencer(c, choisie(p, choix)); p.etape = 'combat'; break;
    case 'demon': combat.commencer(c, BOSS); p.etape = 'combat'; break;
    case 'combat': combat.agir(c, choix); apresCombat(c); break;
    case 'rattrapage': rattrapage(c, choix); apresCombat(c); break;
    case 'objet': objet(c); break;
    case 'choisir-objet': prendre(c, choix); break;
    case 'butin': butin(c); break;
    case 'acte-suivant': acteSuivant(c); break;
    case 'antichambre': if (choix === 'marche') { finir(c, 'marche'); } else { refuser(c); } break;
    case 'denouement': denouement(c); break;
    case 'choix-fin': finir(c, choix === 'sauver' ? 'compagnon' : 'verite'); break;
    case 'mort': mourir(c); break;
    default: throw new Error('Étape inconnue : ' + etape);
  }
  return p;
}

// Le joueur paie avec son karma, tente un dé de chance, ou laisse faire.
function rattrapage(c, choix) {
  var essai = c.p.essai, reussi = false;
  c.p.essai = null;
  c.titre('titre.resultat');
  if (choix === 'karma') {
    c.karma(essai.de - essai.seuil);
    c.dire('karma.corrige');
    reussi = true;
  } else if (choix === 'chance') {
    c.h.chance -= 1;
    var d = c.de();
    c.dire('de.chance.' + d);
    reussi = d >= SEUIL_CHANCE;
    c.evenement(reussi ? 'chance-reussie' : 'chance-ratee');
    c.dire(reussi ? 'chance.reussie' : 'chance.ratee');
    if (!reussi && c.rattraper(essai)) { return; }
  }
  if (essai.genre === 'epreuve') { resultat(c, reussi); } else { combat.resoudre(c, essai.genre, reussi); }
}

// « Où j'en suis » : des identifiants de phrases, sans rien changer à la partie.
export function faireLePoint(p) {
  var lignes = [];
  if (p.combat) { lignes.push('creature.' + p.combat.creature + '.nom'); if (p.combat.vie) { lignes.push('creature.reste.' + p.combat.vie); } }
  if (p.heros.vie) { lignes.push('heros.vie.' + p.heros.vie); }
  lignes.push(p.heros.epee ? 'point.epee' : 'point.mains', 'bouclier.etat.' + p.heros.bouclier);
  if (p.heros.amulette) { lignes.push('point.amulette'); }
  lignes.push('heros.karma.' + p.heros.karma, 'heros.chance.' + p.heros.chance,
    'point.preuves.' + compter(p, 'preuve'), 'point.traces.' + compter(p, 'trace'), 'point.faiblesses.' + compter(p, 'faiblesse'), 'point.sauvegarde');
  return lignes;
}
