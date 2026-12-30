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
  // Sur une image, la vitesse de départ est la même dans toutes les directions : c'est la durée qui suit la
  // longueur du chemin. En pixels par seconde, pour un tapis large comme un téléphone.
  var VITESSE = 700, LARGEUR_TELEPHONE = 374;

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
  function programmerSon(debut, duree, pan, rebonds) {
    for (var k = 1; k <= rebonds; k += 1) {
      var t = k / (rebonds + 1);
      choc(debut + t * duree + entre(0, 0.01), 1 - t * 0.7, pan);
    }
    // Le dé roule après le dernier rebond : petits chocs de plus en plus espacés.
    var instant = rebonds / (rebonds + 1);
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
  // Sur une image : la vitesse baisse régulièrement jusqu'à l'arrêt, comme un vrai dé freiné par le sol.
  // (Avec ralenti(), il perdait presque tout son élan en arrivant au cadre, puis se traînait.)
  function freine(p) { return 1 - (1 - p) * (1 - p); }

  // Hauteur au-dessus de la table : des rebonds de plus en plus petits,
  // puis le dé reste posé et roule jusqu'à l'arrêt.
  function hauteur(p, rebonds) {
    var fin = rebonds / (rebonds + 1);
    if (p >= fin) { return 0; }
    var phase = p * (rebonds + 1);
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
   * Le chemin du dé, dans le sens du geste, en lignes droites d'un rebond à l'autre. Il va jusqu'au bord visé,
   * y rebondit, et redescend en roulant : il finit toujours
   * en bas de l'image, aux pieds de la créature, jamais sur son visage. Lancé vers le bas, il rebondit
   * d'abord sur « sol », le bas de l'écran.
   * p, v : départ et direction ; demi : la moitié de la largeur du dé ; tout se mesure au centre du dé.
   * Rend la liste des points.
   */
  function tracer(p, v, largeur, haut, demi, obstacles, sol) {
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
    var parLeCote = yCote > demi;
    var sens = v[0] > 0 ? 1 : -1;
    if (parLeCote && monte > Math.abs(v[0]) * 0.2) {
      // Il touche un côté : il y rebondit, continue à monter en revenant un peu vers le milieu, puis redescend.
      points.push([cote, yCote]);
      var pente = Math.min(1, Math.abs(v[0]) / monte) * 0.18;
      var haute = plafond(borne(cote - sens * (yCote - demi) * pente));
      y = Math.min(yCote, haute);
      x = borne(cote - sens * (yCote - y) * pente);
      y = Math.min(yCote, Math.max(y, plafond(x)));
      points.push([x, y]);
      // Lancé vers un côté, il finit de ce côté.
      x -= sens * Math.max(0, bas - y) * pente;
      points.push([sens > 0 ? Math.max(largeur / 2, x) : Math.min(largeur / 2, x), bas]);
      return points;
    }
    if (parLeCote) { points.push([cote, bas]); return points; }                  // presque à plat : droit vers le côté
    x = borne(q[0] + v[0] / monte * (q[1] - demi));                              // il touche d'abord le haut
    y = plafond(x);
    points.push([x, y]);
    var chute = bas - y;
    if (chute > 3) {
      // Il redescend en continuant dans le même sens.
      if (Math.abs(v[0]) <= monte * 0.05) { sens = Math.random() < 0.5 ? -1 : 1; }
      points.push([borne(x + sens * chute * 0.35), bas]);
    }
    return points;
  }

  // Le dé roule dans le sens où il avance : sa face visible part vers l'avant.
  function rouler(dx, dy, degres) { return Math.hypot(dx, dy) < 0.5 ? '' : 'rotate3d(' + (-dy) + ',' + dx + ',0,' + degres + 'deg) '; }

  /**
   * Pose un ou plusieurs dés sur le tapis, sans montrer leur valeur, et attend que le joueur les lance :
   * glisser dans une direction, ou un simple appui. L'image entière répond : il ne faut pas viser.
   * Le geste ne change jamais le résultat, déjà tiré par le jeu.
   * @param {object} [options]  cible : hauteur de l'image, si le tapis descend plus bas qu'elle ; le dé attend alors
   *                            en bas de l'écran, sous le pouce, juste au-dessus du bouton
   *                            bouton : le bouton qui lance aussi le dé ; un glissement commencé dessus compte
   * @returns {{ geste: Promise, lancer: function }}  geste : à passer à lancer() ; lancer : pour un bouton
   */
  function attendre(tapis, nombre, options) {
    var cible = options && options.cible, bouton = options && options.bouton;
    tapis.classList.add('tapis-des', 'attend');
    tapis.textContent = '';
    var taille = tailleDuDe(tapis, nombre, cible);
    // Au milieu, devant le joueur : il y a de la place pour lancer de chaque côté.
    var depart = [(tapis.clientWidth - nombre * taille * 1.2 + taille * 0.2) / 2, tapis.clientHeight - taille * 1.7];
    // Rien entre le dé et l'image : le bouton est dessous, et l'éloigne du bord, où l'iPhone prend le glissement pour lui.
    if (cible) { depart[1] = bouton.getBoundingClientRect().top - tapis.getBoundingClientRect().top - taille * 1.55; }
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
    var doigt = false;  // le doigt touche encore l'écran, même si le dé est déjà parti
    function point(e) { return [e.clientX, e.clientY, e.timeStamp]; }
    function appui(e) {
      if (trace || (e.button !== undefined && e.button > 0)) { return; }
      if (e.currentTarget === tapis) { e.preventDefault(); }   // un simple appui sur le bouton reste un clic
      trace = [point(e)];
      doigt = true;
      tapis.classList.add('tenu');
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* sans importance */ }
    }
    function glisse(e) {
      if (!trace) { return; }
      trace.push(point(e));
      var c = trace[0], d = trace[trace.length - 1];
      // Le dé suit le doigt sur une courte distance, puis il part : le doigt n'a pas besoin de se lever.
      // (Il attendait auparavant le doigt sur place, ce qui le faisait s'arrêter au milieu de sa course.)
      var dx = d[0] - c[0], dy = d[1] - c[1], elan = taille * (cible ? 1.5 : 1.2), frein = Math.min(1, elan / (Math.hypot(dx, dy) || 1));
      place = [Math.max(0, Math.min(tapis.clientWidth - taille, depart[0] + dx * frein)),
               Math.max(0, Math.min(tapis.clientHeight - taille, depart[1] + dy * frein))];
      poser();
      if (frein < 1) { partir(); }
    }
    function leve(e) {
      doigt = false;
      if (!trace) { return; }
      trace.push(point(e));
      var c = trace[0], d = trace[trace.length - 1];
      if (Math.hypot(d[0] - c[0], d[1] - c[1]) < 12) { if (e.currentTarget === tapis) { lancerDe(null); } else { annule(); } return; }
      partir();
    }
    function partir() {
      var c = trace[0], d = trace[trace.length - 1];
      // La direction des 100 derniers millièmes de seconde ; doigt arrêté avant de lâcher : celle de tout le geste.
      var recent = trace.filter(function (q) { return d[2] - q[2] <= 100; })[0];
      if (Math.hypot(d[0] - recent[0], d[1] - recent[1]) < 8) { recent = c; }
      lancerDe([d[0] - recent[0], d[1] - recent[1]]);
    }
    function annule() { trace = null; doigt = false; tapis.classList.remove('tenu'); place = depart.slice(); poser(); }   // geste interrompu par le téléphone
    var ecoutes = { pointerdown: appui, pointermove: glisse, pointerup: leve, pointercancel: annule };
    var zones = bouton ? [tapis, bouton] : [tapis];
    zones.forEach(function (z) { Object.keys(ecoutes).forEach(function (n) { z.addEventListener(n, ecoutes[n]); }); });
    // Sur iPhone, « touch-action » ne suffit pas toujours : la page glissait à la place du dé. On retient donc
    // le défilement tant que le dé attend : partout si la page tient dans l'écran, sinon sur le dé et le bouton.
    function retenir(e) {
      if (!doigt && (!tapis.classList.contains('attend') || !tapis.clientHeight)) { document.removeEventListener('touchmove', retenir); return; }
      var tient = document.documentElement.scrollHeight <= window.innerHeight + 2;
      if (e.cancelable && (trace || (tient && e.touches.length === 1))) { e.preventDefault(); }
    }
    document.addEventListener('touchmove', retenir, { passive: false });

    function lancerDe(direction) {
      zones.forEach(function (z) { Object.keys(ecoutes).forEach(function (n) { z.removeEventListener(n, ecoutes[n]); }); });
      // Si le doigt glisse encore, la page ne doit pas se mettre à défiler avec lui.
      if (doigt) { FIN_DU_DOIGT.forEach(function (n) { document.addEventListener(n, relacher); }); } else { relacher(); }
      tapis.classList.remove('attend', 'tenu');
      finir({ depart: place, direction: direction });
    }
    var FIN_DU_DOIGT = ['touchend', 'touchcancel', 'pointerup', 'pointercancel'];
    function relacher() {
      doigt = false;
      document.removeEventListener('touchmove', retenir);
      FIN_DU_DOIGT.forEach(function (n) { document.removeEventListener(n, relacher); });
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
      var points = null, longueurs = null, chemin = 0, but = null, oeil = null, duree = DUREE, rebonds = REBONDS;
      var depart = geste.depart ? [geste.depart[0] + taille / 2, geste.depart[1] + taille / 2] : [-taille * 1.2, haut * 0.35];
      if (bord) {
        // Sans direction (appui, bouton, lancer automatique) : vers la droite, jusqu'en bas.
        points = geste.direction ? tracer(depart, geste.direction, largeur, haut, demi, o.obstacles, tapis.clientHeight) : [depart, [largeur - demi, haut - demi]];
        but = points[points.length - 1];
        longueurs = points.slice(1).map(function (b, i) { return Math.hypot(b[0] - points[i][0], b[1] - points[i][1]); });
        chemin = longueurs.reduce(function (a, b) { return a + b; }, 0);
        duree = 2000 * chemin / (VITESSE * Math.max(1, largeur / LARGEUR_TELEPHONE));   // il freine régulièrement : 2 × chemin / vitesse
        rebonds = Math.max(1, Math.min(REBONDS, Math.round(duree / 450)));               // un chemin court laisse moins de place aux rebonds
        oeil = [but[0] + (largeur / 2 - but[0]) * 0.4, but[1] + (haut / 2 - but[1]) * 0.4];
      }
      tapis.style.perspectiveOrigin = bord ? oeil[0] + 'px ' + oeil[1] + 'px' : '';
      // Où en est le dé pour une part e du chemin : [x, y, rang du trajet, longueur restante sur ce trajet].
      function ou(e) {
        var fait = chemin * e, k = 0;
        while (k < longueurs.length - 1 && fait > longueurs[k]) { fait -= longueurs[k]; k += 1; }
        var t = longueurs[k] ? Math.min(1, fait / longueurs[k]) : 1, a = points[k], b = points[k + 1];
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, k, longueurs[k] * (1 - t)];
      }
      // Le dé roule autant qu'il avance, et change de sens à chaque rebond. On part de la face finale et on
      // défait ce qu'il reste à rouler ; un trajet unique ne montre jamais la face finale au départ.
      var parPixel = 360 / (taille * 1.8);
      if (bord && longueurs.length === 1) { parPixel = (360 * Math.max(1, Math.round(chemin / (taille * 1.8))) + 140) / chemin; }
      function roulis(e) {
        var q = ou(e), r = '';
        for (var k = q[2]; k < longueurs.length; k += 1) {
          r += rouler(points[k + 1][0] - points[k][0], points[k + 1][1] - points[k][1], -parPixel * (k === q[2] ? q[3] : longueurs[k]));
        }
        return r;
      }
      // Coin du dé i pour une part e du trajet ; la correction de perspective ne compte qu'à l'arrivée.
      // h : hauteur du rebond. La perspective écarte de l'œil un dé qui monte et l'y ramène quand il retombe, ce qui
      // le faisait accélérer puis ralentir d'un coup : on l'annule, le dé grossit sans changer de vitesse.
      function surLeTrajet(i, e, h) {
        var q = ou(e), cote = but[0] > largeur / 2 ? -1 : 1;
        var x = q[0] + cote * i * demi * 2.1, y = q[1];
        var vers = (1 - 1 / grossi) * e + (h || 0) / 700;
        return [x + (oeil[0] - x) * vers - taille / 2, y + (oeil[1] - y) * vers - taille / 2];
      }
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
          decalage: geste.depart ? 0 : entre(0, 0.06)   // lancé au doigt, le dé part sans attendre
        };
      });

      function placer(d, p) {
        var e = bord ? freine(p) : ralenti(p);
        var x = d.depart[0] + (d.fin[0] - d.depart[0]) * e;
        var y = d.depart[1] + (d.fin[1] - d.depart[1]) * e;
        var h = hauteur(p, rebonds) * taille * 1.2 * rebonds / REBONDS;
        var reste = 1 - e;
        if (bord) {
          // Vu d'en haut : un rebond rapproche le dé de l'œil, sans le dévier de sa route.
          var q = surLeTrajet(d.rang, e, h);
          d.objet.emplacement.style.transform = 'translate3d(' + q[0] + 'px,' + q[1] + 'px,' + h + 'px) ' + roulis(e) +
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
          programmerSon(maintenant + d.decalage * duree / 1000, (1 - d.decalage) * duree / 1000,
            (d.fin[0] + taille / 2) / largeur * 2 - 1, rebonds);
        });
        // Un choc à chaque rebond contre un bord.
        for (var n = 1, fait = 0; bord && n < longueurs.length; n += 1) {
          fait += longueurs[n - 1];
          choc(maintenant + (1 - Math.sqrt(1 - fait / chemin)) * duree / 1000, 0.7, points[n][0] / largeur * 2 - 1);
        }
      }

      var debut = null;
      function image(instant) {
        if (debut === null) { debut = instant; }
        var ecoule = (instant - debut) / duree;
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
