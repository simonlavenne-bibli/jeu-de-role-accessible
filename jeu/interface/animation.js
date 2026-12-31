/**
 * animation.js — Le combat animé : un dessin à l'encre découpé en calques.
 *
 * Un seul dessin fixe par créature ; décor, corps, bras, ailes, bouclier et épée bougent séparément.
 * Repère du dessin : 1600 x 1200. Les calques sont dans images/<créature>/ et images/commun/, découpés
 * par outils/decouper_creatures.py. Le champ « animation » de la fiche d'une créature décrit ce qui
 * lui est propre (voir PAR_DEFAUT plus bas) ; sans ce champ, elle garde son illustration fixe.
 * L'animation est décorative : le texte et la voix disent déjà tout. Aucun éclair blanc.
 *
 *   Animation.installer(canvas, 'macralle', fiche.animation);   // promesse : calques chargés
 *   Animation.jouer('touche');     // joue une phase, puis revient au repos
 *   Animation.equiper(true, false);   // le héros a son épée, mais plus de bouclier
 *   Animation.arreter();
 *   Animation.reduire(true);       // une image fixe par phase, sans mouvement
 */
// Effet montré quand la créature est touchée : 'sang', 'fumee', 'etincelles', 'entaille' ou 'esquilles'.
// C'est la seule ligne à changer pour toutes les créatures ; le champ « animation.effet » d'une fiche
// en choisit un pour elle seule (le squelette perd des éclats d'os).
var EFFET_DU_COUP = 'sang';

