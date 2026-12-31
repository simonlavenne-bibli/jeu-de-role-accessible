/** Une fiche par créature : pour en ajouter une, copier ce fichier et l'inscrire dans index.js. */
export default {
  id: 'squelette',
  actes: [1],
  // seuil : dé à obtenir pour la toucher. attaque : dé qu'il lui faut pour te toucher. fuite : dé à obtenir pour lui échapper.
  chiffres: { seuil: 4, vie: 3, attaque: 3, degats: 1, fuite: 4 },
  image: '../essais/images/squelette.jpg',
  // Repères du dessin animé, en 1600 x 1200 (voir interface/animation.js).
  animation: {
    calques: [{ nom: 'corps' }, { nom: 'ecu' }, { nom: 'bras', mouvement: 'bras', pivot: [712, 410] }],
    yeux: [[775, 338], [817, 338]], oeil: 9, choc: [785, 480],
    bras: { leve: [-10, -30, -0.4, 1.1], frappe: [90, 60, 1.75, 1.3], repos: 0.03 },
    effet: 'esquilles', marque: 'lame', fin: 'os',
    // zone du dessin (x, y, largeur, hauteur), point de chute et rotation finale
    morceaux: [
      { calque: 'corps', zone: [600, 692, 200, 290], x: 640, y: 1040, r: -1.3 },
      { calque: 'corps', zone: [800, 692, 260, 410], x: 960, y: 1060, r: 1.35 },
      { calque: 'corps', zone: [690, 565, 200, 127], x: 790, y: 1010, r: 0.4 },
      { calque: 'corps', zone: [690, 412, 240, 153], x: 830, y: 960, r: -0.5 },
      { calque: 'ecu', zone: [840, 380, 270, 350], x: 1050, y: 960, r: 1.2 },
      { calque: 'bras', zone: [490, 70, 250, 540], x: 610, y: 1010, r: -1.25 },
      { calque: 'corps', zone: [735, 250, 125, 162], x: 800, y: 900, r: 0.5 }
    ]
  },
  cri: 'squelette',
  // Hauteur des sons communs (jeu/sons/commun/). « signe » les remplace s'ils manquent.
  sons: { vitesse: 1.15 },
  signe: { onde: 'square', base: 660, filtre: 5000, volume: 0.12, cliquetis: true },
  genre: 'm',   // « il » ou « elle » dans les phrases communes (voir accorder, contenu/textes.js)
  textes: {
    nom: 'Squelette',
    porte: 'Des os s\'entrechoquent, secs et nerveux.',
    arrivee: 'Un squelette se redresse dans un cliquetis sec. Il lève une épée ébréchée et un bouclier rond.',
    touche: ['Ta lame fait voler une côte.', 'Tu brises une vertèbre.'],
    rate: 'Ta lame glisse entre ses côtes, dans le vide.',
    attaque: 'Le squelette abat son épée.',
    manque: 'Le squelette frappe à côté. Son épée sonne sur les dalles.',
    parade: 'Son épée rebondit sur ton bouclier.',
    recu: ['La lame rouillée t\'entaille le bras.', 'Son épée s\'abat sur ton épaule.'],
    mort: 'Ses os s\'effondrent en tas sur les dalles.',
    victoire: 'Le squelette se fige au-dessus de toi, puis tout devient noir.'
  }
};
