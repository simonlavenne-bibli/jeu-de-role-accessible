/**
 * des3d.js — Dés à six faces en 3D, avec le bruit des dés qui roulent.
 *
 * Utilisé par essais/des.html et essais/combats.html. Sans bibliothèque :
 * la 3D vient du CSS du navigateur, le son est fabriqué avec Web Audio.
 *
 *   Des3D.lancer(tapis, [4, 6]).then(function () { ... });
 *   Des3D.attendre(tapis, 1)   le dé attend que le joueur le lance, au doigt ou par un bouton (voir plus bas)
 *
 * Les valeurs sont déjà tirées par le jeu : le module ne fait que les montrer.
 * Le tapis est décoratif (aria-hidden) : le jeu écrit toujours le résultat en texte.
 */
(function () {
  'use strict';

  var DUREE = 1500;   // durée d'un lancer, en millisecondes
  var REBONDS = 3;    // nombre de rebonds sur la table

  // Styles du tapis et des dés, ajoutés une seule fois à la page.
  var style = document.createElement('style');
  style.textContent = [
    '.tapis-des { position: relative; height: 18rem; border: 3px solid var(--encre, #fff); overflow: hidden; perspective: 700px; perspective-origin: 50% -30%; }',
    '.tapis-des .emplacement { position: absolute; left: 0; top: 0; transform-style: preserve-3d; will-change: transform; }',
    '.tapis-des .ombre { position: absolute; left: 0; top: 0; border-radius: 50%; background: radial-gradient(closest-side, rgba(255,255,255,0.25), rgba(255,255,255,0)); will-change: transform, opacity; }',
    '.tapis-des .de { position: absolute; left: 0; top: 0; transform-style: preserve-3d; }',
    '.tapis-des .face { position: absolute; left: 0; top: 0; background: linear-gradient(145deg, #fff 55%, #d6d6d6); border: 2px solid #000; border-radius: 14%; display: grid; grid-template: repeat(3, 1fr) / repeat(3, 1fr); padding: 12%; backface-visibility: hidden; -webkit-backface-visibility: hidden; }',
    '.tapis-des .face i { width: 72%; height: 72%; margin: auto; border-radius: 50%; background: #000; visibility: hidden; }',
    '.tapis-des .face i.on { visibility: visible; }'
  ].join('\n');
  document.head.appendChild(style);

  function entre(a, b) { return a + Math.random() * (b - a); }
  function animationsReduites() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // ---------------------------------------------------------------------
  // CONSTRUCTION D'UN DÉ
  // ---------------------------------------------------------------------
  // Faces opposées : 1-6, 2-5, 3-4. Points allumés dans la grille 3 × 3 (cases 0 à 8).
  var POINTS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  // Place de chaque face sur le cube, et rotation qui l'amène face au joueur.
  var FACES = [
    { valeur: 1, place: 'translateZ(D)', vers: [0, 0] },
    { valeur: 6, place: 'rotateY(180deg) translateZ(D)', vers: [0, 180] },
    { valeur: 3, place: 'rotateY(90deg) translateZ(D)', vers: [0, -90] },
    { valeur: 4, place: 'rotateY(-90deg) translateZ(D)', vers: [0, 90] },
    { valeur: 2, place: 'rotateX(90deg) translateZ(D)', vers: [-90, 0] },
    { valeur: 5, place: 'rotateX(-90deg) translateZ(D)', vers: [90, 0] }
  ];
  var ORIENTATION = {};
  FACES.forEach(function (f) { ORIENTATION[f.valeur] = f.vers; });

  function fabriquerDe(tapis, taille) {
    var emplacement = document.createElement('div');
    emplacement.className = 'emplacement';
    // Même taille que le dé : il tourne autour de son centre, pas de son coin.
    emplacement.style.width = emplacement.style.height = taille + 'px';
    var ombre = document.createElement('div');
    ombre.className = 'ombre';
    ombre.style.width = ombre.style.height = (taille * 1.5) + 'px';
    var de = document.createElement('div');
    de.className = 'de';
    de.style.width = de.style.height = taille + 'px';
    FACES.forEach(function (f) {
      var face = document.createElement('div');
      face.className = 'face';
      face.style.width = face.style.height = taille + 'px';
      face.style.transform = f.place.replace('D', (taille / 2) + 'px');
      for (var i = 0; i < 9; i += 1) {
        var point = document.createElement('i');
        if (POINTS[f.valeur].indexOf(i) >= 0) { point.className = 'on'; }
        face.appendChild(point);
      }
      de.appendChild(face);
    });
    emplacement.appendChild(de);
    tapis.appendChild(ombre);
    tapis.appendChild(emplacement);
    return { emplacement: emplacement, ombre: ombre };
  }

  // ---------------------------------------------------------------------
  // SON : chocs secs sur le bois, fabriqués par le programme
  // ---------------------------------------------------------------------
  var audio = null;
  var bruit = null;

  // À appeler pendant un appui du joueur : iPhone n'autorise le son qu'à ce moment-là.
  function preparerSon() {
    if (!window.Mixeur || !Mixeur.preparer()) { return false; }
    if (!audio) {
      audio = Mixeur.contexte();   // le contexte unique de la page (audio.js)
      // Une seconde de bruit blanc, réutilisée pour chaque choc.
      bruit = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      var donnees = bruit.getChannelData(0);
      for (var i = 0; i < donnees.length; i += 1) { donnees[i] = Math.random() * 2 - 1; }
    }
    return true;
  }

  // Un choc : bruit filtré très court, plus grave et plus fort pour un rebond,
  // plus aigu et plus léger quand le dé roule. pan : -1 (gauche) à 1 (droite).
  function choc(instant, force, pan) {
    var source = audio.createBufferSource();
    source.buffer = bruit;
    var filtre = audio.createBiquadFilter();
    filtre.type = 'bandpass';
    filtre.frequency.value = entre(1800, 3200) - force * 900;
    filtre.Q.value = entre(4, 8);
    var volume = audio.createGain();
    var duree = 0.03 + force * 0.05;
    volume.gain.setValueAtTime(0.0001, instant);
    volume.gain.exponentialRampToValueAtTime(0.15 + force * 0.85, instant + 0.003);
    volume.gain.exponentialRampToValueAtTime(0.0001, instant + duree);
    source.connect(filtre);
    filtre.connect(volume);
    var sortie = volume;
    if (audio.createStereoPanner) {
      var panneau = audio.createStereoPanner();
      panneau.pan.value = Math.max(-1, Math.min(1, pan));
      volume.connect(panneau);
      sortie = panneau;
    }
    sortie.connect(Mixeur.couche('bruitages'));
    source.start(instant, entre(0, 0.9), duree + 0.02);
  }

  // Tous les chocs d'un dé, calés sur ses rebonds (voir hauteur()).
  function programmerSon(debut, duree, pan) {
    for (var k = 1; k <= REBONDS; k += 1) {
      var t = k / (REBONDS + 1);
      choc(debut + t * duree + entre(0, 0.01), 1 - t * 0.7, pan);
    }
    // Le dé roule après le dernier rebond : petits chocs de plus en plus espacés.
    var instant = REBONDS / (REBONDS + 1);
    var pas = 0.035;
    while (instant < 0.97) {
      instant += pas;
      pas *= 1.35;
      choc(debut + instant * duree, 0.25 * (1 - instant), pan);
    }
  }

  // ---------------------------------------------------------------------
  // MOUVEMENT
  // ---------------------------------------------------------------------
  function ralenti(p) { return 1 - Math.pow(1 - p, 3); }

  // Hauteur au-dessus de la table : des rebonds de plus en plus petits,
  // puis le dé reste posé et roule jusqu'à l'arrêt.
  function hauteur(p) {
    var fin = REBONDS / (REBONDS + 1);
    if (p >= fin) { return 0; }
    var phase = p * (REBONDS + 1);
    var k = Math.floor(phase);
    return Math.sin((phase - k) * Math.PI) * Math.pow(0.45, k);
  }

  // cible : hauteur de l'image, quand le tapis est plus grand qu'elle.
  function tailleDuDe(tapis, nombre, cible) {
    var haut = cible || tapis.clientHeight;
    var lignes = Math.ceil(nombre / Math.min(nombre, 3));
    return Math.min(nombre > 3 ? 58 : Math.max(76, Math.min(120, haut / 4)), tapis.clientWidth / 4.5, haut / (lignes * 1.6));
  }

  /**
   * Le chemin du dé, dans le sens du geste. Lancé vers un côté, il finit contre ce côté, et rebondit au
   * besoin sur le haut ou le bas en perdant de l'élan. Lancé vers le haut ou le bas, il s'arrête contre ce bord.
   * Coordonnées du centre du dé ; demi : la moitié de sa largeur. Rend une fonction : part du trajet (0 à 1) -> [x, y].
   */
  function tracer(p, v, largeur, haut, demi, obstacles) {
    var bas = haut - demi;
    function borne(n, a, b) { return Math.max(a, Math.min(b, n)); }
    // La plus haute place libre pour un dé centré en x : contre le bord, ou contre le bas d'un compteur.
    function plafond(x) {
      return Math.min(bas, (obstacles || []).reduce(function (y, o) { return x + demi > o.gauche && x - demi < o.droite ? Math.max(y, o.bas + demi) : y; }, demi));
    }
    var x1, y1;
    if (Math.abs(v[0]) < Math.abs(v[1]) * 0.5) {          // surtout vers le haut ou le bas
      x1 = borne(p[0] + v[0] / Math.abs(v[1]) * Math.abs((v[1] > 0 ? bas : demi) - p[1]), demi, largeur - demi);
      y1 = v[1] > 0 ? bas : plafond(x1);
      return function (e) { return [p[0] + (x1 - p[0]) * e, p[1] + (y1 - p[1]) * e]; };
    }
    x1 = v[0] > 0 ? largeur - demi : demi;
    var pente = v[1] / Math.abs(v[0]), total = Math.abs(x1 - p[0]), libre = plafond(x1);
    var sommet = Math.min(p[1], libre);
    function hauteurA(e) {
      var reste = total * e, y = p[1], sens = pente;
      for (var k = 0; k < 4 && Math.abs(sens) > 0.001; k += 1) {
        var mur = sens > 0 ? bas : sommet, jusque = Math.max(0, (mur - y) / sens);
        if (jusque >= reste) { return y + sens * reste; }
        y = mur; reste -= jusque; sens *= -0.4;
      }
      return y;
    }
    var ecart = Math.max(0, libre - hauteurA(1));   // parti plus haut que la place libre : il s'en écarte en route
    return function (e) { return [p[0] + (x1 - p[0]) * e, hauteurA(e) + ecart * e]; };
  }

  /**
   * Même chose quand le dé part du bas de l'écran, sous l'image. Il va tout droit, du côté visé, et finit
   * toujours sur l'image : lancé presque à plat, il monte un peu plus que le doigt. Lancé vers le bas, il
   * rebondit d'abord sur le bas de l'écran.
   */
  function tracerDepuisLeBas(p, v, largeur, haut, demi, obstacles, sol) {
    var bas = haut - demi, points = [p];
    function plafond(x) {
      return Math.min(bas, (obstacles || []).reduce(function (y, o) { return x + demi > o.gauche && x - demi < o.droite ? Math.max(y, o.bas + demi) : y; }, demi));
    }
    function borne(n) { return Math.max(demi, Math.min(largeur - demi, n)); }
    if (v[1] > 0) {
      var bond = Math.max(0, sol - demi - p[1]);
      points.push([borne(p[0] + v[0] / Math.max(v[1], Math.abs(v[0])) * bond), p[1] + bond]);
    }
    var q = points[points.length - 1], monte = Math.abs(v[1]), x, y;
    var cote = v[0] > 0 ? largeur - demi : demi;
    var yCote = v[0] ? q[1] - monte / Math.abs(v[0]) * Math.abs(cote - q[0]) : -Infinity;
    if (yCote > demi) { x = cote; y = Math.min(bas, yCote); }                    // il touche d'abord le côté
    else { x = borne(q[0] + v[0] / monte * (q[1] - demi)); y = demi; }           // il touche d'abord le haut
    points.push([x, Math.max(y, plafond(x))]);
    var longueurs = points.slice(1).map(function (b, i) { return Math.hypot(b[0] - points[i][0], b[1] - points[i][1]); });
    var total = longueurs.reduce(function (a, b) { return a + b; }, 0);
    return function (e) {
      var reste = total * e, k = 0;
      while (k < longueurs.length - 1 && reste > longueurs[k]) { reste -= longueurs[k]; k += 1; }
      var t = longueurs[k] ? Math.min(1, reste / longueurs[k]) : 1, a = points[k], b = points[k + 1];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    };
  }

  // Le dé roule dans le sens où il avance : sa face visible part vers l'avant.
  function rouler(dx, dy, degres) { return Math.hypot(dx, dy) < 0.5 ? '' : 'rotate3d(' + (-dy) + ',' + dx + ',0,' + degres + 'deg) '; }

  /**
   * Pose un ou plusieurs dés sur le tapis, sans montrer leur valeur, et attend que le joueur les lance :
   * glisser dans une direction, ou un simple appui. L'image entière répond : il ne faut pas viser.
   * Le geste ne change jamais le résultat, déjà tiré par le jeu.
   * @param {object} [options]  cible : hauteur de l'image, si le tapis descend plus bas qu'elle ; le dé attend alors
   *                            en bas de l'écran, sous le pouce, plus bas que « libre » (bas du bouton)
   * @returns {{ geste: Promise, lancer: function }}  geste : à passer à lancer() ; lancer : pour un bouton
   */
  function attendre(tapis, nombre, options) {
    var cible = options && options.cible;
    tapis.classList.add('tapis-des', 'attend');
    tapis.textContent = '';
    var taille = tailleDuDe(tapis, nombre, cible);
    // Au milieu, devant le joueur : il y a de la place pour lancer de chaque côté.
    var depart = [(tapis.clientWidth - nombre * taille * 1.2 + taille * 0.2) / 2, tapis.clientHeight - taille * 1.7];
    // Assez loin du bord : tout en bas, l'iPhone prend le glissement pour lui.
    if (cible) { depart[1] = Math.min(tapis.clientHeight - taille - 12, Math.max(options.libre + taille * 0.3, tapis.clientHeight - taille - 70)); }
    var place = depart.slice();
    tapis.style.perspectiveOrigin = cible ? '50% ' + (depart[1] - taille) + 'px' : '50% 20%';
    var des = [];
    for (var i = 0; i < nombre; i += 1) { des.push(fabriquerDe(tapis, taille)); }
    function poser() {
      des.forEach(function (d, i) {
        var x = place[0] + i * taille * 1.2;
        d.emplacement.style.transform = 'translate3d(' + x + 'px,' + place[1] + 'px,0) ' + rouler(place[0] - depart[0], place[1] - depart[1], Math.hypot(place[0] - depart[0], place[1] - depart[1]) / taille * 80) + 'rotateX(-28deg) rotateY(35deg)';
        d.ombre.style.transform = 'translate(' + (x - taille * 0.25) + 'px,' + (place[1] - taille * 0.1) + 'px)';
      });
    }
    poser();

    var finir;
    var promesse = new Promise(function (r) { finir = r; });
    var trace = null;   // positions du doigt : [x, y, instant]
    function point(e) { return [e.clientX, e.clientY, e.timeStamp]; }
    function appui(e) {
      if (trace || (e.button !== undefined && e.button > 0)) { return; }
      e.preventDefault();
      trace = [point(e)];
      tapis.classList.add('tenu');
      try { tapis.setPointerCapture(e.pointerId); } catch (x) { /* sans importance */ }
    }
    function glisse(e) {
      if (!trace) { return; }
      trace.push(point(e));
      var c = trace[0], d = trace[trace.length - 1];
      // Le dé suit le doigt sur une courte distance : il lui reste ensuite du chemin à parcourir.
      var dx = d[0] - c[0], dy = d[1] - c[1], frein = Math.min(1, taille * (cible ? 2.2 : 1.2) / (Math.hypot(dx, dy) || 1));
      place = [Math.max(0, Math.min(tapis.clientWidth - taille, depart[0] + dx * frein)),
               Math.max(0, Math.min(tapis.clientHeight - taille, depart[1] + dy * frein))];
      poser();
    }
    function leve(e) {
      if (!trace) { return; }
      trace.push(point(e));
      var c = trace[0], d = trace[trace.length - 1];
      if (Math.hypot(d[0] - c[0], d[1] - c[1]) < 12) { lancerDe(null); return; }
      // La direction des 100 derniers millièmes de seconde ; doigt arrêté avant de lâcher : celle de tout le geste.
      var recent = trace.filter(function (q) { return d[2] - q[2] <= 100; })[0];
      if (Math.hypot(d[0] - recent[0], d[1] - recent[1]) < 8) { recent = c; }
      lancerDe([d[0] - recent[0], d[1] - recent[1]]);
    }
    function annule() { trace = null; tapis.classList.remove('tenu'); place = depart.slice(); poser(); }   // geste interrompu par le téléphone
    var ecoutes = { pointerdown: appui, pointermove: glisse, pointerup: leve, pointercancel: annule };
    Object.keys(ecoutes).forEach(function (n) { tapis.addEventListener(n, ecoutes[n]); });

    function lancerDe(direction) {
      Object.keys(ecoutes).forEach(function (n) { tapis.removeEventListener(n, ecoutes[n]); });
      tapis.classList.remove('attend', 'tenu');
      finir({ depart: place, direction: direction });
    }
    return { geste: promesse, lancer: function () { lancerDe(null); } };
  }

  /**
   * Fait rouler les dés sur le tapis et s'arrêter sur les valeurs données.
   * @param {HTMLElement} tapis  conteneur ; reçoit la classe « tapis-des »
   * @param {number[]} valeurs   résultats déjà tirés par le jeu (1 à 6)
   * @param {object} [options]   bord: true   le dé finit sa course contre un bord : à droite en bas, ou selon le geste
   *                             geste        ce que rend attendre() : { depart: [x, y], direction: [dx, dy] }
   *                             cible        hauteur de l'image, si le tapis descend plus bas qu'elle
   *                             obstacles    [{ gauche, droite, bas }] : compteurs posés en haut de l'image, à ne pas couvrir
   * @returns {Promise} résolue quand tous les dés sont arrêtés
   */
  function lancer(tapis, valeurs, options) {
    var o = options || {}, bord = !!o.bord, geste = o.geste || {};
    return new Promise(function (fini) {
      preparerSon();
      tapis.classList.add('tapis-des');
      tapis.textContent = '';
      var nombre = valeurs.length;
      var largeur = tapis.clientWidth;
      var haut = o.cible || tapis.clientHeight;   // o.cible : le dé part de plus bas que l'image et finit dessus
      var parLigne = Math.min(nombre, 3);
      var lignes = Math.ceil(nombre / parLigne);
      var taille = tailleDuDe(tapis, nombre, o.cible);

      // Arrivée contre le bord, vue presque de face : une seule valeur se lit, sans hésiter avec le dessus.
      // La perspective (700 px, voir les styles) grossit la face avant : on en tient compte pour que le dé
      // touche le bord sans être coupé.
      var grossi = 700 / (700 - taille / 2);
      var demi = taille * 0.57 * grossi + 2;
      var but = null, trajet = null, oeil = null;
      var depart = geste.depart ? [geste.depart[0] + taille / 2, geste.depart[1] + taille / 2] : [-taille * 1.2, haut * 0.35];
      if (bord) {
        // Sans direction (appui, bouton, lancer automatique) : vers la droite, jusqu'en bas.
        trajet = geste.direction && o.cible ? tracerDepuisLeBas(depart, geste.direction, largeur, haut, demi, o.obstacles, tapis.clientHeight) : geste.direction ? tracer(depart, geste.direction, largeur, haut, demi, o.obstacles) :
          function (e) { return [depart[0] + (largeur - demi - depart[0]) * e, depart[1] + (haut - demi - depart[1]) * e]; };
        but = trajet(1);
        oeil = [but[0] + (largeur / 2 - but[0]) * 0.4, but[1] + (haut / 2 - but[1]) * 0.4];
      }
      tapis.style.perspectiveOrigin = bord ? oeil[0] + 'px ' + oeil[1] + 'px' : '';
      // Coin du dé i pour une part e du trajet ; la correction de perspective ne compte qu'à l'arrivée.
      function surLeTrajet(i, e) {
        var q = trajet(e), cote = but[0] > largeur / 2 ? -1 : 1;
        var x = q[0] + cote * i * demi * 2.1, y = q[1];
        return [x + ((oeil[0] - x) * (1 - 1 / grossi)) * e - taille / 2, y + ((oeil[1] - y) * (1 - 1 / grossi)) * e - taille / 2];
      }
      // Autant de tours que de chemin, et jamais la face finale au départ.
      var chemin = bord ? Math.hypot(but[0] - depart[0], but[1] - depart[1]) : 0;
      var degres = 360 * Math.max(1, Math.round(chemin / (taille * 1.3))) + 140;

      var des = valeurs.map(function (valeur, i) {
        var colonne = i % parLigne;
        var ligne = Math.floor(i / parLigne);
        // Position d'arrivée : les dés se posent côte à côte, sans se chevaucher.
        var orientation = ORIENTATION[valeur];
        return {
          objet: fabriquerDe(tapis, taille),
          rang: i,
          depart: [-taille * 1.5 - entre(0, 60), entre(-taille, haut * 0.6)],
          fin: bord ? surLeTrajet(i, 1) : [largeur * (colonne + 0.5) / parLigne - taille / 2 + entre(-8, 8),
                haut * (ligne + 0.5) / lignes - taille / 2 + entre(-6, 6)],
          rotX: orientation[0], rotY: orientation[1],
          toursX: Math.round(entre(2, 4)) * 360 * (Math.random() < 0.5 ? -1 : 1),
          toursY: Math.round(entre(2, 4)) * 360 * (Math.random() < 0.5 ? -1 : 1),
          rotZdepart: entre(-180, 180), rotZfin: bord ? entre(-8, 8) : entre(-18, 18),
          decalage: entre(0, 0.06)
        };
      });

      function placer(d, p) {
        var e = ralenti(p);
        var x = d.depart[0] + (d.fin[0] - d.depart[0]) * e;
        var y = d.depart[1] + (d.fin[1] - d.depart[1]) * e;
        var h = hauteur(p) * taille * 1.2;
        var reste = 1 - e;
        if (bord) {
          // Vu d'en haut : un rebond rapproche le dé de l'œil, sans le dévier de sa route.
          var q = surLeTrajet(d.rang, e), dx = but[0] - depart[0], dy = but[1] - depart[1];
          d.objet.emplacement.style.transform = 'translate3d(' + q[0] + 'px,' + q[1] + 'px,' + h + 'px) ' + rouler(dx, dy, -degres * reste) +
            'rotateZ(' + d.rotZfin + 'deg) rotateX(' + d.rotX + 'deg) rotateY(' + d.rotY + 'deg)';
          d.objet.ombre.style.transform = 'translate(' + (q[0] - taille * 0.25) + 'px,' + (q[1] - taille * 0.1) + 'px) scale(' + (1 - h / (taille * 3)) + ')';
          d.objet.ombre.style.opacity = String(1 - h / (taille * 2));
          return;
        }
        var rx = d.rotX + d.toursX * reste;
        var ry = d.rotY + d.toursY * reste;
        var rz = d.rotZfin + (d.rotZdepart - d.rotZfin) * reste;
        d.objet.emplacement.style.transform =
          'translate3d(' + x + 'px,' + (y - h) + 'px,' + (h * 0.6) + 'px) rotateZ(' + rz + 'deg) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
        d.objet.ombre.style.transform = 'translate(' + (x - taille * 0.25) + 'px,' + (y - taille * 0.1) + 'px) scale(' + (1 - h / (taille * 3)) + ')';
        d.objet.ombre.style.opacity = String(1 - h / (taille * 2));
      }

      function conclure() {
        des.forEach(function (d) { placer(d, 1); });
        fini();
      }

      if (animationsReduites()) {
        // Animations réduites : les dés apparaissent posés, avec un seul choc.
        if (audio) { choc(audio.currentTime + 0.01, 0.6, 0); }
        conclure();
        return;
      }

      if (audio) {
        var maintenant = audio.currentTime + 0.02;
        des.forEach(function (d) {
          programmerSon(maintenant + d.decalage * DUREE / 1000, (1 - d.decalage) * DUREE / 1000,
            (d.fin[0] + taille / 2) / largeur * 2 - 1);
        });
      }

      var debut = null;
      function image(instant) {
        if (debut === null) { debut = instant; }
        var ecoule = (instant - debut) / DUREE;
        des.forEach(function (d) {
          placer(d, Math.max(0, Math.min(1, (ecoule - d.decalage) / (1 - d.decalage))));
        });
        if (ecoule < 1) { requestAnimationFrame(image); } else { conclure(); }
      }
      requestAnimationFrame(image);
    });
  }

  window.Des3D = { lancer: lancer, attendre: attendre, preparerSon: preparerSon, DUREE: DUREE };
})();
