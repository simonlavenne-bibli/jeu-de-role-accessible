/** Le farfadet : difficile à toucher, mais fragile. */
export default {
  id: 'farfadet',
  actes: [1],
  chiffres: { seuil: 5, vie: 2, attaque: 3, degats: 1, fuite: 4 },
  image: 'images/farfadet.jpg',
  // Repères du dessin animé, en 1600 x 1200 (voir interface/animation.js).
  animation: {
    calques: [{ nom: 'corps' }, { nom: 'bras', mouvement: 'bras', pivot: [960, 440] }],
    centre: [790, 680], yeux: [[832, 384]], oeil: 17, choc: [790, 560],
    bras: { leve: [20, -30, -1.5, 1.1], frappe: [-30, 40, 0.55, 1.5], repos: 0.06 },
    bond: 1.7, marque: 'lame', esquive: 'cabriole', fin: 'fumee',
    bonnet: { centre: [740, 280], sol: 1000, contour: [[530, 362], [538, 290], [570, 228], [620, 188], [680, 162], [770, 148], [832, 172], [872, 228], [908, 288], [895, 318], [850, 340], [760, 362], [705, 395], [625, 432], [610, 412], [662, 368], [655, 320], [640, 268], [600, 272], [578, 310], [572, 352], [545, 366]] }
  },
  cri: 'farfadet',
  // Hauteur des sons communs (jeu/sons/commun/). « signe » les remplace s'ils manquent.
  sons: { vitesse: 1.3 },
  signe: { onde: 'triangle', base: 420, filtre: 4000, volume: 0.3 },
  genre: 'm',   // « il » ou « elle » dans les phrases communes (voir accorder, contenu/textes.js)
  textes: {
    nom: 'Farfadet',
    porte: 'Un ricanement, tout bas, près du sol.',
    arrivee: 'Un vieux farfadet sort de l\'ombre. Maigre, voûté, la barbe jusqu\'aux genoux. Il plisse un œil et fait tourner une petite lame courbe.',
    touche: ['Ta lame accroche sa barbe et l\'envoie rouler.', 'Tu le cueilles au milieu d\'une cabriole.'],
    rate: 'Il n\'est déjà plus là. Son rire vient de l\'autre côté.',
    attaque: 'Le farfadet se glisse sous ta garde.',
    manque: 'Le farfadet se prend les pieds dans sa barbe. Son coup se perd.',
    parade: 'La petite lame crisse sur ton bouclier.',
    recu: ['Sa lame courbe te mord la cheville.', 'Il te pique au genou et s\'enfuit en riant.'],
    mort: 'Le farfadet pousse un cri aigu et disparaît. Il ne reste que son bonnet.',
    victoire: 'Le farfadet fouille déjà tes poches. Son rire est la dernière chose que tu entends.'
  }
};
