/**
 * partie.js — L'aventure : deux actes à embranchements, l'arrestation, les compagnons, l'antichambre, le démon, une fin.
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
var SEUIL_FOUILLE = 4, SEUIL_FOUILLE_DES = 3;   // le dé à obtenir, sans et avec les dés de feu d'Isaure
var SEUIL_COULOIR = 2;                           // au départ : avec 1, l'obscurité avale le héros
var CHANCE_DES_DE_FEU = 1 / 3;                   // à chaque fouille réussie, tant qu'on ne les a pas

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
    reussie: false,               // l'action choisie dans ce lieu a réussi
    suite: null,                  // l'étape qui suit la fouille en cours
    lieux: [],                    // lieux visités dans cette partie
    rencontres: [],
    infos: [],
    portes: null,
    arrete: false,                // le frère hospitalier, dénoncé avec assez de preuves
    liberes: null,                // compagnons libérés, juste avant l'antichambre
    heros: { vie: VIE_MAX, karma: 1, chance: 2, epee: false, bouclier: SOLIDITE, amulette: false, desDeFeu: false },
    essai: null,
    combat: null,
    fin: null,
    stats: { tours: 0, lectures: 0, justes: 0, karmaGagne: 0, karmaDepense: 0, victoires: 0, fuites: 0 }
  };
  var c = creerOutils(p);
  c.titre('titre.depart');
  c.dire('depart.1', 'depart.2', 'depart.3');
  c.continuer('couloir');
  return p;
}

export function compter(p, famille) {
  return p.infos.filter(function (i) { return INFORMATIONS[i].famille === famille; }).length;
}

// ---------------------------------------------------------------------
// LE COULOIR : pourquoi on ne revient jamais en arrière
// ---------------------------------------------------------------------
function couloir(c) {
  c.p.etape = 'observer';
  c.titre('titre.couloir');
  c.dire('couloir.entree');
  c.proposer([['observer', 'choix.observer']]);
}

// Ni karma ni dé de chance ici : le karma du départ suffirait toujours, et le danger n'existerait pas.
function observer(c) {
  var d = c.de();
  c.titre('titre.couloir');
  c.dire('de.heros.' + d);
  if (d >= SEUIL_COULOIR) {
    c.evenement('torche-eteinte');
    c.dire('couloir.1', 'couloir.2');
    c.continuer('portes');
    return;
  }
  c.vie(-VIE_MAX);
  c.evenement('obscurite');
  c.dire('couloir.avale');
  c.continuer('mort');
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
  c.p.reussie = false;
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
  c.p.reussie = reussi;
  fouille(c, 'portes');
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
  // Une trace ou une preuve dit aussi ce qui manque pour atteindre le seuil.
  var famille = INFORMATIONS[id].famille;
  c.dire('info.' + id, famille === 'faiblesse' ? id + '.usage' : famille + '.compte.' + compter(c.p, famille));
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
    c.titre('titre.fouille');
    fouille(c, 'acte-suivant');
    return;
  }
  if (h.amulette) {
    h.bouclier = SOLIDITE;
    c.evenement('bienfait');
    c.dire('objet.bouclier-seul');
    c.titre('titre.fouille');
    fouille(c, 'acte-suivant');
    return;
  }
  c.dire('objet.choix', 'objet.offre-bouclier', 'objet.offre-amulette', 'bouclier.etat.' + h.bouclier);
  c.p.etape = 'choisir-objet';
  c.proposer([['bouclier-neuf', 'choix.bouclier-neuf'], ['amulette', 'choix.amulette']]);
}

function prendre(c, choix) {
  if (choix === 'amulette') { c.h.amulette = true; } else { c.h.bouclier = SOLIDITE; }
  c.titre('titre.fouille');
  c.dire('objet.' + choix);
  fouille(c, 'acte-suivant');
}

// ---------------------------------------------------------------------
// LA FOUILLE, dans chaque lieu et après chaque combat gagné, sauf le démon
// ---------------------------------------------------------------------
// Un dé décide si le héros trouve quelque chose, et le hasard décide quoi : une preuve, une trace
// de ses compagnons, ou les dés de feu d'Isaure, qui rendent les fouilles suivantes plus faciles.
// Les faiblesses du démon ne se trouvent que par les actions des lieux.
function seuilFouille(c) { return c.h.desDeFeu ? SEUIL_FOUILLE_DES : SEUIL_FOUILLE; }
function cachees(p) {
  return Object.keys(INFORMATIONS).filter(function (i) { return INFORMATIONS[i].famille !== 'faiblesse' && p.infos.indexOf(i) < 0; });
}

// suite : l'étape qui vient après la fouille. Elle dit aussi où l'on est : « portes » dans un lieu.
function fouille(c, suite) {
  c.p.suite = suite;
  if (!cachees(c.p).length) { c.continuer(suite); return; }   // plus rien à trouver
  c.p.etape = 'fouille';
  c.dire(c.h.desDeFeu ? 'fouille.entree.des' : 'fouille.entree');
  c.proposer([['fouiller', 'choix.fouiller.' + seuilFouille(c)]]);
}

function fouiller(c) {
  var d = c.de(), seuil = seuilFouille(c);
  c.titre('titre.fouille');
  c.dire('de.heros.' + d);
  finFouille(c, d >= seuil);   // ni karma ni dé de chance ici : le hasard seul décide
}

function finFouille(c, reussi) {
  var p = c.p;
  if (reussi && !c.h.desDeFeu && c.tirer() < CHANCE_DES_DE_FEU) {
    // Les dés ne remplacent pas un indice : le héros fouille encore la même pièce, avec eux.
    c.h.desDeFeu = true;
    c.evenement('des-de-feu');
    c.dire('des-de-feu.trouves', 'des-de-feu.usage');
    p.etape = 'fouille';
    c.proposer([['fouiller', 'choix.fouiller.' + seuilFouille(c)]]);
    return;
  }
  if (reussi) {
    // De préférence une information que le carnet ne connaît pas.
    var libres = cachees(p), nouvelles = libres.filter(function (i) { return p.connus.indexOf(i) < 0; });
    c.dire('fouille.trouve');
    apprendre(c, c.auHasard(nouvelles.length ? nouvelles : libres));
  } else { c.dire('fouille.rien'); }
  c.continuer(p.suite || 'acte-suivant');   // sans suite : une partie enregistrée par une version plus ancienne
}

function acteSuivant(c) {
  if (avantLeSecondLieu(c.p)) { portes(c); return; }
  if (c.p.acte === 2) {
    if (preuvesSuffisantes(c.p) && !c.p.arrete) { grille(c); } else if (c.p.liberes) { antichambre(c); } else { signal(c); }
    return;
  }
  c.p.acte = 2;
  c.titre('titre.acte2');
  c.dire('acte2.debut');
  c.continuer('portes');
}

// ---------------------------------------------------------------------
// L'ARRESTATION DU FRÈRE HOSPITALIER, avant la libération
// ---------------------------------------------------------------------
function preuvesSuffisantes(p) { return compter(p, 'preuve') >= PREUVES_UTILES; }

function grille(c) {
  c.p.etape = 'grille';
  c.titre('titre.arrestation');
  c.evenement('messe');
  c.dire('arrestation.grille');
  c.proposer([['denoncer', 'choix.denoncer']]);
}

function arreter(c) {
  c.p.arrete = true;
  c.titre('titre.arrestation');
  c.evenement('arrestation');
  c.dire('arrestation.1', 'arrestation.2', 'arrestation.3');
  c.continuer('acte-suivant');
}

// ---------------------------------------------------------------------
// LA LIBÉRATION DES COMPAGNONS, avant le démon
// ---------------------------------------------------------------------
// Deux traces : Isaure. Trois : Isaure et Gilles. Quatre : tous les trois.
var COMPAGNONS = ['isaure', 'gilles', 'bertrand'];
// La créature présente à l'écran : celle du combat, ou celle que nomment les événements quand il vient de finir.
// Le premier événement peut être un dé de chance, qui n'en nomme aucune : on cherche dans tous.
export function creatureEnScene(p, evenements) {
  if (p.combat) { return p.combat.creature; }
  return evenements.reduce(function (id, ev) { return id || ev.creature; }, null);
}

export function nombreLiberes(p) { return (p.liberes || []).length; }

function signal(c) {
  var traces = compter(c.p, 'trace');
  if (!traces) { c.p.liberes = []; antichambre(c); return; }
  c.titre('titre.liberation');
  c.evenement('signal');
  if (traces < TRACES_UTILES) { c.p.liberes = []; c.dire('liberation.perdu'); c.continuer('acte-suivant'); return; }
  c.dire('liberation.signal');
  c.p.etape = 'liberation';
  c.proposer([['degager', 'choix.degager']]);
}

function liberer(c) {
  var p = c.p;
  p.liberes = COMPAGNONS.slice(0, compter(p, 'trace') - TRACES_UTILES + 1);
  c.titre('titre.liberation');
  c.evenement('liberation');
  p.liberes.forEach(function (qui) { c.dire('liberation.' + qui); });
  c.dire('liberation.aide.' + p.liberes.length);
  c.continuer('acte-suivant');
}

// ---------------------------------------------------------------------
// L'ANTICHAMBRE ET LES FINS
// ---------------------------------------------------------------------
function antichambre(c) {
  c.p.etape = 'antichambre';
  c.titre('titre.antichambre');
  c.evenement('antichambre');
  c.dire('antichambre.1');
  // Le démon ne demande plus de se taire si tout Legia sait déjà : il veut un nouveau serviteur.
  c.dire('antichambre.2' + (nombreLiberes(c.p) ? '.amis' : '') + (preuvesSuffisantes(c.p) ? '.arret' : ''));
  // Qui connaît le pouvoir du refus sait, ici même, à quoi il sert.
  if (connaitLeRefus(c.p)) { c.dire('antichambre.conseil'); }
  c.proposer([['refuser', connaitLeRefus(c.p) ? 'choix.refuser.voix' : 'choix.refuser'], ['marche', 'choix.marche']]);
}

function connaitLeRefus(p) { return p.infos.indexOf('faiblesse-refus') >= 0; }

function refuser(c) {
  c.titre('titre.antichambre');
  c.dire('antichambre.refus');
  if (connaitLeRefus(c.p)) { c.evenement('brulure'); c.dire('antichambre.brulure'); }
  if (combat.coupsPossibles(c.p).length) { c.dire('antichambre.faiblesses'); }
  c.continuer('demon');
}

// La fin dépend de deux choses : le frère hospitalier arrêté, et les compagnons libérés.
function denouement(c) {
  var verite = preuvesSuffisantes(c.p), amis = nombreLiberes(c.p) > 0;
  finir(c, verite && amis ? 'delivree' : verite ? 'verite' : amis ? 'compagnon' : 'sans-preuve');
}

function finir(c, fin) {
  c.p.fin = fin;
  c.p.etape = 'fin';
  c.titre('titre.fin.' + fin);
  c.evenement(fin === 'marche' ? 'defaite' : 'fin');
  c.dire('fin.' + fin + '.1', 'fin.' + fin + '.2');
  if (fin === 'delivree' || fin === 'compagnon') { c.dire('fin.liberes.' + nombreLiberes(c.p)); }
  c.dire('fin.' + fin + '.3');   // ce qui manquait, ou l'annonce : victoire complète, défaite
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
    case 'couloir': couloir(c); break;
    case 'observer': observer(c); break;
    case 'portes': portes(c); break;
    case 'porte': entrer(c, choisie(p, choix)); break;
    case 'lieu': tenter(c, choix); break;
    case 'gardien': combat.commencer(c, choisie(p, choix)); p.etape = 'combat'; break;
    case 'demon': combat.commencer(c, BOSS, { amis: nombreLiberes(p), arrestation: preuvesSuffisantes(p), refus: connaitLeRefus(p) }); p.etape = 'combat'; break;
    case 'combat': combat.agir(c, choix); apresCombat(c); break;
    case 'rattrapage': rattrapage(c, choix); apresCombat(c); break;
    case 'objet': objet(c); break;
    case 'choisir-objet': prendre(c, choix); break;
    case 'butin': c.titre('titre.fouille'); fouille(c, 'acte-suivant'); break;   // une partie enregistrée par une version plus ancienne
    case 'fouille': fouiller(c); break;
    case 'grille': arreter(c); break;
    case 'liberation': liberer(c); break;
    case 'acte-suivant': acteSuivant(c); break;
    case 'antichambre': if (choix === 'marche') { finir(c, 'marche'); } else { refuser(c); } break;
    case 'denouement': denouement(c); break;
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
  if (p.heros.desDeFeu) { lignes.push('point.des-de-feu'); }
  lignes.push('heros.karma.' + p.heros.karma, 'heros.chance.' + p.heros.chance,
    'point.preuves.' + compter(p, 'preuve'), 'point.traces.' + compter(p, 'trace'), 'point.faiblesses.' + compter(p, 'faiblesse'));
  if (p.arrete) { lignes.push('point.arrete'); }
  if (nombreLiberes(p)) { lignes.push('point.liberes.' + nombreLiberes(p)); }
  lignes.push('point.sauvegarde');
  return lignes;
}
