/**
 * sw.js — Service worker du jeu : il s'installe et se joue hors ligne.
 *
 * Les pages et le programme viennent toujours du réseau quand il est là : Simon teste la
 * dernière version. Les voix, plus lourdes, sont lues depuis l'appareil si elles y sont,
 * et mises à jour en arrière-plan. Elles sont toutes gardées après le début d'une partie.
 *
 * Ajouter ici tout nouveau fichier du jeu, sauf les voix : un test le vérifie (npm test).
 */
var CACHE = 'jeu-v18';
var FICHIERS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './contenu/creatures/blanc-moussi.js',
  './contenu/creatures/demon.js',
  './contenu/creatures/farfadet.js',
  './contenu/creatures/index.js',
  './contenu/creatures/loup-garou.js',
  './contenu/creatures/macralle.js',
  './contenu/creatures/squelette.js',
  './contenu/informations.js',
  './contenu/lieux/acte1.js',
  './contenu/lieux/acte2.js',
  './contenu/lieux/index.js',
  './contenu/textes.js',
  './images/blanc-moussi.jpg',
  './images/blanc-moussi/bras.webp',
  './images/blanc-moussi/corps.webp',
  './images/blanc-moussi/feux.webp',
  './images/blanc-moussi/volute.webp',
  './images/commun/bouclier.webp',
  './images/commun/decor.webp',
  './images/commun/epee.webp',
  './images/demon/aile-droite.webp',
  './images/demon/aile-gauche.webp',
  './images/demon/bras.webp',
  './images/demon/corps.webp',
  './images/demon/decor.webp',
  './images/farfadet.jpg',
  './images/farfadet/bras.webp',
  './images/farfadet/corps.webp',
  './images/fins/compagnon.webp',
  './images/fins/legia-delivree.webp',
  './images/fins/marche.webp',
  './images/fins/mort.webp',
  './images/fins/sans-preuve.webp',
  './images/fins/verite.webp',
  './images/lieux/arrestation.webp',
  './images/lieux/cellule.webp',
  './images/lieux/chapelle.webp',
  './images/lieux/chapelle-cierge.webp',
  './images/lieux/cloches.webp',
  './images/lieux/deux-portes.webp',
  './images/lieux/dortoir.webp',
  './images/lieux/grille.webp',
  './images/lieux/hospice.webp',
  './images/lieux/offrandes.webp',
  './images/lieux/ossuaire.webp',
  './images/lieux/passage-garde.webp',
  './images/lieux/puits.webp',
  './images/loup-garou/bras.webp',
  './images/loup-garou/corps.webp',
  './images/macralle.jpg',
  './images/macralle/bras.webp',
  './images/macralle/corps.webp',
  './images/squelette/bras.webp',
  './images/squelette/corps.webp',
  './images/squelette/ecu.webp',
  './images/titre/cathedrale.webp',
  './interface/animation.js',
  './interface/avis.js',
  './interface/bruits.js',
  './interface/ecran.js',
  './interface/entree.js',
  './interface/memoire.js',
  './interface/principal.js',
  './interface/reglages.js',
  './interface/sons-creatures.js',
  './moteur/combat.js',
  './moteur/hasard.js',
  './moteur/outils.js',
  './moteur/partie.js',
  './sons/commun/bondir.mp3',
  './sons/commun/mort.mp3',
  './sons/commun/parade.mp3',
  './sons/commun/proteger.mp3',
  './sons/commun/tourner.mp3',
  './sons/loup-garou/attaque.mp3',
  './sons/macralle/victoire.mp3',
  '../polices/polices.css',
  '../polices/luciole.woff2',
  '../polices/luciole-grasse.woff2',
  '../polices/manufacturing-consent.woff2',
  '../essais/audio.js',
  '../essais/sons.js',
  '../essais/musique.js',
  '../essais/voix.js',
  '../essais/des3d.js',
  '../essais/combats/interface/histoire.js',
  '../essais/combats/interface/reglages.js',
  '../essais/combats/interface/signes-sonores.js',
  '../essais/combats/interface/adresse-collecte.js',
  '../essais/images/squelette.jpg',
  '../essais/images/loup-garou.jpg',
  '../essais/images/demon.jpg',
  '../essais/sons/cri-monstre.mp3',
  '../essais/sons/cri-heros.mp3',
  '../essais/sons/victoire-monstre.mp3',
  '../essais/icones/icone-192.png',
  '../essais/icones/icone-512.png',
  '../essais/icones/icone-masquable-512.png',
  '../essais/icones/icone-apple-180.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: 'no-cache' }); })); }).then(function () { return self.skipWaiting(); }));
});

// Seuls les anciens caches du jeu sont effacés : ceux de l'essai des combats ne sont pas à nous.
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (noms) {
    return Promise.all(noms.filter(function (n) { return n.indexOf('jeu-') === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

// « no-cache » : demander au site si le fichier a changé. Sans cela, le navigateur garde l'ancienne
// version 10 minutes après une mise en ligne (réglage de GitHub Pages).
function duReseau(requete) {
  return fetch(requete, { cache: 'no-cache' }).then(function (reponse) {
    if (reponse.ok) { var copie = reponse.clone(); caches.open(CACHE).then(function (c) { c.put(requete, copie); }); }
    return reponse;
  });
}

self.addEventListener('fetch', function (e) {
  var adresse = new URL(e.request.url);
  if (e.request.method !== 'GET' || adresse.origin !== self.location.origin) { return; }
  if (/\/voix\/.*\.mp3$/.test(adresse.pathname)) {
    e.respondWith(caches.match(e.request).then(function (gardee) {
      var fraiche = duReseau(e.request);
      if (gardee) { fraiche.catch(function () { /* hors ligne */ }); return gardee; }
      return fraiche;
    }));
    return;
  }
  e.respondWith(duReseau(e.request).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});

// Le jeu le demande au début d'une partie : garder toutes les voix, une par une, sans presser le réseau.
self.addEventListener('message', function (e) {
  if (e.data !== 'garder-les-voix') { return; }
  e.waitUntil(caches.open(CACHE).then(async function (c) {
    var noms = Object.keys(await (await fetch('./voix/textes.json')).json()).map(function (id) { return './voix/' + id + '.mp3'; });
    for (var i = 1; i <= 5; i += 1) { noms.push('../essais/voix/histoire-' + i + '.mp3'); }
    for (var n of noms) { if (!await c.match(n)) { await c.add(n).catch(function () { /* la prochaine fois */ }); } }
  }).catch(function () { /* hors ligne */ }));
});
