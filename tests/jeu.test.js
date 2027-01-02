/**
 * Tests du jeu, sans navigateur : « npm test ».
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { jouerPartie } from './robot-jeu.js';
import { nouvellePartie, agir, faireLePoint, compter, nombreLiberes, creatureEnScene } from '../jeu/moteur/partie.js';
import { VIE_MAX, KARMA_MAX } from '../jeu/moteur/outils.js';
import { TEXTES, texte, accorder } from '../jeu/contenu/textes.js';
import { CREATURES } from '../jeu/contenu/creatures/index.js';
import { LIEUX } from '../jeu/contenu/lieux/index.js';
import { INFORMATIONS } from '../jeu/contenu/informations.js';

var N = 1000;
var parties = [];
for (var g = 1; g <= N; g += 1) { parties.push(jouerPartie({ graine: g, choisir: g % 2 ? 'joueur' : 'hasard', garder: true })); }

test('1 000 parties se terminent, et chaque écran a ses phrases et ses choix', function () {
  parties.forEach(function (r, i) {
    r.parties.forEach(function (p) {
      var e = p.ecran, cas = 'graine ' + (i + 1) + ', ' + e.titre;
      texte(e.titre);
      assert.ok(e.lignes.length, cas);
      e.lignes.forEach(function (l) { if (typeof l === 'string') { texte(l); } else { assert.ok(l.son || l.signe, cas); } });
      assert.ok(e.choix.length >= 1 && e.choix.length <= 4, cas + ' : ' + e.choix.length + ' choix');
      e.choix.forEach(function (c) { texte(c.texte); });
      faireLePoint(p).forEach(texte);
      assert.ok(p.heros.vie >= 0 && p.heros.vie <= VIE_MAX, cas);
      assert.ok(p.heros.karma >= 0 && p.heros.karma <= KARMA_MAX, cas);
      assert.ok(p.heros.chance >= 0, cas);
    });
    if (r.partie.fin !== 'mort') { assert.equal(r.partie.lieux.length, 4); }
    assert.equal(new Set(r.partie.infos).size, r.partie.infos.length);
  });
});

test('chaque lieu, chaque créature, chaque information et chaque fin se rencontrent', function () {
  var vus = { lieux: {}, creatures: {}, infos: {}, fins: {} };
  parties.forEach(function (r) {
    r.partie.lieux.forEach(function (x) { vus.lieux[x] = 1; });
    r.partie.infos.forEach(function (x) { vus.infos[x] = 1; });
    vus.fins[r.partie.fin] = 1;
    r.parties.forEach(function (p) { if (p.combat) { vus.creatures[p.combat.creature] = 1; } });
  });
  // « Sans preuve » est rare : moins d'une partie sur 500. On la cherche dans plus de parties.
  for (var g = N + 1; g <= 3 * N; g += 1) { vus.fins[jouerPartie({ graine: g, choisir: g % 2 ? 'joueur' : 'hasard' }).partie.fin] = 1; }
  assert.deepEqual(Object.keys(vus.lieux).sort(), Object.keys(LIEUX).sort());
  assert.deepEqual(Object.keys(vus.creatures).sort(), Object.keys(CREATURES).sort());
  assert.deepEqual(Object.keys(vus.infos).sort(), Object.keys(INFORMATIONS).sort());
  assert.deepEqual(Object.keys(vus.fins).sort(), ['compagnon', 'delivree', 'marche', 'mort', 'sans-preuve', 'verite']);
});

test('le couloir : avec 1, l\'obscurité avale le héros ; avec 2 ou plus, il apprend pourquoi on ne revient pas', function () {
  var vus = { avale: 0, sauf: 0 };
  assert.ok(texte('choix.observer').includes('Il faut 2 ou plus'));
  parties.forEach(function (r) {
    var p = r.parties[2], avale = p.ecran.des[0] === 1;
    assert.deepEqual(r.actions.slice(0, 2), ['continuer', 'observer']);
    assert.equal(p.etape, avale ? 'mort' : 'portes');
    assert.equal(p.ecran.lignes.includes('couloir.avale'), avale);
    assert.equal(p.ecran.lignes.includes('couloir.2'), !avale);
    if (avale) { assert.equal(r.partie.fin, 'mort'); assert.equal(r.partie.lieux.length, 0); }
    vus[avale ? 'avale' : 'sauf'] += 1;
  });
  assert.ok(vus.avale > N / 8 && vus.avale < N / 5, JSON.stringify(vus));
});

test('l\'arrestation : trois preuves la déclenchent, une seule fois, avant la libération', function () {
  var vues = 0;
  parties.forEach(function (r) {
    var scenes = r.parties.filter(function (p) { return p.etape === 'grille'; });
    scenes.forEach(function (p) { assert.equal(p.liberes, null); assert.equal(p.acte, 2); });
    r.parties.filter(function (p) { return p.etape === 'antichambre'; }).slice(0, 1).forEach(function (p) {
      assert.equal(scenes.length, compter(p, 'preuve') >= 3 ? 1 : 0);
      assert.equal(p.arrete, scenes.length === 1);
      vues += scenes.length;
    });
  });
  assert.ok(vues > 10, vues + ' arrestations');
});

test('la fin correspond aux preuves réunies et aux compagnons libérés', function () {
  parties.forEach(function (r) {
    var p = r.partie, preuves = compter(p, 'preuve') >= 3, amis = nombreLiberes(p) > 0;
    if (p.fin === 'mort' || p.fin === 'marche') { return; }
    assert.equal(p.fin, preuves && amis ? 'delivree' : preuves ? 'verite' : amis ? 'compagnon' : 'sans-preuve');
  });
});

test('les compagnons : libérés avant le démon selon les traces, ils l\'affaiblissent d\'autant', function () {
  var vus = {};
  parties.forEach(function (r) {
    r.parties.forEach(function (p, i) {
      if (!i) { return; }
      var avant = r.parties[i - 1], traces = compter(p, 'trace');
      if (p.ecran.titre === 'titre.antichambre' && p.etape === 'antichambre') {
        assert.deepEqual(p.liberes, ['isaure', 'gilles', 'bertrand'].slice(0, Math.max(0, traces - 1)));
        vus[p.liberes.length] = (vus[p.liberes.length] || 0) + 1;
      }
      if (p.combat && p.combat.creature === 'demon' && !avant.combat) {
        assert.equal(p.combat.vie, CREATURES.demon.chiffres.vie - p.liberes.length - (p.arrete ? 2 : 0) - (p.infos.includes('faiblesse-refus') ? 1 : 0));
        assert.equal(p.ecran.lignes.includes('aide.arrestation'), p.arrete);
        assert.equal(p.ecran.lignes.includes('aide.' + p.liberes.length), p.liberes.length > 0);
      }
    });
  });
  [0, 1, 2, 3].forEach(function (n) { assert.ok(vus[n] > 0, n + ' compagnon(s)'); });
});

test('la fouille : un dé décide, le hasard donne une preuve, une trace ou les dés de feu', function () {
  var vus = { preuve: 0, trace: 0, rien: 0, des: 0, lieu: 0, gardien: 0 };
  [3, 4].forEach(function (n) { assert.ok(texte('choix.fouiller.' + n).includes('Il faut ' + n + ' ou plus')); });
  parties.forEach(function (r) {
    r.parties.forEach(function (p, i) {
      if (!i) { return; }
      var avant = r.parties[i - 1], L = p.ecran.lignes, neuves = p.infos.slice(avant.infos.length);
      var trouve = L.includes('fouille.trouve'), des = L.includes('des-de-feu.trouves'), seuil = avant.heros.desDeFeu ? 3 : 4;
      if (avant.etape === 'fouille') {
        assert.equal(avant.ecran.choix[0].texte, 'choix.fouiller.' + seuil);
        assert.equal(trouve || des, p.ecran.des[0] >= seuil);
        vus[avant.suite === 'portes' ? 'lieu' : 'gardien'] += 1;
      }
      if (L.includes('fouille.rien')) { assert.equal(neuves.length, 0); vus.rien += 1; }
      if (trouve) { assert.equal(neuves.length, 1); vus[INFORMATIONS[neuves[0]].famille] += 1; }
      if (des) { assert.ok(!avant.heros.desDeFeu && p.heros.desDeFeu && p.etape === 'fouille'); assert.equal(neuves.length, 0); vus.des += 1; }
      else { assert.equal(p.heros.desDeFeu, avant.heros.desDeFeu); }
    });
  });
  Object.keys(vus).forEach(function (k) { assert.ok(vus[k] > 100, JSON.stringify(vus)); });
});

test('chaque combat gagné, sauf le démon, est suivi d\'une fouille, tant qu\'il reste un indice à trouver', function () {
  var vues = [0, 0, 0];
  parties.forEach(function (r) {
    r.parties.forEach(function (p, i) {
      if (p.etape !== 'objet') { return; }
      var q = r.parties[i + 1];
      if (q && q.etape === 'choisir-objet') { q = r.parties[i + 2]; }
      if (!q) { return; }
      assert.equal(q.etape, compter(q, 'preuve') + compter(q, 'trace') < 8 ? 'fouille' : 'acte-suivant');
      vues[p.rencontres.length - 1] += 1;
    });
  });
  vues.forEach(function (n) { assert.ok(n > 100, vues.join()); });
});

test('chaque lieu visité se fouille, tant qu\'il reste un indice à trouver', function () {
  parties.forEach(function (r) {
    r.parties.forEach(function (p, i) {
      if (!i || p.ecran.titre !== 'titre.resultat' || p.etape === 'rattrapage' || r.parties[i - 1].combat || !/^lieu/.test(p.ecran.lignes.find(function (l) { return /^lieu/.test(l); }) || '')) { return; }
      assert.equal(p.etape, compter(p, 'preuve') + compter(p, 'trace') < 8 ? 'fouille' : 'portes');
    });
  });
});

test('une partie enregistrée puis reprise continue à l\'identique', function () {
  parties.slice(0, 40).forEach(function (r) {
    var milieu = Math.floor(r.actions.length / 2);
    var p = JSON.parse(JSON.stringify(r.parties[milieu]));
    r.actions.slice(milieu).forEach(function (a) { p = agir(p, a); });
    assert.deepEqual(p, r.partie);
  });
});

test('la mort termine la partie, et elle seule laisse le héros sans vie', function () {
  parties.forEach(function (r) { assert.equal(r.partie.fin === 'mort', r.partie.heros.vie === 0); });
});

test('difficulté : 5 à 6 parties gagnées sur 10 pour un joueur qui écoute bien', function () {
  var gagnees = 0, n = 2000;
  for (var g = 1; g <= n; g += 1) { if (jouerPartie({ graine: g * 7, choisir: 'joueur', ecoute: 0.8 }).partie.fin !== 'mort') { gagnees += 1; } }
  assert.ok(gagnees / n > 0.5 && gagnees / n < 0.65, Math.round(100 * gagnees / n) + ' % (voir npm run simulation-jeu)');
});

test('l\'équipement : épée au premier combat gagné, bouclier brisé au troisième coup arrêté, amulette une seule fois', function () {
  var vus = { epee: 0, brise: 0, evite: 0, amulette: 0, neuf: 0 };
  parties.forEach(function (r) {
    r.parties.forEach(function (p, i) {
      var h = p.heros, avant = i ? r.parties[i - 1].heros : null, noms = p.ecran.evenements.map(function (e) { return e.nom; });
      if (!i) { assert.deepEqual([h.epee, h.bouclier, h.amulette], [false, 3, false]); return; }
      if (noms.includes('parade') || noms.includes('brise')) {
        assert.equal(h.bouclier, avant.bouclier - 1);
        assert.equal(noms.includes('brise'), h.bouclier === 0);
        vus.brise += h.bouclier ? 0 : 1;
      } else { assert.ok(h.bouclier === avant.bouclier || h.bouclier === 3); vus.neuf += h.bouclier > avant.bouclier ? 1 : 0; }
      if (p.ecran.lignes.includes('combat.evite')) { assert.equal(avant.bouclier, 0); vus.evite += 1; }
      if (noms.includes('amulette')) { assert.ok(avant.amulette && !h.amulette && h.vie === avant.vie && h.vie > 0); vus.amulette += 1; }
      if (h.epee && !avant.epee) { assert.ok(p.stats.victoires === 1); vus.epee += 1; }
      if (!h.epee) { assert.ok(!p.ecran.lignes.includes('combat.critique')); }
    });
  });
  Object.keys(vus).forEach(function (k) { assert.ok(vus[k] > 20, k + ' : ' + vus[k]); });
});

test('le premier combat vient après le premier lieu, à mains nues, et le fuir laisse sans épée', function () {
  var p = nouvellePartie({ graine: 6 });
  while (!p.combat) { p = agir(p, p.ecran.choix[0].id); }
  assert.equal(p.lieux.length, 1);
  assert.equal(p.acte, 1);
  while (p.combat && !p.fin) { p = agir(p, p.ecran.choix.some(function (c) { return c.id === 'fuir'; }) ? 'fuir' : p.ecran.choix[0].id); }
  if (!p.fin) { assert.equal(p.heros.epee, false); p = agir(p, 'continuer'); assert.equal(p.etape, 'porte'); assert.equal(p.acte, 1); }
});

test('une mauvaise réponse laisse la créature surprendre le héros, une bonne jamais', function () {
  var REPONSES = { bondir: 'esquiver', proteger: 'attaquer', tourner: 'parer' }, vues = 0;
  parties.forEach(function (r) {
    var fausse = false;
    r.actions.forEach(function (a, i) {
      var avant = r.parties[i], apres = r.parties[i + 1];
      if (avant.ecran.signe) { fausse = a !== 'fuir' && a !== REPONSES[avant.ecran.signe]; }
      if (a === 'creature') { assert.equal(apres.ecran.lignes.includes('combat.surprise'), fausse && !avant.combat.aveugle); vues += fausse ? 1 : 0; }
    });
  });
  assert.ok(vues > 100);
});

test('les faiblesses du démon : chacune sert une fois, seulement si on la connaît, et tient sa promesse', function () {
  var vus = { 'faiblesse-flamme': 0, 'faiblesse-nom': 0, 'faiblesse-cloche': 0, refus: 0, aveugle: 0, obeit: 0 };
  parties.forEach(function (r) {
    var servies = [];
    r.actions.forEach(function (a, i) {
      var avant = r.parties[i], p = r.parties[i + 1], lignes = p.ecran.lignes;
      if (a === 'faiblesse') { assert.equal(avant.combat.creature, 'demon'); }
      if (a === 'reprendre') { assert.equal(p.ecran.signe, avant.combat.intention, 'le même son revient'); assert.equal(p.combat.tour, avant.combat.tour); }
      if (/^faiblesse-/.test(a)) {
        assert.ok(p.infos.includes(a) && !servies.includes(a));
        servies.push(a);
        vus[a] += 1;
        assert.equal(lignes.includes('seuil.' + (p.heros.epee ? 4 : 5)), a === 'faiblesse-cloche');
      }
      if (a === 'creature' && avant.combat.aveugle) { assert.ok(lignes.includes('faiblesse-flamme.aveugle')); assert.equal(p.etape, 'combat'); assert.equal(p.combat.phase, 'fin-assaut'); vus.aveugle += 1; }
      if (['attaquer', 'esquiver', 'parer'].includes(a) && avant.combat.obeit) { assert.ok(!p.combat || p.combat.vie < avant.combat.vie); vus.obeit += 1; }
      if (a === 'refuser') {
        assert.equal(avant.ecran.lignes.includes('antichambre.conseil'), p.infos.includes('faiblesse-refus'));
        assert.equal(lignes.includes('antichambre.brulure'), p.infos.includes('faiblesse-refus'));
        assert.equal(p.heros.karma, avant.heros.karma);
        vus.refus += lignes.includes('antichambre.brulure') ? 1 : 0;
      }
    });
  });
  Object.keys(vus).forEach(function (k) { assert.ok(vus[k] > 5, k + ' : ' + vus[k]); });
});

test('une nouvelle partie propose d\'abord un lieu jamais visité', function () {
  for (var g = 1; g <= 100; g += 1) {
    var p = agir(agir(nouvellePartie({ graine: g, lieuxVus: ['ossuaire', 'puits', 'dortoir'] }), 'continuer'), 'observer');
    if (!p.heros.vie) { continue; }   // avalé par l'obscurité
    p = agir(p, 'continuer');
    assert.ok(p.portes.includes('chapelle'), p.portes.join());
  }
});

test('le bouton d\'une épreuve annonce le bon dé, et ses effets existent', function () {
  Object.keys(LIEUX).forEach(function (id) {
    LIEUX[id].choix.forEach(function (c) {
      var annonce = c.texte.match(/Il faut (\d) ou plus/);
      assert.equal(annonce ? parseInt(annonce[1], 10) : undefined, c.epreuve, id + ' ' + c.id);
      assert.equal(!!c.epreuve, !!c.echec, id + ' ' + c.id);
      if (c.si) { assert.ok(INFORMATIONS[c.si], c.si); }
      [c.reussite, c.echec].filter(Boolean).forEach(function (x) {
        x.effets.forEach(function (e) {
          assert.match(e, /^(info:[a-z-]+|vie:(-1|1|2)|karma:[12]|chance:1)$/);
          if (e.startsWith('info:')) { assert.ok(INFORMATIONS[e.slice(5)], e); }
        });
      });
    });
  });
});

test('chaque phrase a son fichier de voix, à jour avec le texte', function () {
  var notes = JSON.parse(readFileSync('jeu/voix/textes.json', 'utf8'));
  Object.keys(TEXTES).forEach(function (id) {
    assert.ok(existsSync('jeu/voix/' + id + '.mp3'), 'voix absente : ' + id + ' (voir docs/voix.md)');
    assert.equal(notes[id], TEXTES[id], 'le texte a changé depuis l\'enregistrement : ' + id);
  });
  readdirSync('jeu/voix').filter(function (f) { return f.endsWith('.mp3'); }).forEach(function (f) { assert.ok(f.slice(0, -4) in TEXTES, 'voix inutile : ' + f); });
});

test('chaque taille et chaque jeu de couleurs proposés existent dans la page et ont leur phrase', async function () {
  var r = await import('../jeu/interface/reglages.js');
  var page = readFileSync('jeu/index.html', 'utf8'), essai = readFileSync('essais/combats.html', 'utf8');
  r.TAILLES.forEach(function (t) {
    texte('taille.' + t);
    if (t !== '100') { [page, essai].forEach(function (p) { assert.ok(p.includes(':root[data-taille="' + t + '"] { font-size: ' + t + '%; }'), t); }); }
  });
  r.COULEURS.forEach(function (c) { texte('couleur.' + c); assert.ok(page.includes('[data-couleurs="' + c + '"]'), c); });
});

test('chaque phrase demandée par le parcours de réglages existe', function () {
  var code = readFileSync('jeu/interface/entree.js', 'utf8');
  (code.match(/'(titre|entree|reglage|choix|etat)\.[a-z.-]*[a-z]'/g) || []).forEach(function (t) { texte(t.slice(1, -1)); });
  ['voix', 'agrandi', 'vue', 'lecteur'].forEach(function (m) { texte('mode.' + m); });
  ['images', 'mouvements', 'des', 'vibrations', 'double', 'bruitages', 'musique'].forEach(function (o) { texte('reglage.' + o); texte('explique.' + o); });
});

test('une créature au masculin n\'est jamais appelée « elle » dans les phrases communes', function () {
  Object.keys(CREATURES).forEach(function (id) { assert.match(CREATURES[id].genre, /^[mf]$/, id); });
  var vues = {};
  parties.forEach(function (r) {
    r.parties.forEach(function (p) {
      var id = p.combat ? p.combat.creature : p.rencontres[p.rencontres.length - 1];
      if (!id) { return; }
      p.ecran.lignes.filter(function (l) { return /^(combat|seuil|mains|objet|apprendre)\./.test(l); }).forEach(function (l) {
        var t = texte(accorder(l, id)).replace('Elle est tiède', '');   // l'amulette
        if (CREATURES[id].genre === 'm') { assert.doesNotMatch(t, /\belle\b|Pour la toucher|\bTu la\b|poing la/i, l); } else { assert.doesNotMatch(accorder(l, id), /\.m$/); }
        vues[l] = 1;
      });
    });
  });
  Object.keys(TEXTES).filter(function (t) { return t.endsWith('.m'); }).forEach(function (t) { assert.ok(vues[t.slice(0, -2)] || t === 'seuil.3.m', t); });
});

test('le moteur du jeu ne touche ni à la page ni au son, et ne contient aucune phrase', function () {
  readdirSync('jeu/moteur').forEach(function (f) {
    var code = readFileSync('jeu/moteur/' + f, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    assert.ok(!/\b(document|window|localStorage|AudioContext|Sons|Voix|Math\.random)\b/.test(code), f);
    var phrase = code.match(/'[^'\n]*[a-zéèàù]{2,} [a-zéèàù]{2,}[^'\n]*'/i);
    assert.ok(!phrase || /impossible|inconnu/.test(phrase[0]), f + ' : ' + (phrase && phrase[0]));
  });
});

test('hors ligne : chaque fichier du jeu est gardé par son service worker, et existe', function () {
  var listes = readFileSync('jeu/sw.js', 'utf8').match(/^ {2}'[^']+'/gm).map(function (f) { return f.trim().slice(1, -1); });
  listes.forEach(function (f) { assert.ok(existsSync('jeu/' + f), 'fichier introuvable : ' + f); });
  function parcourir(dossier) {
    return readdirSync(dossier, { withFileTypes: true }).flatMap(function (e) { return e.isDirectory() ? parcourir(dossier + e.name + '/') : [dossier + e.name]; });
  }
  parcourir('jeu/').filter(function (f) { return !f.startsWith('jeu/voix/') && f !== 'jeu/sw.js'; })
    .forEach(function (f) { assert.ok(listes.includes('./' + f.slice(4)), f + ' manque dans jeu/sw.js'); });
  // Et tout ce que la page et ses modules empruntent à essais/.
  var code = parcourir('jeu/interface/').concat('jeu/index.html').map(function (f) { return readFileSync(f, 'utf8'); }).join('\n');
  (code.match(/(?:\.\.\/)+essais\/[a-z0-9/-]+\.js/g) || []).forEach(function (f) {
    assert.ok(listes.includes('../essais/' + f.split('essais/')[1]), f + ' manque dans jeu/sw.js');
  });
});

test('les polices s\'affichent hors ligne, et chaque page du site les charge', function () {
  ['index.html', 'jeu/index.html', 'essais/combats.html', 'essais/des.html'].forEach(function (page) {
    assert.match(readFileSync(page, 'utf8'), /<link rel="stylesheet" href="(\.\.\/)?polices\/polices\.css">/, page);
  });
  ['jeu/', 'essais/'].forEach(function (dossier) {
    var sw = readFileSync(dossier + 'sw.js', 'utf8');
    ['polices.css', 'luciole.woff2', 'luciole-grasse.woff2'].concat(dossier === 'jeu/' ? ['manufacturing-consent.woff2'] : []).forEach(function (f) {
      assert.ok(existsSync('polices/' + f), 'police introuvable : ' + f);
      assert.ok(sw.includes("'../polices/" + f + "'"), f + ' manque dans ' + dossier + 'sw.js');
    });
  });
});

test('chaque créature a sa hauteur pour les sons communs, et les fichiers existent', function () {
  ['tourner', 'bondir', 'proteger', 'mort', 'parade'].forEach(function (nom) {
    assert.ok(existsSync('jeu/sons/commun/' + nom + '.mp3'), 'son manquant : ' + nom);
  });
  Object.keys(CREATURES).forEach(function (id) {
    var sons = CREATURES[id].sons;
    assert.ok(sons && sons.vitesse >= 0.7 && sons.vitesse <= 1.4, id + ' : hauteur des sons');
    assert.equal(existsSync('jeu/sons/' + id + '/attaque.mp3'), !!sons.attaque, id + ' : cri d\'attaque');
    assert.equal(existsSync('jeu/sons/' + id + '/victoire.mp3'), !!sons.victoire, id + ' : cri de victoire');
  });
});

test('la créature reste à l\'image quand un dé de chance ne sauve pas le héros', function () {
  var vus = 0;
  parties.forEach(function (r) {
    r.parties.forEach(function (p, i) {
      p.ecran.evenements.forEach(function (ev) {
        if (ev.nom !== 'mort' && ev.nom !== 'mort-heros') { return; }
        assert.equal(creatureEnScene(p, p.ecran.evenements), r.parties[i - 1].combat.creature);
        if (/^chance-/.test(p.ecran.evenements[0].nom)) { vus += 1; }
      });
    });
  });
  assert.ok(vus, 'le cas doit se rencontrer');
});

test('référencement : les pages à trouver se présentent, les pages d\'essai restent hors des moteurs de recherche', function () {
  var site = 'https://simonlavenne-bibli.github.io/jeu-de-role-accessible/', plan = readFileSync('sitemap.xml', 'utf8');
  ['', 'jeu/'].forEach(function (dossier) {
    var page = readFileSync(dossier + 'index.html', 'utf8');
    assert.ok(plan.includes('<loc>' + site + dossier + '</loc>'), dossier);
    assert.ok(page.includes('<link rel="canonical" href="' + site + dossier + '">'), dossier);
    assert.match(page, /<title>.*aveugles et malvoyantes.*<\/title>/);
    assert.doesNotMatch(page, /noindex/);
  });
  assert.ok(existsSync('partage.jpg'));
  ['essais/combats.html', 'essais/des.html'].forEach(function (f) { assert.match(readFileSync(f, 'utf8'), /<meta name="robots" content="noindex">/, f); });
});
