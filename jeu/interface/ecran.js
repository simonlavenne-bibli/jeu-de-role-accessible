/**
 * ecran.js — Affiche un écran, le fait entendre et attend un choix. Tout le jeu passe par ici :
 * menus, réglages, lieux et combats ont la même forme, donc la même accessibilité.
 *
 *   afficher({
 *     titre: 'menu…',                  identifiant de phrase
 *     lignes: ['depart.1', ['reglage.voix', 'etat.oui'], { son, cote }, { signe, creature }, { paragraphes, voix }],
 *     choix: [{ texte: 'choix.x' ou ['reglage.voix', 'etat.oui'], agir: function,
 *               apercu: { taille: '150' } ou { couleurs: 'jaune-sur-noir' } }],   bouton montré tel qu'il sera
 *     des: [4], evenements: […], signe: 'bondir', creature: 'macralle'
 *   })
 *
 * Deux façons d'écouter : la voix du jeu (jeu/voix/), ou le lecteur d'écran du joueur
 * quand la voix du jeu est coupée. Jamais les deux.
 */
import { texte } from '../contenu/textes.js';
import { tirerVariante } from '../../essais/combats/interface/signes-sonores.js';
import { jouerSigne, taireSigne, chargerSons } from './sons-creatures.js';
import { jouerBruit, jouerEvenement } from './bruits.js';
import { reglage, peutLancer, lancerAuto } from './reglages.js';
import { lire } from './memoire.js';

var DELAI_LECTEUR = 1300;   // laisse le lecteur d'écran dire « Écoute » avant le son
var LECTURES_DES_CHOIX = 2; // les mêmes choix ne sont lus d'office que deux fois

var el = {};
['ecran', 'titre', 'recit', 'choix', 'tapis', 'roule', 'lancer-de', 'compteurs'].forEach(function (id) { el[id] = document.getElementById(id); });

var actuel = null;       // l'écran affiché
var numero = 0;          // change à chaque écran : ce qui parlait encore se tait
var visee = null;        // bouton déjà touché une fois (toucher deux fois pour choisir)
var dejaLus = {};
var variante = null;     // le son de la créature, identique à la réécoute
var occupe = false;      // les dés roulent

