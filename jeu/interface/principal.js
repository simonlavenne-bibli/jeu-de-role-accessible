/**
 * principal.js — Point d'entrée du jeu : menus, partie en cours, carnet, commandes.
 * Les règles sont dans ../moteur/, les phrases dans ../contenu/, l'affichage dans ecran.js.
 */
import { nouvellePartie, agir, faireLePoint, creatureEnScene } from '../moteur/partie.js';
import { CREATURES } from '../contenu/creatures/index.js';
import { LIEUX } from '../contenu/lieux/index.js';
import { accorder } from '../contenu/textes.js';
import { HISTOIRE } from '../../essais/combats/interface/histoire.js';
import { lire, ecrire, lirePartie, garderPartie, effacerPartie, lireCarnet, completerCarnet, compterPartie, FINS } from './memoire.js';
import { reglage, listeDesReglages, appliquerSons } from './reglages.js';
import { parcours, parcoursEnCours, dejaRegle } from './entree.js';
import { installerBruits } from './bruits.js';
import { envoyerAvis } from './avis.js';
import { Animation } from './animation.js';
import { afficher, repeter, annoncer, appuyer, debloquer, enAttente, seTaire } from './ecran.js';

var $ = function (id) { return document.getElementById(id); };
var partie = null;        // la partie en cours, telle que le moteur la rend
var secondes = 0;         // temps de jeu, sans compter les longues pauses
var dernierAppui = 0;
var dernierEcran = null;  // pour revenir au jeu ou au menu après les réglages

installerBruits();
appliquerSons();
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { /* pas de hors ligne */ }); });
}

// ---------------------------------------------------------------------
// ÉCRAN-TITRE
// ---------------------------------------------------------------------
// Le nom du jeu, la cathédrale et sa devise, avant la couverture. iPhone refuse le son avant un appui :
// la musique et la voix partent avec « Entrer en musique », un appui ailleurs ou une touche. La couverture
// s'affiche ensuite. « Passer au menu » n'émet aucun son : un lecteur d'écran reste seul à parler.
var MUSIQUE_AVANT = 2000, MUSIQUE_APRES = 4000;   // on entend le début de la musique avant et après la devise
var introLancee = false;
var arriveeCouverture = 0;

function entrer() {
  if (introLancee) { return; }
  introLancee = true;
  debloquer();
  Voix.activer(true);   // demandé par le joueur, même s'il a coupé la voix la fois d'avant
  var musique = reglage('musique');
  if (musique) { Musique.jouer(); }
  function pause(ms) { return new Promise(function (r) { setTimeout(r, musique ? ms : 0); }); }
  function encoreLa() { return !$('ecran-titre').hidden; }
  Voix.precharger('voix/intro.devise.mp3');
  pause(MUSIQUE_AVANT)
    .then(function () { return encoreLa() ? Voix.dire('voix/intro.devise.mp3') : null; })
    .then(function () { return pause(MUSIQUE_APRES); })
    .then(function () {
      if (!encoreLa()) { return; }
      ouvrirCouverture();
      Voix.dire('voix/intro.suite.mp3');   // qui ne voit pas l'écran sait alors quoi faire
    });
}
function passerIntro() { Voix.taire(); ouvrirCouverture(); }

function ouvrirCouverture() {
  Musique.arreter();
  $('ecran-titre').hidden = true;
  $('couverture').hidden = false;
  arriveeCouverture = Date.now();
  document.removeEventListener('keydown', toucheDuTitre);
  document.addEventListener('keydown', toucheDeCouverture);
  window.scrollTo(0, 0);
  $('titre-couverture').focus({ preventScroll: true });
}
function toucheSansEffet(e) {
  if (e.key === 'Tab' || e.key === 'Shift' || e.ctrlKey || e.metaKey || e.altKey) { return true; }
  return !!document.activeElement && document.activeElement.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ');
}
function toucheDuTitre(e) {
  if (toucheSansEffet(e)) { return; }
  e.preventDefault();
  e.stopImmediatePropagation();
  if (e.key === 'Escape') { passerIntro(); } else { entrer(); }
}
$('cathedrale').hidden = !reglage('illustrations');
$('ecran-titre').classList.toggle('sans-dessin', !reglage('illustrations'));
$('entrer').addEventListener('click', function (e) { e.stopPropagation(); entrer(); });
$('passer-intro').addEventListener('click', function (e) { e.stopPropagation(); passerIntro(); });
$('ecran-titre').addEventListener('click', entrer);
document.addEventListener('keydown', toucheDuTitre);

