/** Acte 2 : sous la cathédrale. Même forme de fiche que dans acte1.js. */
export default [
  {
    id: 'hospice', titre: 'L\'infirmerie cachée', acte: 2, sonPorte: 'fioles', image: 'images/lieux/hospice.webp',
    porte: 'Du verre tinte, comme des fioles qu\'on frôle.',
    entree: 'Une infirmerie cachée sous l\'hospice. Des fioles, des draps propres, une table à sangles. Un gros livre est ouvert sur un pupitre.',
    choix: [
      { id: 'livre', texte: 'Déchiffrer le livre. Il faut 4 ou plus au dé.', epreuve: 4,
        reussite: { texte: 'Tu reconnais une écriture appliquée, colonne après colonne.', effets: ['info:preuve-registre'] },
        echec: { texte: 'Les pages sont collées. Elles se déchirent sous tes doigts.', effets: [] } },
      { id: 'fioles', texte: 'Sentir les fioles. Il faut 4 ou plus au dé.', epreuve: 4,
        reussite: { texte: 'L\'une d\'elles porte une étiquette que personne n\'aurait dû laisser là.', effets: ['info:faiblesse-refus'] },
        echec: { texte: 'Une vapeur âcre te brûle les poumons.', effets: ['vie:-1'] } },
      { id: 'soigner', texte: 'Panser tes plaies.',
        reussite: { texte: 'Les bandes sont propres. La douleur recule.', effets: ['vie:2'] } }
    ]
  },
  {
    id: 'cloches', titre: 'La fosse aux cloches', acte: 2, sonPorte: 'cloche', image: 'images/lieux/cloches.webp',
    porte: 'Une vibration grave, longue, qui monte de la pierre.',
    entree: 'Tu arrives sous la tour, au pied d\'une fosse où dort une cloche fêlée. Une corde pend. Un escalier étroit grimpe dans le noir.',
    choix: [
      { id: 'sonner', texte: 'Tirer la corde. Il faut 3 ou plus au dé.', epreuve: 3,
        reussite: { texte: 'La cloche gronde. Loin dessous, quelque chose hurle.', effets: ['info:faiblesse-cloche'] },
        echec: { texte: 'La corde te glisse des mains et te brûle les paumes.', effets: [] } },
      { id: 'grimper', texte: 'Grimper l\'escalier. Il faut 4 ou plus au dé.', epreuve: 4,
        reussite: { texte: 'Sur la dernière marche, ta main rencontre une poignée familière.', effets: ['info:trace-bertrand'] },
        echec: { texte: 'Une marche cède. Tu dévales l\'escalier.', effets: ['vie:-1'] } },
      { id: 'nommer', si: 'faiblesse-nom', texte: 'Murmurer dans la cloche le nom gravé sur l\'autel.',
        reussite: { texte: 'La cloche répond d\'elle-même, une seule fois. La tour entière frissonne.', effets: ['info:faiblesse-cloche', 'karma:1'] } }
    ]
  },
  {
    id: 'cellule', titre: 'Les cellules', acte: 2, sonPorte: 'chaines', image: 'images/lieux/cellule.webp',
    porte: 'Une chaîne traîne sur le sol, puis s\'arrête.',
    entree: 'Un couloir de cellules, toutes vides sauf une. Derrière la grille, un jeune frère en robe déchirée lève la tête. Il a refusé de se taire, alors on l\'a enfermé.',
    choix: [
      { id: 'forcer', texte: 'Forcer la grille. Il faut 4 ou plus au dé.', epreuve: 4,
        reussite: { texte: 'La grille cède. Le jeune frère te serre les mains, puis il parle.', effets: ['info:preuve-aveu'] },
        echec: { texte: 'La grille tient bon. Des pas approchent, il te fait signe de partir.', effets: [] } },
      { id: 'crochets', si: 'trace-gilles', texte: 'Utiliser les crochets de Gilles.',
        reussite: { texte: 'La serrure s\'ouvre sans un bruit. Gilles serait fier. Le jeune frère parle sans reprendre son souffle.', effets: ['info:preuve-aveu', 'karma:1'] } },
      { id: 'pain', texte: 'Partager ton pain avec lui.',
        reussite: { texte: 'Il mange en silence, puis pose sa main sur ton front. Une bénédiction, peut-être.', effets: ['karma:2'] } }
    ]
  },
  {
    id: 'offrandes', titre: 'La chambre des offrandes', acte: 2, sonPorte: 'pieces', image: 'images/lieux/offrandes.webp',
    porte: 'Des pièces roulent, puis plus rien.',
    entree: 'La chambre des offrandes. L\'or des pèlerins s\'entasse dans des coffres ouverts. Tant de richesse, et personne pour la garder.',
    choix: [
      { id: 'coffre', texte: 'Fouiller le coffre du fond. Il faut 4 ou plus au dé.', epreuve: 4,
        reussite: { texte: 'Sous l\'or, une liasse de papiers porte un sceau de cire.', effets: ['info:preuve-or'] },
        echec: { texte: 'Le couvercle retombe sur tes doigts.', effets: ['vie:-1'] } },
      { id: 'comparer', si: 'preuve-medailles', texte: 'Chercher d\'où viennent les médailles du puits.',
        reussite: { texte: 'Chaque médaille arrachée correspond à une somme. Tout est écrit.', effets: ['info:preuve-or', 'karma:1'] } },
      { id: 'laisser', texte: 'Ne rien prendre, et déposer une pièce.',
        reussite: { texte: 'Ta pièce tinte sur les autres. Pour une fois, une offrande sincère.', effets: ['chance:1'] } }
    ]
  }
];