function estTexte(l) { return typeof l === 'string' || Array.isArray(l); }
function phrase(t) { return Array.isArray(t) ? t.map(texte).join('\u00a0: ') : texte(t); }
function attendre(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function fichier(id) { return 'voix/' + id + '.mp3'; }
function avecVoix() { return reglage('jeu-voix'); }

// À appeler pendant un appui : iPhone n'autorise le son qu'à ce moment-là.
export function debloquer() { Voix.preparer(); Sons.preparer(); chargerSons(); }

// Dit une suite de phrases ; s'arrête dès que l'écran change ou qu'une autre lecture commence.
async function dire(ids, moi) {
  for (var i = 0; i < ids.length; i += 1) {
    if (moi !== numero) { return; }
    if (i + 1 < ids.length) { Voix.precharger(fichier(ids[i + 1])); }
    await Voix.dire(fichier(ids[i]));
  }
}

async function direLignes(e, moi) {
  for (var i = 0; i < e.lignes.length; i += 1) {
    if (moi !== numero) { return; }
    var l = e.lignes[i], suivante = e.lignes[i + 1];
    if (estTexte(suivante)) { Voix.precharger(fichier([].concat(suivante)[0])); }
    if (estTexte(l)) { await dire([].concat(l), moi); }
    else if (l.voix) { await Voix.dire(l.voix); }
    else { await attendre(jouerLigneSonore(l)); }
  }
}
// Rend le temps (en ms) à laisser au son avant la phrase suivante.
function jouerLigneSonore(l) {
  if (l.signe) { return Math.max(1300, 200 + 1000 * jouerSigne(l.creature, l.signe, tirerVariante())); }
  jouerBruit(l.son, l.cote);
  return 1500;
}

async function lireChoix(e, moi, forcer) {
  var cle = e.choix.map(function (c) { return phrase(c.texte); }).join('|');
  if (!forcer && (dejaLus[cle] || 0) >= LECTURES_DES_CHOIX) { return; }
  dejaLus[cle] = (dejaLus[cle] || 0) + 1;
  var ids = [];
  e.choix.forEach(function (c, i) {
    if (e.choix.length > 1 && e.choix.length <= 12) { ids.push('numero.' + (i + 1)); }
    ids = ids.concat(c.texte);
  });
  await dire(ids, moi);
}

function sonDeLaCreature() {
  if (!actuel || !actuel.signe) { return 0; }
  return Math.max(1400, 200 + 1000 * jouerSigne(actuel.creature, actuel.signe, variante));
}

// Tout ce qui s'entend, dans l'ordre : événements, titre, récit, son à écouter, choix.
async function faireEntendre(e, moi, attente, forcer) {
  if (attente) { await attendre(attente); }
  if (moi !== numero) { return; }
  if (!avecVoix()) {
    if (e.signe) { await attendre(DELAI_LECTEUR); if (moi === numero) { sonDeLaCreature(); } }
    return;
  }
  if (e.direTitre) { await dire([].concat(e.titre), moi); }
  await direLignes(e, moi);
  if (moi !== numero) { return; }
  if (e.signe) { await attendre(150); if (moi !== numero) { return; } await attendre(sonDeLaCreature()); }
  if (moi === numero) { await lireChoix(e, moi, forcer); }
}

// Un bruit entre deux phrases : celle qui le situe et celle qui le décrit.
function bruitDecrit(lignes, i) { return !!(lignes[i] && lignes[i].son && estTexte(lignes[i - 1]) && estTexte(lignes[i + 1])); }

function ecrireLignes(e) {
  el.recit.textContent = '';
  e.lignes.forEach(function (l, i) {
    // Voix coupée : « À gauche. », son bruit et sa description forment un seul bouton, qui joue le bruit.
    if (!avecVoix() && bruitDecrit(e.lignes, i)) {
      var bruit = bouton(phrase(e.lignes[i - 1]) + ' ' + phrase(e.lignes[i + 1]), function () { jouerLigneSonore(l); }, null);
      bruit.className = 'son';
      el.recit.appendChild(bruit);
      return;
    }
    if (!avecVoix() && (bruitDecrit(e.lignes, i + 1) || bruitDecrit(e.lignes, i - 1))) { return; }
    // Voix coupée : la phrase qui explique un son de la créature est elle-même le bouton qui le joue.
    var son = e.lignes[i - 1];
    if (!avecVoix() && son && son.signe && estTexte(l)) {
      var b = bouton(phrase(l), function () { jouerLigneSonore(son); }, null);
      b.className = 'son';
      el.recit.appendChild(b);
      return;
    }
    var phrases = estTexte(l) ? [phrase(l)] : (l.paragraphes || []);
    phrases.forEach(function (t) { var p = document.createElement('p'); p.textContent = t; el.recit.appendChild(p); });
  });
}

function bouton(libelle, agir, ids) {
  var b = document.createElement('button');
  b.type = 'button';
  b.textContent = libelle;
  if (ids) { b.dataset.dire = [].concat(ids).join(','); }   // ce que la voix dit quand on parcourt les boutons
  b.addEventListener('click', function (ev) { appuyer(b, ids, agir, ev.detail === 0); });
  return b;
}

// Un appui : au toucher, si le joueur l'a demandé, le premier fait entendre et le second choisit.
// Au clavier, le choix est déjà annoncé quand on le parcourt : Entrée suffit.
export function appuyer(b, ids, agir, clavier) {
  if (occupe) { return; }
  debloquer();
  var deux = !clavier && avecVoix() && (reglage('jeu-double', 'non') || (actuel && actuel.deuxAppuis));
  if (deux && visee !== b && ids) { visee = b; b.focus(); annoncer(ids); return; }
  visee = null;
  agir();
}

// Dit un choix qu'on parcourt. Ce qui parlait se tait : le joueur garde la main.
export function annoncer(ids) {
  if (!avecVoix()) { return; }
  numero += 1;
  dire([].concat(ids), numero);
}

// Un bouton écrit à la taille, ou dans les couleurs, qu'il propose.
function montrerApercu(b, apercu) {
  if (apercu.couleurs) { b.setAttribute('data-couleurs', apercu.couleurs); }
  if (apercu.taille) {
    var actuelle = parseInt(document.documentElement.getAttribute('data-taille'), 10) || 100;
    b.style.fontSize = (1.2 * parseInt(apercu.taille, 10) / actuelle).toFixed(3) + 'rem';
  }
}

function ecrireChoix(e) {
  el.choix.textContent = '';
  // Voix coupée, sur l'écran des trois sons : chacun a déjà son bouton, « Écouter ses trois sons » ne sert plus.
  if (!avecVoix() && e.titre === 'titre.apprendre') { e.choix = e.choix.filter(function (c) { return c.texte !== 'choix.sons'; }); }
  e.choix.forEach(function (c, i) {
    var b = bouton((i + 1) + '. ' + phrase(c.texte), c.agir, c.texte);
    if (c.apercu) { montrerApercu(b, c.apercu); }
    el.choix.appendChild(b);
  });
  if (e.signe) { el.choix.appendChild(bouton((e.choix.length + 1) + '. ' + texte('choix.reecouter'), function () { numero += 1; Voix.taire(); sonDeLaCreature(); }, 'choix.reecouter')); }
  // Avec un lecteur d'écran, les sons d'un récit ont chacun leur bouton : ils ne couvrent pas la lecture.
  if (!avecVoix()) {
    e.lignes.forEach(function (l, i) {
      if (estTexte(l) || l.voix || l.signe || bruitDecrit(e.lignes, i)) { return; }   // les signes ont leur bouton dans le récit
      var avant = e.lignes[i - 1], repere = l.son && typeof avant === 'string' ? avant : e.lignes[i + 1];
      el.choix.appendChild(bouton('Écouter : ' + texte(repere), function () { jouerLigneSonore(l); }, null));
    });
  }
}

/**
 * options.apresDes()      appelé quand les dés sont arrêtés (compteurs, image) ; rend { retard, muets }
 * options.focus           rang du bouton qui garde le focus (réglages) ; seul lui est relu
 * options.voirLaFin       avec focus : garder aussi le dernier bouton à l'écran, s'il y a la place
 */
export function afficher(e, options) {
  var o = options || {};
  numero += 1;
  var moi = numero;
  Voix.taire();
  taireSigne();
  visee = null;
  actuel = e;
  e.des = e.des || [];
  e.evenements = e.evenements || [];
  if (e.signe) { variante = tirerVariante(); }
  el.titre.textContent = phrase(e.titre);
  document.title = phrase(e.titre) + ' — Les catacombes de Legia';
  // Le nom de la créature est déjà écrit avec ses points de vie.
  el.ecran.classList.toggle('sans-titre', /^creature\./.test(e.titre));
  ecrireLignes(e);
  ecrireChoix(e);
  ajusterImage();   // avant les dés : ils s'arrêtent en bas de l'image, qui ne doit plus bouger ensuite

  function montrer() {
    occupe = false;
    numero += 1;   // la page a pu se taire pendant que le dé attendait (téléphone verrouillé)
    moi = numero;
    el.ecran.classList.remove('roule');
    el.roule.hidden = true;
    var suite = o.apresDes ? o.apresDes() : null;
    ajusterImage();
    var attente = 0;
    e.evenements.forEach(function (ev) { attente = Math.max(attente, jouerEvenement(ev, suite ? suite.retard : 0)); });
    if (o.focus !== undefined) {
      var b = el.choix.querySelectorAll('button')[o.focus];
      if (o.voirLaFin) { el.choix.lastElementChild.scrollIntoView({ block: 'nearest' }); }
      if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); }
      annoncer(e.choix[o.focus].texte);
      return;
    }
    window.scrollTo(0, 0);
    el.recit.focus({ preventScroll: true });
    if (window.Sons && avecVoix() && e.signe) { Sons.attenuer(4000); }
    faireEntendre(e, moi, attente, false);
  }

  if (e.des.length && reglage('des')) {
    // Les dés roulent d'abord ; le récit et les choix n'apparaissent qu'ensuite.
    occupe = true;
    el.tapis.hidden = false;
    window.scrollTo(0, 0);
    if (deLanceParLeJoueur(e)) { attendreLeLancer(e, moi, rouler); } else { rouler(); }
    return;
  }
  el.tapis.hidden = true;
  montrer();

  function rouler(geste) {
    var grand = el.tapis.classList.contains('grand');
    el.ecran.classList.add('roule');
    el.roule.textContent = 'Les dés roulent…';
    el.roule.hidden = false;
    el.roule.focus({ preventScroll: true });
    // Sur une image, le dé s'arrête contre un bord, pour la laisser voir.
    Des3D.lancer(el.tapis, e.des, { bord: el.ecran.classList.contains('scene'), geste: geste, cible: grand ? hauteurImage() : 0 })
      .then(function () { el.tapis.classList.remove('grand'); if (actuel === e) { montrer(); } });
  }
}