// ---------------------------------------------------------------------
// COUVERTURE ET FAÇON DE JOUER
// ---------------------------------------------------------------------
// Toucher la couverture ailleurs que sur un bouton, ou presser une touche, vaut « Commencer
// avec la voix » : un joueur qui ne voit pas l'écran entend la voix dès son premier geste.
//   ''         avec la voix ; la première fois, ou après un lecteur d'écran, le parcours de réglages
//   'lecteur'  sans la voix du jeu, le lecteur d'écran lit tout
//   'muet'     sans la voix, pour qui l'a coupée la fois d'avant
//   'refaire'  le parcours de réglages, depuis le début
function commencer(mode) {
  if (Date.now() - arriveeCouverture < 400) { return; }   // un double appui sur l'écran-titre ne choisit pas ici
  appliquerSons();   // l'écran-titre a pu parler alors que la voix est coupée
  debloquer();
  $('couverture').hidden = true;
  $('ecran').hidden = false;
  document.removeEventListener('keydown', toucheDeCouverture);
  var connu = dejaRegle() ? lire('jeu-mode', '') : '';
  if (mode === 'lecteur') {
    if (connu === 'lecteur') { menu(); } else { parcours(montrerMenu, menu, { mode: 'lecteur' }); }
    return;
  }
  if (mode === 'muet') { menu(); return; }
  // Avec un lecteur d'écran, « Refaire » garde la voix coupée : jamais deux voix à la fois.
  if (mode !== 'refaire' || connu !== 'lecteur') {
    ecrire('jeu-voix', 'oui');
    if (!Mixeur.lireVolume('voix')) { Mixeur.volume('voix', 1); }
    appliquerSons();
  }
  if (mode === 'refaire' || !connu || connu === 'lecteur') { parcours(montrerMenu, menu); } else { menu(); }
}
function toucheDeCouverture(e) {
  if (toucheSansEffet(e)) { return; }
  e.preventDefault();
  e.stopImmediatePropagation();
  commencer('');
}
$('commencer').addEventListener('click', function (e) { e.stopPropagation(); commencer(''); });
$('lecteur').addEventListener('click', function (e) { e.stopPropagation(); commencer('lecteur'); });
$('muet').addEventListener('click', function (e) { e.stopPropagation(); commencer('muet'); });
$('refaire').addEventListener('click', function (e) { e.stopPropagation(); commencer('refaire'); });
$('refaire').hidden = !dejaRegle();
$('muet').hidden = !(dejaRegle() && !reglage('jeu-voix') && lire('jeu-mode', '') !== 'lecteur');
$('couverture').addEventListener('click', function () { commencer(''); });

// ---------------------------------------------------------------------
// MENUS
// ---------------------------------------------------------------------
// En combat, l'animation, le dé et les boutons tiennent ensemble à l'écran (classe « scene », index.html).
// lieu : l'image n'est qu'un décor ; très agrandi, le texte passe avant elle.
function miseEnScene(oui, lieu) {
  $('ecran').classList.toggle('scene', oui);
  $('ecran').classList.toggle('lieu', !!lieu);
  $('ecran').classList.remove('sans-image', 'portes');
  $('ecran').parentNode.classList.toggle('en-scene', oui);
}

function montrerMenu(e, options) {
  miseEnScene(false);
  if (!e.signes) { Sons.ambiance(false); }
  $('compteurs').hidden = true;
  $('cadre').hidden = true;
  $('outils').hidden = true;
  Animation.arreter();
  e.direTitre = e.direTitre !== false;
  afficher(e, options);
}

function menu() {
  Musique.arreter();
  dernierEcran = menu;
  partie = null;
  var sauvegarde = lirePartie();
  var choix = [];
  if (sauvegarde) { choix.push({ texte: 'menu.reprendre', agir: function () { reprendre(sauvegarde); } }); }
  choix.push(
    { texte: 'menu.nouvelle', agir: demarrer },
    { texte: 'menu.histoire', agir: function () { if (reglage('musique')) { Musique.jouer(); } histoire(0); } },
    { texte: 'menu.carnet', agir: carnet },
    { texte: 'menu.regles', agir: function () { regles(menu); } },
    { texte: 'menu.reglages', agir: reglages }
  );
  montrerMenu({ titre: 'titre.accueil', lignes: ['menu.bienvenue'], choix: choix });
}