export var Animation = (function () {
  'use strict';
  // Ce que la fiche d'une créature peut préciser.
  var PAR_DEFAUT = {
    decor: 'commun/decor',
    flammes: [[225, 0, 190, 262]],            // zones du décor qui ondulent : x, y, largeur, hauteur
    calques: [{ nom: 'corps' }],              // du fond vers l'avant ; mouvement : 'bras', 'aile', 'volute' ou 'feux'
    centre: [790, 620], sol: 1105,
    yeux: [], oeil: 17,                       // allumés dans le noir à l'arrivée
    choc: [735, 590],                         // là où porte le coup
    bras: { leve: [-40, -190, 0.7, 1.25], frappe: [60, 40, -0.45, 1.6], repos: 0.05 },   // x, y, rotation, échelle
    bond: 1.62,                               // taille au plus près du joueur
    effet: EFFET_DU_COUP,                     // ce qui jaillit d'elle quand elle est touchée
    marque: 'griffes',                        // 'griffes', 'lame' ou 'coup'
    esquive: 'pas',                           // 'pas', 'cabriole' ou 'ecailles'
    fin: 'encre'                              // 'encre', 'os', 'fumee', 'robe', 'cendres' ou 'chute'
  };
  var img = {}, communs = {}, toile, c, f = PAR_DEFAUT;
  var atelier = null, a2 = null;              // toile de travail : la créature assemblée, avec une marge
  var MARGE = 200;
  var reduit = false;
  var epee = true, bouclier = true;          // ce que le héros tient (voir equiper)

  // ---- Outils de temps -------------------------------------------------
  function borne(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  var doux = function (x) { return x * x * (3 - 2 * x); };
  var vif = function (x) { return 1 - Math.pow(1 - x, 4); };       // part vite, s'arrête doucement
  var elan = function (x) { return x * x * x; };                   // part doucement, frappe vite
  var ressort = function (x) { return 1 - Math.exp(-5 * x) * Math.cos(11 * x) * (1 - x); };
  // cle(t, [[temps, valeur, courbe], …])
  function cle(t, k) {
    if (t <= k[0][0]) { return k[0][1]; }
    for (var i = 1; i < k.length; i += 1) {
      if (t < k[i][0]) { return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * (k[i][2] || doux)((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); }
    }
    return k[k.length - 1][1];
  }
  function hasard(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  // ---- Pose de repos ---------------------------------------------------
  function repos(T) {
    var r = Math.sin(T * 1.9), l = Math.sin(T * 0.8);
    return {
      cam: { z: 1.03, x: 800, y: 600, r: 0 }, secousse: 0, nuit: 0, bord: 0,
      s: { x: l * 5, y: -r * 3, e: 1 + r * 0.006, r: l * 0.006, ombre: 0, fin: 0 },
      m: { x: 0, y: r * 7, e: 1, r: r * f.bras.repos },
      aile: { r: r * 0.035, e: 1 - l * 0.03 }, feux: 1, T: T,
      b: { x: l * -3, y: r * 5, r: r * 0.006, e: 1 },
      p: { x: l * 3, y: r * 6, r: Math.sin(T * 1.9 + 0.7) * 0.01 },
      arc: null, griffes: null, effet: null, eclat: null, traine: 0
    };
  }

  // ---- Les phases ------------------------------------------------------
  // impact : temps du choc. pose : instant montré quand les mouvements sont réduits.
  var PHASES = {
    arrivee: { duree: 2.6, pose: 2.5,
      jeu: function (e, t) {
        e.s.ombre = cle(t, [[0.9, 1], [1.7, 0]]); e.nuit = cle(t, [[0.8, 1], [1.8, 0]]);
        e.s.e *= cle(t, [[0.7, 0.8], [1.9, 1, vif]]); e.s.y += cle(t, [[0.7, -40], [1.9, 0, vif]]);
        e.cam.z = cle(t, [[0, 1.16], [2.4, 1.03]]); e.cam.y = cle(t, [[0, 500], [2.4, 600]]);
        e.aile.e *= cle(t, [[0.9, 0.3], [1.9, 1, ressort]]); e.aile.r += cle(t, [[0.9, -0.5], [1.9, 0, vif]]);
        e.feux = borne(t / 0.7);
        e.b.y += cle(t, [[1.3, 420], [2.1, 0, ressort]]); e.p.y += cle(t, [[1.4, 900], [2.3, 0, ressort]]);
      } },
    touche: { duree: 2.2, pose: 0.52,
      jeu: function (e, t) {
        frappe(e, t, true);
        e.nuit = cle(t, [[0.4, 0], [0.46, 0.93], [0.68, 0.93], [0.95, 0]]);
        e.secousse = cle(t, [[0.41, 0], [0.43, 20], [0.95, 0]]);
        e.s.x += cle(t, [[0.42, 0], [0.62, -28, vif], [0.85, -85, vif], [1.7, 0]]);
        e.s.r += cle(t, [[0.42, 0], [0.5, -0.07, vif], [0.85, -0.13, vif], [1.7, 0]]);
        e.s.e *= cle(t, [[0.6, 1], [0.85, 0.92, vif], [1.7, 1]]);
        e.m.r += cle(t, [[0.42, 0], [0.55, -0.6, vif], [1.6, 0]]);
        if (t > 0.42) { e.effet = { t: t - 0.42, x: f.choc[0], y: f.choc[1] }; }
      } },
    recu: { duree: 2.3, pose: 0.68,
      jeu: function (e, t) {
        bond(e, t, f.bond);
        e.secousse = cle(t, [[0.57, 0], [0.6, 34], [1.2, 0]]);
        e.bord = cle(t, [[0.57, 0], [0.63, 1], [1.0, 1], [2.0, 0]]);
        e.cam.r = cle(t, [[0.57, 0], [0.63, 0.05, vif], [1.5, 0]]);
        e.b.x += cle(t, [[0.5, 0], [0.64, -190, vif], [1.0, -190], [1.8, 0]]); e.b.y += cle(t, [[0.5, 0], [0.64, 210, vif], [1.0, 210], [1.8, 0]]);
        e.p.x += cle(t, [[0.55, 0], [0.7, 120, vif], [1.7, 0]]); e.p.y += cle(t, [[0.55, 0], [0.7, 150, vif], [1.7, 0]]);
        if (t > 0.54 && f.marque === 'coup') { e.eclat = { t: t - 0.54, x: 800, y: 560, g: 1.7 }; }
        else if (t > 0.54) { e.griffes = { p: borne((t - 0.54) / 0.12), f: cle(t, [[0.95, 1], [1.45, 0]]) }; }
      } },
    parade: { duree: 2.1, pose: 0.66,
      jeu: function (e, t) {
        bond(e, t, 1 + (f.bond - 1) * 0.65);
        e.b.x += cle(t, [[0.3, 0], [0.52, 400, vif], [0.58, 370], [1.1, 390], [1.8, 0]]);
        e.b.y += cle(t, [[0.3, 0], [0.52, -330, vif], [0.58, -270], [1.1, -320], [1.8, 0]]);
        e.b.r += cle(t, [[0.3, 0], [0.52, 0.18, vif], [1.1, 0.14], [1.8, 0]]);
        e.s.e *= cle(t, [[0.62, 1], [0.95, 0.66, vif], [1.2, 0.9], [1.9, 1]]);
        e.secousse = cle(t, [[0.56, 0], [0.58, 15], [0.9, 0]]);
        if (t > 0.56) { e.eclat = { t: t - 0.56, x: 790, y: 470 }; }
      } },
    // Le bouclier arrête le coup et vole en éclats.
    brise: { duree: 2.1, pose: 0.8,
      jeu: function (e, t) {
        PHASES.parade.jeu(e, t);
        e.brise = t > 0.6 ? 2 : 1;            // 1 : encore entier ; 2 : en morceaux
        if (t > 0.56) { e.effet = { t: t - 0.56, x: 790, y: 470, nom: 'esquilles' }; }
      } },
    // Sans bouclier : le regard se jette de côté, le coup passe.
    evite: { duree: 2.0, pose: 0.6,
      jeu: function (e, t) {
        bond(e, t, 1 + (f.bond - 1) * 0.65);
        e.cam.z = cle(t, [[0.25, 1.03], [0.5, 1.4, vif], [1.0, 1.4], [1.7, 1.03]]);
        e.cam.x = cle(t, [[0.3, 800], [0.55, 1000, vif], [1.0, 1000], [1.7, 800]]);
        e.cam.r = cle(t, [[0.3, 0], [0.55, 0.09, vif], [1.0, 0.09], [1.7, 0]]);
      } },
    rate: { duree: 1.9, pose: 0.5,
      jeu: function (e, t) {
        frappe(e, t, false);
        if (f.esquive === 'ecailles') {       // la lame ripe : la créature n'a pas bougé
          if (t > 0.4) { e.effet = { t: t - 0.4, x: f.choc[0] + 130, y: f.choc[1] - 120, nom: 'etincelles' }; }
          e.secousse = cle(t, [[0.4, 0], [0.42, 9], [0.75, 0]]);
          return;
        }
        e.s.x += cle(t, [[0.22, 0], [0.44, -270, vif], [0.85, -270], [1.5, 0]]);
        if (f.esquive === 'cabriole') {
          e.s.r += cle(t, [[0.22, 0], [0.62, -6.283, doux]]);
          e.s.y += cle(t, [[0.22, 0], [0.42, -170, vif], [0.62, 0, elan], [1.0, 0], [1.25, -70, vif], [1.5, 0, elan]]);
        } else { e.s.r += cle(t, [[0.22, 0], [0.4, -0.17, vif], [0.85, -0.1], [1.5, 0]]); }
        e.traine = cle(t, [[0.22, 0], [0.28, 1], [0.6, 0]]);
      } },
    mort: { duree: 3.2, pose: 0.6, fin: true,
      jeu: function (e, t) {
        frappe(e, t, true);
        e.nuit = cle(t, [[0.4, 0], [0.46, 0.93], [0.85, 0.93], [1.4, 0]]);
        e.secousse = cle(t, [[0.41, 0], [0.43, 24], [1.05, 0]]);
        e.s.r += cle(t, [[0.42, 0], [0.55, -0.08, vif], [1.2, -0.02]]);
        e.s.fin = cle(t, [[0.95, 0], [2.7, 1, function (x) { return x; }]]);
        e.feux = 1 - borne((t - 1) / 0.6);
        if (f.fin === 'chute' && t > 1.75) { e.secousse = cle(t, [[1.75, 16], [2.2, 0]]); }
        if (t > 0.42) { e.effet = { t: t - 0.42, x: f.choc[0], y: f.choc[1] }; }
      } }
  };

  // Le héros arme son bras, frappe de droite à gauche, puis revient en garde.
  function frappe(e, t, porte) {
    e.p.r += cle(t, [[0, 0], [0.26, 0.24, vif], [0.42, -0.92, elan], [0.66, porte ? -0.95 : -1.12], [0.85, -1.15], [1.35, 0]]);
    e.p.x += cle(t, [[0, 0], [0.26, 50, vif], [0.42, -190, elan], [0.7, -200], [1.35, 0]]);
    e.p.y += cle(t, [[0, 0], [0.26, -50, vif], [0.42, 60, elan], [0.7, 70], [0.95, 420], [1.35, 0]]);
    e.cam.z = cle(t, [[0, 1.03], [0.28, 1.0], [0.44, porte ? 1.3 : 1.12, elan], [0.7, porte ? 1.34 : 1.12], [1.4, 1.03]]);
    e.cam.y = cle(t, [[0.28, 600], [0.44, porte ? 520 : 570], [0.7, porte ? 520 : 570], [1.4, 600]]);
    e.cam.r = cle(t, [[0.28, 0], [0.44, porte ? -0.05 : -0.02], [0.7, porte ? -0.05 : -0.02], [1.4, 0]]);
    e.b.x += cle(t, [[0.1, 0], [0.4, -90], [1.2, 0]]); e.b.y += cle(t, [[0.1, 0], [0.4, 90], [1.2, 0]]);
    if (t > 0.33 && t < 1.05) { e.arc = { p: borne((t - 0.33) / 0.12), q: borne((t - 0.58) / 0.36), fin: !porte }; }
  }
  // La créature se ramasse, puis bondit vers le joueur.
  function bond(e, t, grand) {
    e.s.e *= cle(t, [[0, 1], [0.36, 0.9, vif], [0.58, grand, elan], [0.82, grand * 1.02], [1.5, 1]]);
    e.s.y += cle(t, [[0, 0], [0.36, 22, vif], [0.58, 60, elan], [0.82, 65], [1.5, 0]]);
    e.s.r += cle(t, [[0, 0], [0.36, 0.05, vif], [0.58, -0.07, elan], [0.82, -0.08], [1.5, 0]]);
    var h = f.bras.leve, k = f.bras.frappe;
    e.m.x += cle(t, [[0, 0], [0.36, h[0], vif], [0.58, k[0], elan], [1.4, 0]]);
    e.m.y += cle(t, [[0, 0], [0.36, h[1], vif], [0.58, k[1], elan], [1.4, 0]]);
    e.m.r += cle(t, [[0, 0], [0.36, h[2], vif], [0.58, k[2], elan], [0.8, k[2]], [1.4, 0]]);
    e.m.e *= cle(t, [[0, 1], [0.36, h[3], vif], [0.58, k[3], elan], [0.85, k[3]], [1.4, 1]]);
    e.aile.r += cle(t, [[0, 0], [0.36, 0.3, vif], [0.58, -0.22, elan], [0.9, -0.18], [1.5, 0]]);
    e.aile.e *= cle(t, [[0, 1], [0.36, 0.85, vif], [0.58, 1.12, elan], [1.5, 1]]);
  }

  // ---- Dessin ----------------------------------------------------------
  function calque(i, x, y, px, py, o) {   // x, y : coin du calque ; px, py : pivot
    c.save(); c.translate(px + o.x, py + o.y); c.rotate(o.r || 0); c.scale(o.e || 1, o.e || 1); c.translate(-px, -py);
    c.drawImage(i, x, y, i.width / 0.75, i.height / 0.75); c.restore();
  }
  function decor(T) {
    c.drawImage(img.decor, 0, 0, 1600, 1200);
    if (reduit) { return; }
    // Les flammes ondulent, bande par bande : davantage vers le haut.
    f.flammes.forEach(function (z) {
      for (var y = 0; y < z[3]; y += 6) {
        var a = (1 - y / z[3]) * z[2] * 0.047, d = Math.sin(T * 7 + y * 0.045) * a + Math.sin(T * 11 + y * 0.09) * a * 0.4;
        c.drawImage(img.decor, z[0] * 0.75, (z[1] + y) * 0.75, z[2] * 0.75, 4.5, z[0] + d, z[1] + y, z[2], 6.5);
      }
    });
  }
  // Les calques de la créature, du fond vers l'avant, chacun avec son mouvement.
  // seul : ne dessine que les calques de ce mouvement.
  function pieces(d, e, seul) {
    f.calques.forEach(function (q) {
      var i = img[q.nom], o = null, y, T = reduit ? 0 : e.T;
      if (!i || (seul && q.mouvement !== seul)) { return; }
      if (q.mouvement === 'feux') {           // flammes suspendues : chacune flotte à son rythme
        d.save(); d.globalAlpha *= e.feux;
        q.zones.forEach(function (z, n) { d.drawImage(i, z[0] * 0.75, z[1] * 0.75, z[2] * 0.75, z[3] * 0.75, z[0] + Math.sin(T * 1.3 + n * 2) * 7, z[1] + Math.sin(T * 2.1 + n * 1.7) * 11, z[2], z[3]); });
        d.restore(); return;
      }
      if (q.mouvement === 'volute') {         // fumée qui se tord
        d.save(); d.globalAlpha *= e.feux;
        for (y = 0; y < 720; y += 6) { d.drawImage(i, 0, y * 0.75, 1200, 4.5, Math.sin(T * 1.7 + y * 0.013) * 16 * (1 - y / 720), y, 1600, 6.5); }
        d.restore(); return;
      }
      if (q.mouvement === 'bras') { o = e.m; }
      d.save();
      if (q.pivot) { d.translate(q.pivot[0], q.pivot[1]); }
      if (o) { d.translate(o.x, o.y); d.rotate(o.r); d.scale(o.e, o.e); }
      if (q.mouvement === 'aile') { d.rotate(e.aile.r * q.sens); d.scale(e.aile.e, 1); }
      if (q.pivot) { d.translate(-q.pivot[0], -q.pivot[1]); }
      d.drawImage(i, 0, 0, 1600, 1200); d.restore();
    });
  }
  // Assemble la créature sur la toile de travail ; couleur : la remplit d'une seule teinte.
  function assembler(e, couleur) {
    if (!atelier) { atelier = document.createElement('canvas'); atelier.width = (1600 + 2 * MARGE) * 0.75; atelier.height = (1200 + 2 * MARGE) * 0.75; a2 = atelier.getContext('2d'); }
    a2.setTransform(1, 0, 0, 1, 0, 0); a2.globalCompositeOperation = 'source-over'; a2.clearRect(0, 0, atelier.width, atelier.height);
    a2.setTransform(0.75, 0, 0, 0.75, MARGE * 0.75, MARGE * 0.75); pieces(a2, e);
    if (couleur) { a2.globalCompositeOperation = 'source-in'; a2.fillStyle = couleur; a2.fillRect(-MARGE, -MARGE, 1600 + 2 * MARGE, 1200 + 2 * MARGE); }
  }
  function placer(e) {
    var s = e.s, x = f.centre[0], y = f.centre[1];
    c.translate(x + s.x, y + s.y); c.rotate(s.r); c.scale(s.e, s.e); c.translate(-x, -y);
  }
  // teinte : dessine la créature déjà assemblée sur la toile de travail.
  function creature(e, teinte, alpha) {
    c.save(); c.globalAlpha *= alpha; placer(e);
    if (teinte) { c.drawImage(atelier, -MARGE, -MARGE, 1600 + 2 * MARGE, 1200 + 2 * MARGE); }
    else if (e.s.fin > 0) { FINS[f.fin](e.s.fin, e); }
    else { pieces(c, e); }
    c.restore();
  }

  // ---- Les fins : p va de 0 à 1 ----------------------------------------
  // Une partie du dessin, découpée au contour donné, qui tourne et se déplace autour de son centre.
  function morceau(i, contour, cx, cy, x, y, r, e) {
    c.save(); c.translate(x, y); c.rotate(r); c.scale(e || 1, e || 1); c.translate(-cx, -cy);
    c.beginPath(); contour.forEach(function (q) { c.lineTo(q[0], q[1]); }); c.closePath(); c.clip();
    c.drawImage(i, 0, 0, 1600, 1200); c.restore();
  }
  // Chute avec un petit rebond : hauteur restante, de 1 à 0.
  function chute(p) { return p < 0.7 ? 1 - Math.pow(p / 0.7, 2) : 0.07 * Math.sin((p - 0.7) / 0.3 * Math.PI); }
  function flaque(p, large) {
    var l = large * vif(p); c.save(); c.fillStyle = '#000'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath();
    for (var k = 0; k <= 40; k += 1) { var an = k / 40 * 6.283, b = 1 + 0.16 * Math.sin(an * 5 + 1) + 0.08 * Math.sin(an * 9); c.lineTo(f.centre[0] + Math.cos(an) * l * b, f.sol - 5 + Math.sin(an) * l * 0.17 * b); }
    c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  var FINS = {
    // La silhouette coule colonne par colonne et s'étale en flaque.
    encre: function (p) {
      flaque(p, 330); c.save(); c.beginPath(); c.rect(0, 0, 1600, f.sol + 25); c.clip();
      for (var x = 440; x < 1210; x += 14) {
        var n = Math.floor((x - 440) / 14), v = 0.55 * hasard(Math.floor(n / 3)) + 0.25 * hasard(n + 50) + 0.2 * Math.sin(n * 0.5);
        var q = borne((p * 1.75 - 0.15 - v * 0.55)); var d = q * q * 1250;
        if (d < 1100) { c.drawImage(img.corps, x * 0.75, 0, 10.5, 900, x, d, 14.6, 1200 * (1 + q * 0.12)); }
      }
      c.restore();
    },
    // Le squelette se défait : chaque os tombe et rebondit sur les dalles.
    os: function (p) {
      f.morceaux.forEach(function (m, n) {
        var z = m.zone, cx = z[0] + z[2] / 2, cy = z[1] + z[3] / 2, q = borne((p - 0.05 * n * 0.7) / 0.62), h = chute(q);
        var contour = [[z[0], z[1]], [z[0] + z[2], z[1]], [z[0] + z[2], z[1] + z[3]], [z[0], z[1] + z[3]]];
        morceau(img[m.calque], contour, cx, cy, cx + (m.x - cx) * q, m.y + (cy - m.y) * h, m.r * Math.min(1, q * 1.2));
      });
    },
    // Disparition dans un nuage : il ne reste que le bonnet, qui retombe.
    fumee: function (p, e) {
      if (p < 0.2) { c.save(); c.translate(f.centre[0], f.sol); c.scale(1 - p * 2, 1 + p); c.translate(-f.centre[0], -f.sol); pieces(c, e); c.restore(); }
      else {
        var q = borne((p - 0.2) / 0.55), b = f.bonnet;
        morceau(img.corps, b.contour, b.centre[0], b.centre[1], b.centre[0] + Math.sin(q * 7) * 60 * (1 - q) + 40 * q, b.centre[1] + (b.sol - b.centre[1]) * (0.35 * q + 0.65 * q * q), Math.sin(q * 6) * 0.4 * (1 - q) + 0.22 * q);
      }
      if (p < 0.75) { c.save(); c.translate(f.centre[0], f.centre[1] + 60); c.scale(2.1, 2.4); EFFETS.fumee({ t: 0.1 + p * 1.75, x: 0, y: 0 }); c.restore(); }
    },
    // La robe s'affaisse, vide ; le masque roule jusqu'aux pieds du joueur.
    robe: function (p, e) {
      var q = borne(p / 0.6), k = 1 - 0.9 * q * q, b = f.masque;
      c.save(); c.translate(f.centre[0], f.sol - 40); c.scale(1 + 0.25 * q, k); c.translate(-f.centre[0], -(f.sol - 40));
      c.beginPath(); c.rect(-400, -400, 2400, 2000); b.contour.forEach(function (s, n) { c[n ? 'lineTo' : 'moveTo'](s[0], s[1]); }); c.closePath(); c.clip('evenodd');
      pieces(c, e); c.restore();
      var h = borne(p / 0.55), u = doux(borne((p - 0.4) / 0.6));
      morceau(img.corps, b.contour, b.centre[0], b.centre[1], b.centre[0] + (b.arrivee[0] - b.centre[0]) * (0.25 * h + 0.75 * u), b.centre[1] + (b.arrivee[1] - 90 - b.centre[1]) * (1 - chute(h)) + 90 * u, 6.0 * u, 1 + 0.25 * u);
    },
    // Le démon se défait en cendres qui montent, du haut vers le bas.
    cendres: function (p, e) {
      if (!e.pret) { assembler(e); e.pret = true; }
      var g = 40, T = p * 1.5;
      for (var y = -40; y < 1000; y += g) {
        for (var x = 0; x < 1600; x += g) {
          var n = x / g + 97 * (y / g + 2), q = borne((T - 0.1 - 0.55 * borne(y / 1000) - 0.35 * hasard(n)) / 0.5);
          if (q >= 1) { continue; }
          var w = g * (1 - q), dx = q * q * (260 * (hasard(n + 7) - 0.35)) + Math.sin(q * 6 + n) * 18 * q;
          c.drawImage(atelier, (x + MARGE) * 0.75, (y + MARGE) * 0.75, g * 0.75, g * 0.75, x + (g - w) / 2 + dx, y + (g - w) / 2 - 420 * q * q, w + (q ? 0 : 0.8), w + (q ? 0 : 0.8));
        }
      }
      c.save(); c.fillStyle = '#000'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath();   // tas de cendres
      var l = 300 * borne(p * 1.3 - 0.3);
      if (l > 5) { c.moveTo(f.centre[0] - l, f.sol); for (var k = 0; k <= 24; k += 1) { var t = k / 24 * 2 - 1; c.lineTo(f.centre[0] + t * l, f.sol - (1 - t * t) * l * 0.28 - 10 * hasard(k)); } c.closePath(); c.fill(); c.stroke(); }
      c.restore();
    },
    // La bête bascule vers le joueur et s'écroule à ses pieds, hors de vue.
    chute: function (p, e) {
      var q = borne(p / 0.5), k = q * q;
      if (q < 1) { c.save(); c.translate(f.centre[0], f.sol); c.rotate(0.16 * k); c.scale(1 + 0.35 * k, 1 + 0.1 * k); c.translate(-f.centre[0], -f.sol + 1250 * k); pieces(c, e); c.restore(); }
      if (p > 0.42 && p < 1) { [-330, 0, 330].forEach(function (x, n) { c.save(); c.translate(f.centre[0] + x, 1170); c.scale(1.3, 0.8); EFFETS.fumee({ t: 0.12 + (p - 0.42) * 1.8 - n * 0.02, x: 0, y: 0 }); c.restore(); }); }
    }
  };
  function yeux(e, a) {
    c.save(); c.globalAlpha = a; placer(e);
    f.yeux.forEach(function (q) { c.fillStyle = '#fff'; c.beginPath(); c.arc(q[0], q[1], f.oeil, 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(q[0], q[1], f.oeil * 0.35, 0, 7); c.fill(); });
    c.restore();
  }
  // Croissant d'encre blanche cerné de noir, avec des poils de pinceau.
  function arc(a) {
    var A = -0.42, B = 2.35, R = 700, X = 650, Y = 745;
    var d = A + (B - A) * a.q, f = A + (B - A) * a.p; if (f - d < 0.03) { return; }
    function bande(r, ep) {
      c.beginPath(); var n = 36, i, u, an;
      for (i = 0; i <= n; i += 1) { u = i / n; an = -(d + (f - d) * u) - 0.25; c.lineTo(X + Math.cos(an) * r * 1.15, Y + Math.sin(an) * r); }
      for (i = n; i >= 0; i -= 1) { u = i / n; an = -(d + (f - d) * u) - 0.25; var q = ep * Math.pow(u, 0.8) * (1 - Math.pow(u, 14)); c.lineTo(X + Math.cos(an) * (r - q) * 1.15, Y + Math.sin(an) * (r - q)); }
      c.closePath();
    }
    c.save(); c.lineJoin = 'round'; var g = a.fin ? 0.45 : 1;
    [[R, 120 * g], [R - 140 * g, 26 * g], [R + 34, 20 * g], [R - 185 * g, 12 * g]].forEach(function (b) {
      bande(b[0], b[1]); c.lineWidth = 16; c.strokeStyle = '#000'; c.stroke(); c.fillStyle = '#fff'; c.fill();
    });
    c.strokeStyle = '#000';
    for (var k = 0; k < 5; k += 1) { c.lineWidth = 3 + k % 2 * 3; c.beginPath(); var m = d + (f - d) * (0.25 + 0.1 * k), z = d + (f - d) * (0.6 + 0.06 * k); for (var j = 0; j <= 14; j += 1) { var w = -(m + (z - m) * j / 14) - 0.25, rr = R - (22 + k * 16) * g; c.lineTo(X + Math.cos(w) * rr * 1.15, Y + Math.sin(w) * rr); } c.stroke(); }
    c.restore();
  }
  // ---- Effets du coup porté : fumée, étincelles ou entaille (aucun ne montre de sang) ----
  // Le temps ralentit pendant l'arrêt sur image du choc.
  function tempsEffet(t) { return Math.max(0, t < 0.24 ? 0.04 + t * 0.35 : t - 0.116); }
  var EFFETS = {
    // Gerbe de sang : des jets d'encre noire cernés de blanc jaillissent du côté où passe la lame,
    // se rompent en gouttes et retombent en taches sur les dalles.
    sang: function (o) {
      var t = tempsEffet(o.t) + 0.035, formes = [], taches = [], reflets = [], i, n;
      // Où en est, à l'âge a, ce qui est parti dans la direction an à la vitesse v.
      function vol(an, v, a) { var k = (1 - Math.exp(-3 * a)) / 3; return [o.x + Math.cos(an) * v * k, o.y - Math.sin(an) * v * k + 1000 * a * a]; }
      // Langues : [direction, vitesse, grosseur, durée du jet]. Les plus fortes suivent la lame.
      [[2.55, 2500, 34, 0.24], [2.95, 1900, 27, 0.2], [2.2, 2100, 25, 0.17], [3.3, 1350, 21, 0.2], [1.78, 1500, 19, 0.13],
        [2.75, 1300, 24, 0.26], [1.2, 1250, 17, 0.14], [0.6, 1500, 22, 0.17], [0.15, 850, 16, 0.15], [3.75, 750, 17, 0.2]].forEach(function (q) {
        var gauche = [], droite = [], N = 16, sec = 1 - borne((t - 0.5) / 0.6), pts = [], tete = null;
        for (n = 0; n <= N; n += 1) { var u = n / N, a = Math.max(0, t - u * q[3]); pts.push(vol(q[0] - 0.12 * u * (q[0] > 1.57 ? 1 : -1), q[1] * (1 - 0.5 * u), a)); }
        if (pts[0][1] > f.sol - 70) { taches.push([pts[0][0], f.sol - 70 + q[1] * 0.03, q[2] * 1.9]); return; }
        var lache = borne((t - q[3]) / 0.12);        // 1 quand le jet a quitté la plaie : sa queue s'effile
        for (n = 0; n <= N; n += 1) {
          var p = pts[Math.max(0, n - 1)], s = pts[Math.min(N, n + 1)], d = Math.hypot(s[0] - p[0], s[1] - p[1]) || 1, z = n / N;
          var l = q[2] * (0.42 + 0.4 * Math.exp(-z * z * 14) + 0.75 * z * z * (1 - lache)) * (1 - lache * z) * (0.45 + 0.55 * sec);
          if (!n) {                                // la pointe : un demi-rond, comme une goutte
            var cap = Math.atan2(p[1] - s[1], p[0] - s[0]);
            for (var j = 1; j < 8; j += 1) { var g = cap + 1.57 - j / 8 * 3.14; droite.push([p[0] + Math.cos(g) * l, p[1] + Math.sin(g) * l]); }
          }
          gauche.push([pts[n][0] - (s[1] - p[1]) / d * l, pts[n][1] + (s[0] - p[0]) / d * l]);
          droite.unshift([pts[n][0] + (s[1] - p[1]) / d * l, pts[n][1] - (s[0] - p[0]) / d * l]);
        }
        formes.push(gauche.concat(droite)); tete = pts[1];
        if (q[2] > 20 && sec > 0.3) { reflets.push([tete[0], tete[1], q[2] * 0.5 * (0.45 + 0.55 * sec)]); }
      });
      // Gouttes : beaucoup de petites, quelques grosses, en larme dans le sens du mouvement.
      for (i = 0; i < 58; i += 1) {
        var an = 2.35 + (hasard(i + 200) - 0.5) * (i % 3 ? 2.1 : 4.6), v = 600 + 3000 * hasard(i + 260), m = vol(an, v, t), b = vol(an, v, t + 0.012);
        var r = 5 + 21 * Math.pow(hasard(i + 300), 3), sol = f.sol - 130 + 150 * hasard(i + 340);
        if (m[1] > sol) { taches.push([m[0], sol, r * 1.8]); continue; }
        var dir = Math.atan2(b[1] - m[1], b[0] - m[0]), long = 1.3 + Math.min(2.2, Math.hypot(b[0] - m[0], b[1] - m[1]) / 9), larme = [];
        for (n = 0; n <= 12; n += 1) {
          var w = -1.57 + n / 12 * 3.14, X = Math.cos(w) * r, Y = Math.sin(w) * r;
          larme.push([m[0] + X * Math.cos(dir) - Y * Math.sin(dir), m[1] + X * Math.sin(dir) + Y * Math.cos(dir)]);
        }
        larme.push([m[0] - Math.cos(dir) * r * long, m[1] - Math.sin(dir) * r * long]); formes.push(larme);
      }
      c.save(); c.lineJoin = 'round'; c.globalAlpha *= 1 - borne((o.t - 1.2) / 0.5);
      c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 10;
      [true, false].forEach(function (contour) {
        if (!contour) { c.fillStyle = '#000'; }
        c.beginPath();
        taches.forEach(function (q) { c.moveTo(q[0] + q[2], q[1]); c.ellipse(q[0], q[1], q[2], q[2] * 0.3, 0, 0, 7); });
        c.fill(); if (contour) { c.stroke(); }
        formes.forEach(function (q) { c.beginPath(); q.forEach(function (z) { c.lineTo(z[0], z[1]); }); c.closePath(); c.fill(); if (contour) { c.stroke(); } });
      });
      // Un reflet clair sur les plus grosses, pour l'aspect liquide.
      c.lineCap = 'round'; c.lineWidth = 5;
      reflets.forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 3.5, 4.9); c.stroke(); });
      c.restore();
    },
    // Esquilles : le squelette n'a pas de sang, il perd des éclats d'os.
    esquilles: function (o) {
      var t = tempsEffet(o.t); c.save(); c.lineJoin = 'round'; c.strokeStyle = '#000'; c.fillStyle = '#fff'; c.lineWidth = 9;
      c.globalAlpha *= 1 - borne((o.t - 1.15) / 0.5);
      for (var i = 0; i < 34; i += 1) {
        var an = 2.1 + (hasard(i) - 0.5) * 3.4, v = 450 + 1500 * hasard(i + 60), k = (1 - Math.exp(-1.8 * t)) / 1.8;
        var sol = f.sol - 120 + 140 * hasard(i + 90), y = o.y - Math.sin(an) * v * k + 1100 * t * t, pose = y > sol;
        var l = 14 + 34 * hasard(i + 120), e = 6 + 9 * hasard(i + 150);
        c.save(); c.translate(o.x + Math.cos(an) * v * k, pose ? sol : y); c.rotate(pose ? hasard(i) * 0.6 : hasard(i) * 6 + t * (8 + 14 * hasard(i + 180)));
        c.beginPath(); c.moveTo(-l, -e); c.lineTo(l * 0.4, -e * 0.7); c.lineTo(l, 0); c.lineTo(l * 0.5, e * 0.5); c.lineTo(-l * 0.8, e); c.lineTo(-l * 0.55, 0); c.closePath(); c.stroke(); c.fill(); c.restore();
      }
      c.restore();
    },
    // Volutes d'encre : tout le contour blanc d'abord, tout le noir ensuite, pour un seul nuage.
    fumee: function (o) {
      var t = tempsEffet(o.t), ronds = [], i;
      for (i = 0; i < 34; i += 1) {
        var an = 2.5 + (hasard(i) - 0.5) * 4.4, v = 60 + 250 * hasard(i + 60), k = 1 - Math.exp(-4.5 * t);
        var vie = borne((t - 0.05 * hasard(i + 5)) / (0.6 + 0.35 * hasard(i + 31)));
        var r = (38 + 62 * hasard(i + 17)) * Math.min(1, k * 1.7) * Math.pow(1 - vie, 0.6);
        if (r > 2) { ronds.push([o.x + Math.cos(an) * v * k + Math.sin(t * 5 + i) * 14 * k, o.y - Math.sin(an) * v * k * 0.75 - 230 * t * t - 60 * t, r, i]); }
      }
      c.save(); c.fillStyle = '#fff';
      ronds.forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2] + 7, 0, 7); c.fill(); });
      c.fillStyle = '#000';
      ronds.forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.fill(); });
      // Boucles claires à l'intérieur, comme les volutes de la torche.
      c.strokeStyle = '#fff'; c.lineCap = 'round';
      ronds.forEach(function (q) {
        if (q[3] % 2 || q[2] < 24) { return; }
        c.lineWidth = 5; c.beginPath();
        for (var j = 0; j <= 18; j += 1) { var w = j / 18 * 5 + q[3] + t * 2, d = q[2] * (0.72 - j / 18 * 0.5); c.lineTo(q[0] + Math.cos(w) * d, q[1] + Math.sin(w) * d); }
        c.stroke();
      });
      c.restore();
    },
    // Étincelles : traits fins et éclats en losange, projetés par la lame.
    etincelles: function (o) {
      var t = tempsEffet(o.t); c.save(); c.lineJoin = 'round';
      for (var i = 0; i < 52; i += 1) {
        var an = 2.6 + (hasard(i) - 0.5) * 3.6, v = 700 + 3300 * hasard(i * 3 + 9), f = Math.exp(-3.4 * t), k = (1 - f) / 3.4;
        var fin = borne((0.55 + 0.5 * hasard(i + 80) - t) * 4); if (!fin) { continue; }
        var vx = Math.cos(an) * v, vy = -Math.sin(an) * v * 0.85, x = o.x + vx * k, y = o.y + vy * k + 700 * t * t;
        var dir = Math.atan2(vy * f + 1400 * t, vx * f), l = (22 + 0.05 * v * f + 26 * hasard(i + 4)) * fin, e = (i % 4 ? 5 : 12) * fin;
        c.save(); c.translate(x, y); c.rotate(dir); c.beginPath(); c.moveTo(l, 0); c.lineTo(0, e); c.lineTo(-l, 0); c.lineTo(0, -e); c.closePath();
        c.lineWidth = 9; c.strokeStyle = '#000'; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.restore();
      }
      c.restore();
    },
    // Entaille : un trait blanc déchiré suit la lame, puis se referme.
    entaille: function (o) {
      var ouvre = vif(borne(o.t / 0.09)), ferme = 1 - doux(borne((o.t - 0.42) / 0.5)); if (ferme <= 0) { return; }
      var x0 = 1030, y0 = 330, x1 = 440, y1 = 850, n = 22, i, u, haut = [], bas = [];
      var L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
      for (i = 0; i <= n; i += 1) {
        u = i / n * ouvre; var g = 40 * Math.sin(Math.PI * i / n) * ferme, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
        var h = g * (0.45 + 0.9 * hasard(i + 3)), b = g * (0.45 + 0.9 * hasard(i + 44));
        haut.push([x + nx * h, y + ny * h]); bas.unshift([x - nx * b, y - ny * b]);
      }
      c.save(); c.lineJoin = 'miter'; c.beginPath(); haut.concat(bas).forEach(function (q) { c.lineTo(q[0], q[1]); }); c.closePath();
      c.lineWidth = 20; c.strokeStyle = '#000'; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.restore();
    }
  };
  function griffes(g) {
    if (f.marque === 'lame') { taillade(g); return; }
    c.save(); c.globalAlpha *= g.f; c.lineJoin = 'round';
    for (var i = 0; i < 4; i += 1) {
      var x0 = 420 + i * 190, y0 = 130 + Math.abs(i - 1.4) * 50, x1 = x0 + 330, y1 = y0 + 860, p = borne(g.p * 1.3 - i * 0.08), e = 34 - Math.abs(i - 1.5) * 8;
      if (p <= 0) { continue; }
      var X = x0 + (x1 - x0) * p, Y = y0 + (y1 - y0) * p, mx = (x0 + X) / 2, my = (y0 + Y) / 2;
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx + 60 + e, my - 20, X, Y); c.quadraticCurveTo(mx + 60 - e, my + 20, x0, y0); c.closePath();
      c.lineWidth = 20; c.strokeStyle = '#000'; c.stroke(); c.fillStyle = '#fff'; c.fill();
    }
    c.restore();
  }
  // Une seule longue taillade, doublée d'un trait fin.
  function taillade(g) {
    c.save(); c.globalAlpha *= g.f; c.lineJoin = 'round';
    [[330, 230, 1290, 900, 46], [420, 190, 1330, 800, 12]].forEach(function (z) {
      var X = z[0] + (z[2] - z[0]) * g.p, Y = z[1] + (z[3] - z[1]) * g.p, mx = (z[0] + X) / 2, my = (z[1] + Y) / 2 + 90 * g.p;
      c.beginPath(); c.moveTo(z[0], z[1]); c.quadraticCurveTo(mx + z[4], my - z[4], X, Y); c.quadraticCurveTo(mx - z[4], my + z[4], z[0], z[1]); c.closePath();
      c.lineWidth = 20; c.strokeStyle = '#000'; c.stroke(); c.fillStyle = '#fff'; c.fill();
    });
    c.restore();
  }
  function eclat(o) {
    var k = vif(borne(o.t / 0.16)), v = borne(1 - (o.t - 0.3) / 0.35); if (v <= 0) { return; }
    c.save(); c.translate(o.x, o.y); c.scale(o.g || 1, o.g || 1); c.lineJoin = 'round'; c.globalAlpha *= v;
    for (var i = 0; i < 18; i += 1) {
      var an = i / 18 * 6.283 + hasard(i) * 0.25, a = 90 * k + 260 * borne(o.t / 0.6), b = a + (120 + 230 * hasard(i + 3)) * k, l = 0.045;
      c.beginPath(); c.moveTo(Math.cos(an - l) * a, Math.sin(an - l) * a); c.lineTo(Math.cos(an) * b, Math.sin(an) * b); c.lineTo(Math.cos(an + l) * a, Math.sin(an + l) * a); c.closePath();
      c.lineWidth = 14; c.strokeStyle = '#000'; c.stroke(); c.fillStyle = '#fff'; c.fill();
    }
    c.restore();
  }

  function dessiner(e, T) {
    var k = toile.width / 1600, n = Math.floor(T * 24), s = e.secousse;
    c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, 1600, 1200);
    c.save();
    c.translate(800 + (hasard(n) - 0.5) * 2 * s, 600 + (hasard(n + 40) - 0.5) * 2 * s); c.rotate(e.cam.r); c.scale(e.cam.z, e.cam.z); c.translate(-e.cam.x, -e.cam.y);
    decor(T);
    if (e.nuit) { c.fillStyle = 'rgba(0,0,0,' + e.nuit + ')'; c.fillRect(-200, -200, 2000, 1600); }
    if (e.traine > 0.02) { for (var i = 3; i > 0; i -= 1) { var x = e.s.x; e.s.x = x + i * 85 * e.traine; creature(e, false, 0.2 * e.traine); e.s.x = x; } }
    // Dans le noir, un liseré blanc détache la silhouette.
    if (e.nuit > 0.3 && !e.s.ombre && !e.s.fin) {
      assembler(e, '#fff');
      for (var j = 0; j < 8; j += 1) { c.save(); c.translate(Math.cos(j * 0.785) * 6, Math.sin(j * 0.785) * 6); creature(e, true, borne((e.nuit - 0.3) * 2)); c.restore(); }
    }
    if (e.s.ombre < 1) { creature(e, false, 1); }
    if (e.s.ombre) { assembler(e, '#000'); creature(e, true, e.s.ombre); yeux(e, e.s.ombre * borne((T0(e) - 0.15) / 0.4)); c.save(); placer(e); pieces(c, e, 'feux'); c.restore(); }
    if (e.arc && epee) { arc(e.arc); }
    // Un coup de poing : un choc, sans sang ni trace de lame.
    if (e.effet && !e.effet.nom && !epee) { eclat({ t: e.effet.t, x: e.effet.x, y: e.effet.y }); }
    else if (e.effet) { EFFETS[e.effet.nom || f.effet](e.effet); }
    if (epee) { calque(communs.epee, 1100, -500, 1760, 1420, e.p); }
    if (e.griffes) { griffes(e.griffes); }
    if (e.brise ? e.brise === 1 : bouclier) { calque(communs.bouclier, -400, 0, 130, 1160, e.b); }
    if (e.eclat) { eclat(e.eclat); }
    c.restore();
    if (e.bord) {
      var g = c.createRadialGradient(800, 600, 420, 800, 600, 1000); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + 0.95 * e.bord + ')');
      c.fillStyle = g; c.fillRect(0, 0, 1600, 1200);
    }
  }
  function T0(e) { return e.t || 0; }

  // Image d'une phase à l'instant t (T : horloge du repos).
  function image(nom, t, T) {
    var e = repos(reduit ? 0 : T); e.t = t;
    if (nom) { PHASES[nom].jeu(e, t); if (reduit) { e.secousse = 0; e.cam = { z: 1.03, x: 800, y: 600, r: 0 }; } }
    dessiner(e, T);
  }

  function charger(noms, dossier) {
    var lot = {};
    return Promise.all(noms.map(function (n) {
      return new Promise(function (oui, non) { var i = new Image(); i.onload = function () { lot[n] = i; oui(); }; i.onerror = non; i.src = 'images/' + dossier(n) + '.webp'; });
    })).then(function () { return lot; });
  }

  // ---- Déroulement -----------------------------------------------------
  var pret = null, installee = null, phase = null, debut = 0, actif = false, tours = 0;
  function boucle(h) {
    if (!actif) { return; }
    var moi = tours;
    if (!document.hidden) {
      var t = (performance.now() - debut) / 1000;
      if (phase && !PHASES[phase].fin && t > (reduit ? 1.8 : PHASES[phase].duree)) { phase = null; }
      if (reduit) { image(phase, phase ? (PHASES[phase].fin && t > 1.2 ? PHASES[phase].duree : PHASES[phase].pose) : 0, 0); }
      else { image(phase, phase ? Math.min(t, PHASES[phase].duree) : 0, h / 1000); }
    }
    if (reduit) { setTimeout(function () { if (moi === tours) { requestAnimationFrame(boucle); } }, 200); } else { requestAnimationFrame(boucle); }
  }
  return {
    // Seuls les calques de la dernière créature sont gardés, pour ménager la mémoire du téléphone.
    installer: function (canvas, id, fiche) {
      if (id === installee) { return pret; }
      var g = {}; Object.keys(PAR_DEFAUT).forEach(function (k) { g[k] = fiche[k] === undefined ? PAR_DEFAUT[k] : fiche[k]; });
      ['morceaux', 'bonnet', 'masque'].forEach(function (k) { g[k] = fiche[k]; });
      installee = id;
      pret = Promise.all([
        communs.epee ? communs : charger(['epee', 'bouclier'], function (n) { return 'commun/' + n; }),
        charger(['decor'].concat(g.calques.map(function (q) { return q.nom; })), function (n) { return n === 'decor' ? g.decor : id + '/' + n; })
      ]).then(function (lots) {
        if (installee !== id) { return false; }        // une autre créature est arrivée entre-temps
        toile = canvas; c = canvas.getContext('2d'); communs = lots[0]; img = lots[1]; f = g;
        return true;
      }, function (erreur) { if (installee === id) { installee = null; } throw erreur; });
      return pret;
    },
    jouer: function (nom) {
      if (nom && !PHASES[nom]) { nom = null; }
      if (nom || !actif) { phase = nom; debut = performance.now(); }
      if (actif) { return; }
      actif = true; tours += 1;
      requestAnimationFrame(boucle);
    },
    arreter: function () { actif = false; tours += 1; phase = null; },
    equiper: function (e, b) { epee = e; bouclier = b; },
    reduire: function (v) { reduit = v; },
    image: image,      // une image précise, pour les essais : image(phase, seconde, horloge)
    PHASES: PHASES
  };
})();
