/** Le loup-garou : il frappe rarement à côté, et fort. */
export default {
  id: 'loup-garou',
  actes: [1, 2],
  chiffres: { seuil: 4, vie: 3, attaque: 3, degats: 2, fuite: 5 },
  image: '../essais/images/loup-garou.jpg',
  // Repères du dessin animé, en 1600 x 1200 (voir interface/animation.js).
  animation: {
    calques: [{ nom: 'corps' }, { nom: 'bras', mouvement: 'bras', pivot: [570, 400] }],
    centre: [800, 620], yeux: [[742, 325], [860, 325]], oeil: 13, choc: [800, 640],
    bras: { leve: [-30, -70, 0.65, 1.15], frappe: [40, -25, -0.12, 1.35], repos: 0.03 },
    bond: 1.5, fin: 'chute'
  },
  cri: 'loup-garou',
  // Hauteur des sons communs (jeu/sons/commun/), et son propre cri d'attaque. « signe » les remplace s'ils manquent.
  sons: { vitesse: 1, attaque: true },
  signe: { onde: 'sawtooth', base: 130, filtre: 1200, volume: 0.30, grondement: true },
  genre: 'm',   // « il » ou « elle » dans les phrases communes (voir accorder, contenu/textes.js)
  textes: {
    nom: 'Loup-garou',
    porte: 'Un souffle rauque. Des griffes raclent la pierre.',
    arrivee: 'Un grondement roule sous la voûte. Un loup-garou se déplie, le poil hérissé, les crocs luisants.',
    touche: ['Tu lui ouvres le flanc.', 'Ta lame le cueille à l\'épaule.'],
    rate: 'Il s\'écarte d\'un bond. Ta lame ne fend que l\'air.',
    attaque: 'Le loup-garou se jette sur toi.',
    manque: 'Le loup-garou bondit trop loin et heurte le mur.',
    parade: 'Ses crocs se referment sur le bord de ton bouclier.',
    recu: ['Ses griffes te labourent la poitrine.', 'Ses crocs se referment sur ton bras.'],
    mort: 'Le loup-garou s\'écroule avec un dernier râle.',
    victoire: 'Le loup-garou te renverse. Son hurlement emplit la voûte.'
  }
};