// Une partie en cours n'est jamais effacée sans demander.
function demarrer() { if (lirePartie()) { confirmer(); } else { nouvelle(); } }

function confirmer() {
  montrerMenu({ titre: 'menu.nouvelle', lignes: ['menu.ecraser'], choix: [
    { texte: 'menu.confirmer', agir: nouvelle }, { texte: 'choix.retour', agir: menu }
  ] });
}

function histoire(i) {
  var p = HISTOIRE[i], choix = [];
  if (i + 1 < HISTOIRE.length) { choix.push({ texte: 'choix.suivant', agir: function () { histoire(i + 1); } }); }
  else { choix.push({ texte: 'menu.nouvelle', agir: demarrer }); }
  if (i) { choix.push({ texte: 'choix.retour', agir: function () { histoire(i - 1); } }); }
  choix.push({ texte: 'choix.menu', agir: menu });
  montrerMenu({ titre: 'titre.histoire', direTitre: i === 0, choix: choix,
    lignes: [{ paragraphes: [(i + 1) + '. ' + p.titre].concat(p.texte), voix: '../essais/voix/histoire-' + (i + 1) + '.mp3' }] });
}

function regles(retour, creature) {
  var id = creature || 'squelette';
  montrerMenu({ titre: 'titre.regles',
    lignes: ['regle.1', { signe: 'bondir', creature: id }, 'apprendre.bondir', { signe: 'proteger', creature: id }, 'apprendre.proteger',
      { signe: 'tourner', creature: id }, 'apprendre.tourner', 'regle.2', 'regle.3', 'regle.4', 'regle.5'],
    choix: [{ texte: retour === menu ? 'choix.menu' : 'choix.continuer', agir: retour }] });
}

function carnet() {
  var c = lireCarnet(), lignes = [];
  if (!c.infos.length && !c.fins.length) { lignes.push('carnet.vide'); }
  else {
    lignes.push('carnet.infos.' + c.infos.length);
    c.infos.forEach(function (i) { lignes.push('info.' + i + '.titre'); });
    lignes.push('carnet.fins.' + c.fins.length);
    c.fins.forEach(function (f) { lignes.push('titre.fin.' + f); });
    lignes.push(c.infos.length === 12 && c.fins.length === FINS.length ? 'carnet.complet' : 'carnet.autres');
  }
  montrerMenu({ titre: 'titre.carnet', lignes: lignes, choix: [{ texte: 'choix.menu', agir: menu }] });
}

function reglages(focus) {
  var retour = dernierEcran || menu;
  var choix = listeDesReglages().map(function (r, i) {
    return { texte: [r.texte, r.lire()], agir: function () { r.suivant(); if (r.essai) { r.essai(); } reglages(i); } };
  });
  choix.push({ texte: 'reglage.refaire', agir: function () { parcours(montrerMenu, function () { retour(); }); } });
  choix.push({ texte: 'choix.retour', agir: function () { retour(); } });
  montrerMenu({ titre: 'titre.reglages', lignes: [], choix: choix }, typeof focus === 'number' ? { focus: focus } : {});
}

// ---------------------------------------------------------------------
// LA PARTIE
// ---------------------------------------------------------------------
function graine() {
  var g = parseInt(new URLSearchParams(location.search).get('graine'), 10);
  return isNaN(g) ? Math.floor(Math.random() * 4294967296) : g;
}

function nouvelle() {
  var c = lireCarnet();
  partie = nouvellePartie({ graine: graine(), connus: c.infos, lieuxVus: c.lieux });
  secondes = 0;
  dernierAppui = Date.now();
  compterPartie();
  garderPartie(partie, secondes);
  jouer();
  if (navigator.serviceWorker && navigator.serviceWorker.controller) { navigator.serviceWorker.controller.postMessage('garder-les-voix'); }
}

function reprendre(s) {
  partie = s.partie;
  partie.ecran.evenements = [];
  secondes = s.secondes || 0;
  dernierAppui = Date.now();
  jouer(true);
}

function choisir(id) {
  var maintenant = Date.now();
  secondes += Math.min(120, (maintenant - dernierAppui) / 1000);
  dernierAppui = maintenant;
  if (partie.etape === 'fin') { bilan(); return; }
  partie = agir(partie, id);
  completerCarnet(partie);
  // Une partie finie n'est plus à reprendre.
  if (partie.fin) { effacerPartie(); } else { garderPartie(partie, secondes); }
  // Premier combat du joueur : les règles d'abord, une seule fois (et de nouveau quand elles changent).
  if (partie.combat && lire('jeu-regles-vues-3', 'non') === 'non') {
    ecrire('jeu-regles-vues-3', 'oui');
    regles(jouer, partie.combat.creature);
    return;
  }
  jouer();
}