// Si le texte et les boutons dépassent un peu de l'écran, l'image se réduit juste assez pour les montrer en
// entier, sans descendre sous 24 % de la hauteur (22 % dans un lieu, où le décor n'apprend rien ; 16 % devant deux portes et à la fin, qui ont le plus de texte). Au-delà (texte très agrandi), la page défile.
function ajusterImage() {
  el.ecran.style.removeProperty('--haut-scene');
  if (!el.ecran.classList.contains('scene') || !matchMedia('(max-aspect-ratio: 1/1)').matches) { return; }
  var trop = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  if (trop <= 0) { return; }
  var image = document.getElementById('plateau').offsetHeight;
  var part = el.ecran.classList.contains('portes') ? 0.16 : el.ecran.classList.contains('lieu') ? 0.22 : 0.24;
  el.ecran.style.setProperty('--haut-scene', Math.min(image, Math.max(Math.round(document.documentElement.clientHeight * part), image - trop - 1)) + 'px');
}
window.addEventListener('resize', function () { if (!occupe) { ajusterImage(); } });

function hauteurImage() { return document.getElementById('cadre').offsetHeight; }

// Qui joue avec l'écran lance lui-même les dés du héros, sauf s'il a choisi le lancer automatique.
function deLanceParLeJoueur(e) {
  return el.ecran.classList.contains('scene') && peutLancer() && !lancerAuto() &&
    !e.lignes.some(function (l) { return typeof l === 'string' && l.indexOf('de.creature.') === 0; });
}

