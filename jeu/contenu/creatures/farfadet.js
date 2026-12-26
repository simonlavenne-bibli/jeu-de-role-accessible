/** Le farfadet : difficile à toucher, mais fragile. */
export default {
  id: 'farfadet',
  actes: [1],
  chiffres: { seuil: 5, vie: 2, attaque: 3, degats: 1, fuite: 4 },
  image: 'images/farfadet.jpg',
  cri: 'farfadet',
  signe: { onde: 'triangle', base: 420, filtre: 4000, volume: 0.3 },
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