// PHASES : l'animation qui correspond à chaque événement, et le moment du choc (en secondes).
var PHASES = { arrivee: ['arrivee', 0], touche: ['touche', 0.3], recu: ['recu', 0.55], parade: ['parade', 0.55], brise: ['brise', 0.55], evite: ['evite', 0.55], rate: ['rate', 0.3], mort: ['mort', 0.3], 'mort-heros': ['recu', 0.55] };
var VIBRATIONS = { recu: [200], touche: [40], mort: [80, 60, 80], 'mort-heros': [500], choc: [150], brise: [60, 40, 120], amulette: [40, 40, 40, 40, 200], 'chance-reussie': [30, 40, 30], decouverte: [30], signal: [40, 200, 40, 200, 40, 600, 40, 200, 40], liberation: [80, 60, 40, 40, 120], arrestation: [60, 80, 60, 80, 200] };

function jouer(sansDes) {
  dernierEcran = function () { jouer(true); };
  if (partie.fin || partie.etape === 'antichambre') { Sons.ambiance(false); if (reglage('musique')) { Musique.jouer(); } }
  else { Musique.arreter(); Sons.ambiance(true); }
  var e = partie.ecran, k = partie.combat;
  // Celle dont parlent les phrases : dans un combat, ou celle qu'on vient de quitter.
  var id = creatureEnScene(partie, e.evenements) || partie.rencontres[partie.rencontres.length - 1];
  $('outils').hidden = false;
  afficher({
    titre: e.titre,
    lignes: e.lignes.map(function (l) { return typeof l === 'string' ? accorder(l, id) : l; }),
    choix: e.choix.map(function (c) { return { texte: c.texte, agir: function () { choisir(c.id); } }; }),
    des: sansDes === true ? [] : e.des,
    evenements: sansDes === true ? [] : e.evenements,
    signe: e.signe,
    creature: k ? k.creature : null,
    direTitre: /^(lieu|titre\.(fin|mort|antichambre|acte2|arrestation|liberation))/.test(e.titre)
  }, { apresDes: function () { compteurs(); return image(sansDes === true ? [] : e.evenements); } });
  if (e.des.length && sansDes !== true) { /* les compteurs changent quand les dés s'arrêtent */ } else { compteurs(); }
}

function compteurs() {
  if (!partie) { return; }
  var k = partie.combat, h = partie.heros;
  $('compteurs').hidden = false;
  $('compteur-creature').hidden = !k;
  if (k) {
    $('nom-creature').textContent = CREATURES[k.creature].textes.nom;
    $('vie-creature').textContent = k.vie;
  }
  $('vie-heros').textContent = h.vie;
  $('extra-heros').textContent = 'Karma ' + h.karma + '\nChance ' + h.chance + '\nBouclier ' + h.bouclier;
}