// Le dé attend. Il est lui-même le bouton « Lancer le dé », posé sur lui et transparent : on le fait glisser,
// on appuie dessus, ou on le lance au clavier. Le résultat reste caché, y compris pour un lecteur d'écran.
function attendreLeLancer(e, moi, rouler) {
  var b = el['lancer-de'], attente;
  el.ecran.classList.add('attend-de');
  el.roule.textContent = 'Fais glisser le dé, ou appuie dessus.';
  el.roule.hidden = false;
  b.hidden = false;
  // Sur un téléphone tenu droit, le dé attend en bas de l'écran, sous le pouce, et traverse tout l'écran.
  var grand = matchMedia('(max-aspect-ratio: 1/1)').matches;
  el.tapis.classList.toggle('grand', grand);
  attente = Des3D.attendre(el.tapis, e.des.length, { cible: grand ? hauteurImage() : 0, bouton: b });
  b.onclick = function () { debloquer(); attente.lancer(); };
  b.focus({ preventScroll: true });
  if (avecVoix() && (dejaLus['choix.lancer'] || 0) < LECTURES_DES_CHOIX) {
    dejaLus['choix.lancer'] = (dejaLus['choix.lancer'] || 0) + 1;
    dire(['choix.lancer'], moi);
  }
  attente.geste.then(function (geste) {
    numero += 1;
    Voix.taire();
    b.hidden = true;
    el.ecran.classList.remove('attend-de');
    rouler(geste);
  });
}

// Redit tout l'écran, choix compris.
export function repeter() {
  if (!actuel || occupe) { return; }
  numero += 1;
  Voix.taire();
  if (!avecVoix()) { document.getElementById('repeter').focus(); setTimeout(function () { el.recit.focus(); }, 50); }
  else { el.recit.focus({ preventScroll: true }); }
  faireEntendre(actuel, numero, 0, true);
}

export function enAttente() { return occupe; }
export function seTaire() { numero += 1; Voix.taire(); }
