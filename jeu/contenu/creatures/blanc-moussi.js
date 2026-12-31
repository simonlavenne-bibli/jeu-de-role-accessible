/** Le Blanc Moussi, inspiré du carnaval de Stavelot. */
export default {
  id: 'blanc-moussi',
  actes: [2],
  chiffres: { seuil: 4, vie: 4, attaque: 3, degats: 1, fuite: 4 },
  image: 'images/blanc-moussi.jpg',
  // Repères du dessin animé, en 1600 x 1200 (voir interface/animation.js).
  animation: {
    calques: [
      { nom: 'feux', mouvement: 'feux', zones: [[380, 0, 65, 210], [660, 130, 64, 200], [733, 15, 69, 158], [820, 0, 68, 172]] },
      { nom: 'volute', mouvement: 'volute' }, { nom: 'corps' }, { nom: 'bras', mouvement: 'bras', pivot: [705, 415] }
    ],
    centre: [810, 660], choc: [800, 560],
    bras: { leve: [-10, 0, -0.4, 1.1], frappe: [40, 190, 0.8, 1.4], repos: 0.05 },
    bond: 1.45, marque: 'coup', fin: 'robe',
    masque: { centre: [815, 315], arrivee: [900, 1010], contour: [[700, 385], [690, 350], [712, 300], [738, 243], [780, 219], [830, 217], [872, 229], [900, 262], [960, 231], [975, 238], [968, 262], [908, 332], [895, 370], [860, 425], [820, 415], [780, 400]] }
  },
  cri: 'blanc-moussi',
  // Hauteur des sons communs (jeu/sons/commun/). « signe » les remplace s'ils manquent.
  sons: { vitesse: 0.92 },
  signe: { onde: 'sine', base: 220, filtre: 1500, volume: 0.45, souffle: true },
  genre: 'm',   // « il » ou « elle » dans les phrases communes (voir accorder, contenu/textes.js)
  textes: {
    nom: 'Blanc Moussi',
    porte: 'Un rire étouffé, comme sous un masque. Quelque chose de mou frappe le sol.',
    arrivee: 'Une silhouette blanche s\'avance, capuche ronde et long nez rouge. Un Blanc Moussi. Une fumée noire danse dans sa main, une vessie gonflée pend à l\'autre.',
    touche: ['Tu déchires sa robe blanche. Dessous, il n\'y a que du vent.', 'Ton coup lui arrache un grognement sous le masque.'],
    rate: 'Il pivote en riant. Ta lame ne prend que du tissu.',
    attaque: 'Le Blanc Moussi fait tournoyer sa vessie.',
    manque: 'La vessie siffle au-dessus de ta tête.',
    parade: 'La vessie éclate contre ton bouclier.',
    recu: ['La vessie te frappe en plein visage.', 'La fumée noire te prend à la gorge.'],
    mort: 'La robe blanche s\'affaisse, vide. Le masque roule jusqu\'à tes pieds.',
    victoire: 'Le Blanc Moussi danse autour de toi. La fumée noire se referme.'
  }
};
