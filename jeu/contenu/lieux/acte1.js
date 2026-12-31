/**
 * Acte 1 : les catacombes. Un lieu est une fiche ; aucun code à écrire pour en ajouter un.
 *
 *   porte     ce qu'on entend derrière la porte (texte), et sonPorte le bruit joué (interface/bruits.js)
 *   entree    ce qu'on découvre en entrant
 *   image     le dessin du lieu, qui montre ce que dit « entree » (absent : le décor des catacombes)
 *   choix     les actions possibles, chacune avec :
 *     texte     le bouton ; s'il y a une épreuve, il annonce le dé à obtenir
 *     epreuve   le dé à obtenir (absent : l'action réussit toujours)
 *     si        l'information qu'il faut déjà connaître pour que ce choix apparaisse
 *     reussite, echec   { texte, effets } ; « image » dans reussite : le dessin change avec l'action
 *   effets    'info:nom', 'vie:1', 'vie:-1', 'karma:1', 'chance:1'
 *
 * Tutoiement, et aucun accord qui donnerait un genre au héros.
 */
export default [
  {
    id: 'ossuaire', titre: 'L\'ossuaire', acte: 1, sonPorte: 'os', image: 'images/lieux/ossuaire.webp',
    porte: 'Un courant d\'air fait tinter quelque chose de sec.',
    entree: 'Un ossuaire. Des crânes montent jusqu\'à la voûte, rangés comme des livres. Au pied du mur, une pile s\'est écroulée. Quelqu\'un est passé par ici il y a peu.',
    choix: [
      { id: 'fouiller', texte: 'Fouiller sous les os. Il faut 4 ou plus au dé.', epreuve: 4,
        reussite: { texte: 'Sous les os, tes doigts trouvent du cuir souple.', effets: ['info:trace-gilles'] },
        echec: { texte: 'La pile bascule. Un crâne te heurte la tempe.', effets: ['vie:-1'] } },
      { id: 'ranger', texte: 'Remettre les os en place.',
        reussite: { texte: 'Tu ranges les os un par un, sans bruit. Le silence se fait plus doux.', effets: ['karma:2'] } }
    ]
  },
  {
    id: 'puits', titre: 'Le puits', acte: 1, sonPorte: 'gouttes', image: 'images/lieux/puits.webp',
    porte: 'Des gouttes tombent, très loin, dans une eau profonde.',
    entree: 'Un puits s\'ouvre au milieu de la salle. Une corde y descend, tendue par un poids. L\'écho de tes pas revient du fond, avec un peu de retard.',
    choix: [
      { id: 'corde', texte: 'Remonter la corde. Il faut 3 ou plus au dé.', epreuve: 3,
        reussite: { texte: 'Un seau remonte, lourd, plein de métal froid.', effets: ['info:preuve-medailles'] },
        echec: { texte: 'La corde pourrie casse. Le seau s\'écrase au fond.', effets: [] } },
      { id: 'appeler', texte: 'Appeler dans le puits. Il faut 4 ou plus au dé.', epreuve: 4,
        reussite: { texte: 'Ta voix descend. Et quelque chose lui répond.', effets: ['info:trace-coups'] },
        echec: { texte: 'Ta voix se perd. Seules les gouttes te répondent.', effets: [] } },
      { id: 'boire', texte: 'Boire et souffler un moment.',
        reussite: { texte: 'L\'eau est glacée et pure. Tes forces reviennent.', effets: ['vie:1', 'karma:1'] } }
    ]
  },
  {
    id: 'dortoir', titre: 'Le dortoir', acte: 1, sonPorte: 'souffle', image: 'images/lieux/dortoir.webp',
    porte: 'Une étoffe remue doucement, comme une respiration.',
    entree: 'Des paillasses s\'alignent le long du mur, trop nombreuses, trop serrées. Des couvertures pendent à des clous. On a dormi ici. On y a surtout attendu.',
    choix: [
      { id: 'paillasses', texte: 'Fouiller les paillasses. Il faut 3 ou plus au dé.', epreuve: 3,
        reussite: { texte: 'Sous la dernière paillasse, un bout de bois garde encore un peu de chaleur.', effets: ['info:trace-isaure'] },
        echec: { texte: 'Tu ne remues que de la poussière et de la paille.', effets: [] } },
      { id: 'mur', texte: 'Lire le mur du bout des doigts. Il faut 4 ou plus au dé.', epreuve: 4,
        reussite: { texte: 'Des mots sont gravés dans la pierre, à l\'ongle.', effets: ['info:faiblesse-flamme'] },
        echec: { texte: 'L\'humidité a rongé les lettres. Tu n\'en tires rien.', effets: [] } },
      { id: 'repos', texte: 'T\'allonger un instant.',
        reussite: { texte: 'Tu fermes les yeux, le temps de cent battements de cœur.', effets: ['vie:1', 'karma:1'] } }
    ]
  },
  {
    id: 'chapelle', titre: 'La chapelle murée', acte: 1, sonPorte: 'chant', image: 'images/lieux/chapelle.webp',
    porte: 'Une note ténue comme un chant oublié.',
    entree: 'Une chapelle murée, plus vieille que la cathédrale. Sur l\'autel, un cierge que personne n\'a allumé. Le vent chante dans une fissure.',
    choix: [
      { id: 'inscription', texte: 'Suivre l\'inscription de l\'autel. Il faut 4 ou plus au dé.', epreuve: 4,
        reussite: { texte: 'Sous la cire, tes doigts retrouvent les lettres anciennes.', effets: ['info:faiblesse-nom'] },
        echec: { texte: 'La pierre s\'effrite sous tes doigts. Il ne reste que du sable.', effets: [] } },
      { id: 'cierge', texte: 'Allumer le cierge.',
        reussite: { texte: 'La flamme monte, droite. Pour la première fois depuis l\'éboulement, tu respires.', effets: ['chance:1'], image: 'images/lieux/chapelle-cierge.webp' } }
    ]
  }
];