var DECOR = 'images/commun/decor.webp';
// Deux portes, ou deux passages gardés : les deux côtés sont identiques, l'image ne donne aucun indice.
var CHOIX_DE_PORTE = { 'titre.portes': 'images/lieux/deux-portes.webp', 'titre.gardiens': 'images/lieux/passage-garde.webp' };
$('illustration').addEventListener('load', function () { $('cadre').classList.remove('charge'); });
// Les fins illustrées. Quand le nombre de compagnons libérés varie, l'image ne les montre pas.
var FINS_ILLUSTREES = {
  'titre.fin.delivree': 'images/fins/legia-delivree.webp', 'titre.fin.verite': 'images/fins/verite.webp',
  'titre.fin.compagnon': 'images/fins/compagnon.webp', 'titre.fin.sans-preuve': 'images/fins/sans-preuve.webp',
  'titre.fin.marche': 'images/fins/marche.webp', 'titre.mort': 'images/fins/mort.webp'
};
// Sous la grille : la messe, puis l'arrestation une fois les preuves glissées.
var GRILLE = 'titre.arrestation', DESSIN_GRILLE = 'images/lieux/grille.webp', DESSIN_ARRESTATION = 'images/lieux/arrestation.webp';
// Dans un lieu, son dessin, champ « image » de sa fiche. Une action réussie peut en montrer un autre
// (le cierge allumé). Sans dessin, ou ailleurs que dans un lieu : le décor des catacombes.
function decorDuLieu() {
  if (FINS_ILLUSTREES[partie.ecran.titre]) { return FINS_ILLUSTREES[partie.ecran.titre]; }
  if (partie.ecran.titre === GRILLE) { return partie.arrete ? DESSIN_ARRESTATION : DESSIN_GRILLE; }
  if (CHOIX_DE_PORTE[partie.ecran.titre]) { return CHOIX_DE_PORTE[partie.ecran.titre]; }
  var lieu = LIEUX[partie.lieu], resultat = partie.ecran.titre === 'titre.resultat';
  if (!lieu || !(resultat || /^lieu\./.test(partie.ecran.titre))) { return DECOR; }
  var a = resultat && lieu.choix.filter(function (x) {
    return x.id === partie.action && partie.ecran.lignes.indexOf('lieu.' + lieu.id + '.' + x.id + '.reussite') >= 0;
  })[0];
  return (a && a.reussite.image) || lieu.image || DECOR;
}
function image(evenements) {
  var id = creatureEnScene(partie, evenements);
  // Hors combat, dans un lieu : son dessin ou le décor des catacombes, pour que le dé roule aussi sur une image.
  // Après une fuite aussi : la créature a disparu, le dé reste posé sur le décor.
  var fuite = evenements.some(function (ev) { return ev.nom === 'fuite'; });
  if (!id && reglage('illustrations') && (fuite || partie.ecran.titre in FINS_ILLUSTREES || /^(lieu\.|titre\.(portes|gardiens|resultat|piste|arrestation|liberation))/.test(partie.ecran.titre))) {
    Animation.arreter();
    $('cadre').hidden = false; $('cadre').classList.remove('grand');
    $('toile').hidden = true; $('illustration').hidden = false; $('illustration').className = '';
    var dessin = fuite ? DECOR : decorDuLieu();
    if ($('illustration').getAttribute('src') !== dessin) { $('illustration').src = dessin; }
    $('cadre').classList.toggle('charge', !$('illustration').complete || !$('illustration').naturalWidth);
    miseEnScene(true, !fuite);   // même hauteur d'image avant et après la fuite : le dé ne bouge pas
    $('ecran').classList.toggle('portes', partie.ecran.titre in CHOIX_DE_PORTE || partie.ecran.titre in FINS_ILLUSTREES);
    evenements.forEach(function (ev) { if (VIBRATIONS[ev.nom]) { vibrer(VIBRATIONS[ev.nom]); } });
    return { retard: 0 };
  }
  if (!id || !reglage('illustrations')) { $('cadre').hidden = true; miseEnScene(false); $('ecran').classList.add('sans-image'); Animation.arreter(); return { retard: 0 }; }
  $('cadre').classList.remove('charge');
  var fiche = CREATURES[id], phase = null;
  evenements.forEach(function (ev) { phase = PHASES[ev.nom] || phase; if (VIBRATIONS[ev.nom]) { vibrer(VIBRATIONS[ev.nom]); } });
  $('cadre').hidden = false;
  miseEnScene(true);
  $('toile').hidden = !fiche.animation;
  $('illustration').hidden = !!fiche.animation;
  // Dessin entier à l'arrivée et à la fin, pour voir ce qui reste au sol ; recadré pendant le combat.
  $('cadre').classList.toggle('grand', !!(partie.combat && partie.combat.phase === 'arrivee') || !!(phase && phase[0] === 'mort'));
  var bouge = reglage('jeu-mouvements') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fiche.animation) {
    Animation.reduire(!bouge);
    Animation.equiper(partie.heros.epee, partie.heros.bouclier > 0);
    Animation.installer($('toile'), id, fiche.animation).then(function (prete) { if (prete && partie && !$('cadre').hidden) { Animation.jouer(phase && phase[0]); } }, function () {
      // Calques illisibles : l'illustration fixe prend le relais.
      $('toile').hidden = true; $('illustration').hidden = false; $('illustration').src = fiche.image;
    });
    return { retard: phase && bouge ? phase[1] : 0 };
  }
  Animation.arreter();
  if ($('illustration').getAttribute('src') !== fiche.image) { $('illustration').src = fiche.image; }
  $('illustration').className = '';
  if (phase && bouge) { void $('illustration').offsetWidth; $('illustration').className = 'phase-' + phase[0]; }
  else if (phase && phase[0] === 'mort') { $('illustration').className = 'phase-mort'; }
  return { retard: 0 };
}

