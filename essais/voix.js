/**
 * voix.js — La voix du jeu : des phrases enregistrées à l'avance, jouées une à une.
 *
 * Voix provisoire : Siwis (voix de synthèse Piper, licence CC-BY 4.0), en attendant
 * l'enregistrement par une personne. Les fichiers sont dans essais/voix/ et se
 * fabriquent avec outils/generer_voix.py.
 *
 * Pour que la voix marche sur iPhone :
 *   - elle passe par le contexte audio unique de la page (audio.js), comme les
 *     bruitages, dans sa propre couche « voix » ;
 *   - chaque phrase est un petit fichier MP3, décodé seul ;
 *   - Voix.preparer() doit être appelé pendant un appui du joueur.
 *
 *   Voix.preparer();                       // pendant un appui du joueur
 *   Voix.dire('voix/histoire-1.mp3');      // rend une promesse, tenue à la fin
 *   Voix.taire();                          // coupe la phrase en cours
 *   Voix.activer(false);                   // réglage « Voix » décoché
 */
(function () {
  'use strict';

  var actif = true;
  var tampons = {};        // fichier → promesse du son décodé (ou null)
  var ordre = [];          // fichiers décodés, du plus ancien au plus récent
  var TAMPONS_MAX = 24;    // au-delà, on oublie les plus anciens : un son décodé pèse lourd sur iPhone
  var enCours = null;      // { source, finir }
  var numero = 0;          // pour ignorer une phrase demandée puis remplacée

  // Sur iPhone (iOS 17 et plus), la page joue aussi en mode silencieux, comme un lecteur audio.
  function sessionLecture() {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') { navigator.audioSession.type = 'playback'; } } catch (e) { /* non disponible */ }
  }

  function preparer() {
    sessionLecture();
    return !!(window.Mixeur && Mixeur.preparer());
  }

  // Décodage compatible avec les anciens Safari (fonction de rappel) et les récents (promesse).
  function decoder(audio, octets) {
    return new Promise(function (resoudre, rejeter) {
      var p = audio.decodeAudioData(octets, resoudre, rejeter);
      if (p && p.then) { p.then(resoudre, rejeter); }
    });
  }

  function charger(fichier) {
    ordre = ordre.filter(function (f) { return f !== fichier; }).concat(fichier);
    while (ordre.length > TAMPONS_MAX) { delete tampons[ordre.shift()]; }
    if (!tampons[fichier]) {
      var audio = Mixeur.contexte();
      tampons[fichier] = fetch(fichier)
        .then(function (r) { if (!r.ok) { throw new Error('absent'); } return r.arrayBuffer(); })
        .then(function (octets) { return decoder(audio, octets); })
        .catch(function (e) {
          delete tampons[fichier];   // on réessaiera la prochaine fois
          if (window.console) { console.warn('Voix : ' + fichier + ' illisible (' + e.message + ')'); }
          return null;
        });
    }
    return tampons[fichier];
  }

  function taire() {
    numero += 1;
    if (enCours) { enCours.finir(true); }
  }

  // Joue un fichier. La promesse est tenue quand la phrase est finie, coupée ou illisible.
  function dire(fichier) {
    taire();
    if (!actif || !window.Mixeur || !Mixeur.contexte()) { return Promise.resolve(); }
    var moi = numero;
    var audio = Mixeur.contexte();
    return charger(fichier).then(function (tampon) {
      if (!tampon || moi !== numero || audio !== Mixeur.contexte()) { return; }
      Mixeur.preparer();
      return new Promise(function (resoudre) {
        var source = audio.createBufferSource();
        var fini = false;
        function finir(couper) {
          if (fini) { return; }
          fini = true;
          if (couper) { try { source.stop(); } catch (e) { /* déjà arrêtée */ } }
          if (enCours && enCours.source === source) { enCours = null; }
          if (window.Musique && Musique.attenuer) { Musique.attenuer(false); }
          resoudre();
        }
        source.buffer = tampon;
        source.connect(Mixeur.couche('voix'));
        source.onended = function () { finir(false); };
        enCours = { source: source, finir: finir };
        if (window.Musique && Musique.attenuer) { Musique.attenuer(true); }
        try { source.start(); } catch (e) { finir(false); }
      });
    });
  }

  // Charge un fichier à l'avance (la partie suivante, par exemple).
  function precharger(fichier) {
    if (actif && window.Mixeur && Mixeur.contexte()) { charger(fichier); }
  }

  function activer(oui) {
    actif = !!oui;
    if (!actif) { taire(); }
  }

  window.Voix = {
    preparer: preparer, dire: dire, taire: taire, precharger: precharger, activer: activer,
    parle: function () { return !!enCours; }
  };
})();
