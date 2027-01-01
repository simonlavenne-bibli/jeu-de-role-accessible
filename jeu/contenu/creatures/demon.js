/** Le démon : l'adversaire final. On ne peut pas le fuir (fuite : 0), et il ne rate jamais (attaque : 1), sauf aveuglé. */
export default {
  id: 'demon',
  actes: [],
  chiffres: { seuil: 5, vie: 6, attaque: 1, degats: 2, fuite: 0 },
  image: '../essais/images/demon.jpg',
  // Repères du dessin animé, en 1600 x 1200 (voir interface/animation.js).
  animation: {
    decor: 'demon/decor', flammes: [[118, 470, 100, 225], [1445, 555, 80, 135]],
    calques: [
      { nom: 'aile-gauche', mouvement: 'aile', pivot: [545, 250], sens: 1 }, { nom: 'aile-droite', mouvement: 'aile', pivot: [1060, 250], sens: -1 },
      { nom: 'corps' }, { nom: 'bras', mouvement: 'bras', pivot: [560, 400] }
    ],
    centre: [800, 560], sol: 960, yeux: [[757, 332], [845, 332]], oeil: 13, choc: [800, 600],
    bras: { leve: [-20, -60, 0.6, 1.15], frappe: [40, -10, -0.12, 1.35], repos: 0.03 },
    bond: 1.4, esquive: 'ecailles', fin: 'cendres'
  },
  cri: 'demon',
  // Hauteur des sons communs (jeu/sons/commun/). « signe » les remplace s'ils manquent.
  sons: { vitesse: 0.78 },
  signe: { onde: 'sawtooth', base: 65, filtre: 600, volume: 0.40, souffle: true },
  genre: 'm',   // « il » ou « elle » dans les phrases communes (voir accorder, contenu/textes.js)
  textes: {
    nom: 'Démon',
    porte: 'Une chaleur sourde bat derrière la pierre.',
    arrivee: 'La chaleur devient insoutenable. Entre les colonnes, à la lueur des braseros, le démon déploie ses ailes et tend vers toi ses griffes.',
    touche: ['Ta lame entaille son aile.', 'Ton coup fait jaillir une gerbe de braises.'],
    rate: 'Ta lame ripe sur ses écailles.',
    attaque: 'Le démon lève un poing de pierre.',
    manque: 'Le poing du démon fait éclater une colonne, à un pas de toi.',
    parade: 'Son poing de pierre s\'écrase sur ton bouclier.',
    recu: ['Son poing t\'écrase l\'épaule.', 'Ses griffes brûlantes te lacèrent.'],
    mort: 'Le démon s\'effondre et se dissout en cendres.',
    victoire: 'Le démon referme ses ailes sur toi. Les braseros s\'éteignent un à un.'
  }
};
