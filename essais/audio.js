/**
 * audio.js — Le contexte audio unique de la page, et les couches de son réglables.
 *
 * Avant, chaque module (bruitages, musique, dés, indices du système C) créait
 * son propre contexte audio. iPhone en limite le nombre et oblige à débloquer
 * chacun pendant un appui. Maintenant, tous passent par celui-ci.
 *
 * Chaque son va dans une couche, dont le volume se règle séparément
 * (cahier des charges, §4 et §7) et est gardé sur l'appareil :
 *   bruitages  coups, cris, dés, fanfares
 *   ambiance   le fond du donjon (grondement, gouttes)
 *   musique    la musique de l'histoire
 *   indices    les sons par lesquels le monstre annonce son intention (système C)
 *   voix       la voix du jeu (voix.js)
 *
 *   Mixeur.preparer();                 // pendant un appui du joueur (iPhone)
 *   var audio = Mixeur.contexte();
 *   noeud.connect(Mixeur.couche('bruitages'));
 *   Mixeur.volume('ambiance', 0.5);    // de 0 à 1
 *
 * iPhone coupe le son quand le téléphone se verrouille, à un appel, à une alarme, et ne le rend pas
 * toujours : à chaque appui, on le réveille ; s'il reste muet, l'appui suivant refait le contexte.
 * Les modules doivent donc comparer leur contexte à Mixeur.contexte() dans leur preparer().
 */
(function () {
  'use strict';

  var COUCHES = ['bruitages', 'ambiance', 'musique', 'indices', 'voix'];
  var audio = null;
  var gains = {};

  function lireVolume(nom) {
    var v = null;
    try { v = localStorage.getItem('volume-' + nom); } catch (e) { /* stockage indisponible */ }
    v = v === null ? 1 : parseFloat(v);
    return isNaN(v) ? 1 : Math.max(0, Math.min(1, v));
  }

  // À appeler pendant un appui du joueur : iPhone n'autorise le son qu'à ce moment-là.
  // Rend faux si le navigateur ne sait pas jouer de son.
  function preparer() {
    if (!audio && !creer()) { return false; }
    reveiller();
    return true;
  }

  function creer() {
    var Contexte = window.AudioContext || window.webkitAudioContext;
    if (!Contexte) { return false; }
    audio = new Contexte();
    COUCHES.forEach(function (nom) {
      var g = audio.createGain();
      g.gain.value = lireVolume(nom);
      g.connect(audio.destination);
      gains[nom] = g;
    });
    return true;
  }

  // Tout état autre que « running » : « suspended », mais aussi « interrupted », propre à iPhone.
  function reveiller() {
    if (audio.state === 'running') { return; }
    try { var p = audio.resume(); if (p && p.catch) { p.catch(function () { /* refusé : au prochain appui */ }); } } catch (e) { /* idem */ }
  }

  // ---- Surveillance : le temps du contexte doit avancer. ----
  var DELAI_CONTROLE = 1000, REMPLACEMENTS_MAX = 4;
  var controle = null, muet = false, remplacements = 0;

  function controler() {
    if (controle) { return; }
    var suivi = audio, avant = audio.currentTime;
    controle = setTimeout(function () {
      controle = null;
      if (document.hidden || suivi !== audio) { return; }
      muet = audio.state !== 'running' || audio.currentTime === avant;
      if (!muet) { remplacements = 0; }
    }, DELAI_CONTROLE);
  }

  // Pendant un appui : iPhone n'accepte de rendre le son qu'à ce moment-là.
  function appui() {
    if (!audio) { return; }
    if (muet && remplacements < REMPLACEMENTS_MAX) {
      var ancien = audio;
      muet = false;
      remplacements += 1;
      clearTimeout(controle);
      controle = null;
      creer();
      try { var p = ancien.close(); if (p && p.catch) { p.catch(function () { /* déjà fermé */ }); } } catch (e) { /* déjà fermé */ }
    }
    reveiller();
    controler();
  }
  ['touchend', 'click', 'keydown'].forEach(function (nom) { document.addEventListener(nom, appui, true); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && audio) { reveiller(); } });

  function contexte() { return audio; }

  function couche(nom) {
    if (!gains[nom]) { throw new Error('Couche de son inconnue : ' + nom); }
    return gains[nom];
  }

  // Règle le volume d'une couche (0 à 1), et le garde sur l'appareil.
  function volume(nom, valeur) {
    valeur = Math.max(0, Math.min(1, valeur));
    try { localStorage.setItem('volume-' + nom, String(valeur)); } catch (e) { /* stockage indisponible */ }
    if (audio && gains[nom]) {
      var t = audio.currentTime;
      gains[nom].gain.cancelScheduledValues(t);
      gains[nom].gain.setValueAtTime(gains[nom].gain.value, t);
      gains[nom].gain.linearRampToValueAtTime(valeur, t + 0.05);
    }
  }

  // Pour le panneau de diagnostic.
  function etat() { return audio ? audio.state : (window.AudioContext || window.webkitAudioContext ? 'pas encore créé' : 'non disponible'); }

  window.Mixeur = { preparer: preparer, contexte: contexte, couche: couche, volume: volume, lireVolume: lireVolume, etat: etat, COUCHES: COUCHES };
})();