function vibrer(motif) { if (navigator.vibrate && reglage('vibrations')) { try { navigator.vibrate(motif); } catch (e) { /* refusé */ } } }

// ---------------------------------------------------------------------
// FIN DE PARTIE : bilan, carnet, avis
// ---------------------------------------------------------------------
function bilan() {
  var c = lireCarnet(), finie = partie, duree = secondes;
  Musique.arreter();
  dernierEcran = menu;
  function suite(avis) {
    var choix = [{ texte: 'choix.rejouer', agir: nouvelle }];
    if (avis) { choix.push({ texte: 'choix.avis', agir: function () { avisFinal(finie, duree); } }); }
    choix.push({ texte: 'menu.carnet', agir: carnet }, { texte: 'choix.menu', agir: menu });
    return choix;
  }
  montrerMenu({ titre: 'titre.bilan',
    lignes: ['carnet.infos.' + c.infos.length, 'carnet.fins.' + c.fins.length, c.infos.length === 12 && c.fins.length === FINS.length ? 'carnet.complet' : 'carnet.autres'],
    choix: suite(true) });
}

function avisFinal(finie, duree) {
  var choix = [1, 2, 3, 4, 5].map(function (n) {
    return { texte: 'avis.note.' + n, agir: function () {
      envoyerAvis(n, finie, duree).then(function (ok) {
        montrerMenu({ titre: 'titre.avis', direTitre: false, lignes: [ok ? 'avis.merci' : 'avis.echec'],
          choix: [{ texte: 'choix.rejouer', agir: nouvelle }, { texte: 'choix.menu', agir: menu }] });
      });
    } };
  });
  choix.push({ texte: 'avis.non', agir: menu });
  montrerMenu({ titre: 'titre.avis', lignes: ['avis.question'], choix: choix });
}

// ---------------------------------------------------------------------
// COMMANDES TOUJOURS DISPONIBLES
// ---------------------------------------------------------------------
function revenir() { jouer(true); }
function point() {
  if (!partie) { return; }
  montrerMenu({ titre: 'titre.point', signes: true, lignes: faireLePoint(partie), choix: [{ texte: 'choix.continuer', agir: revenir }] });
}
function reglesEnJeu() { if (partie) { regles(revenir, partie.combat ? partie.combat.creature : null); } }

[['repeter', 'outil.repeter', repeter], ['faire-le-point', 'outil.point', point], ['voir-regles', 'outil.regles', reglesEnJeu], ['voir-menu', 'outil.menu', menu]]
  .forEach(function (x) { $(x[0]).addEventListener('click', function (ev) { appuyer($(x[0]), x[1], x[2], ev.detail === 0); }); });

function boutons() {
  return Array.prototype.filter.call(document.querySelectorAll('#ecran button'), function (b) { return b.offsetParent !== null; });
}

document.addEventListener('keydown', function (e) {
  if ($('ecran').hidden || enAttente() || e.ctrlKey || e.metaKey || e.altKey) { return; }
  var touche = e.key.toLowerCase();
  if (touche === 'r') { e.preventDefault(); repeter(); return; }
  if (touche === 'p' && partie && !$('outils').hidden) { e.preventDefault(); point(); return; }
  if (touche === 'o' && !parcoursEnCours()) { e.preventDefault(); reglages(); return; }
  if (touche === 'escape') { e.preventDefault(); seTaire(); return; }
  if (/^[1-9]$/.test(e.key)) {
    var b = $('choix').querySelectorAll('button')[parseInt(e.key, 10) - 1];
    if (b) { e.preventDefault(); b.click(); }
    return;
  }
  if (['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].indexOf(e.key) < 0) { return; }
  var liste = boutons(), sens = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
  if (!liste.length) { return; }
  e.preventDefault();
  var i = liste.indexOf(document.activeElement);
  var suivant = i < 0 ? (sens > 0 ? 0 : liste.length - 1) : (i + sens + liste.length) % liste.length;
  liste[suivant].focus();
  if (liste[suivant].dataset.dire) { annoncer(liste[suivant].dataset.dire.split(',')); }
});

// La page passe en arrière-plan : la voix se tait.
document.addEventListener('visibilitychange', function () { if (document.hidden) { seTaire(); } });
