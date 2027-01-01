/**
 * informations.js — Ce que l'on apprend dans les lieux et après les combats.
 *
 * Trois familles, comme les « mots-clés » des livres dont vous êtes le héros :
 *   preuve     trois preuves font arrêter le frère hospitalier ;
 *   trace      deux traces libèrent Isaure, trois Gilles aussi, quatre Bertrand aussi ;
 *   faiblesse  chacune sert une fois contre le démon : le refus au moment du marché, les autres pendant le combat.
 * titre : pour le carnet. texte : ce qu'on découvre.
 */
export var PREUVES_UTILES = 3;
export var TRACES_UTILES = 2;

export var INFORMATIONS = {
  'preuve-medailles': { famille: 'preuve', titre: 'Les médailles du puits', texte: 'Des dizaines de médailles de pèlerins, arrachées. On en donne une à chaque pauvre qui dort à l\'hospice.' },
  'preuve-registre': { famille: 'preuve', titre: 'Le registre de l\'hospice', texte: 'Un registre. Des noms rayés, et en face de chacun, une guérison accordée à quelqu\'un de riche.' },
  'preuve-aveu': { famille: 'preuve', titre: 'Le témoignage du jeune frère', texte: 'Un témoignage. Quelqu\'un a vu le frère hospitalier conduire des dormeurs vers les catacombes, une lanterne à la main.' },
  'preuve-or': { famille: 'preuve', titre: 'Les reçus scellés', texte: 'Des reçus portant le sceau du frère hospitalier. Il a vendu chaque miracle, avec la date et le prix.' },
  'trace-gilles': { famille: 'trace', titre: 'Les crochets de Gilles', texte: 'La trousse de Gilles, avec tous ses crochets. Il ne l\'aurait jamais laissée. Il l\'a cachée pour toi.' },
  'trace-isaure': { famille: 'trace', titre: 'La torche d\'Isaure', texte: 'La torche d\'Isaure, éteinte depuis une heure à peine. Quelqu\'un a donc survécu à l\'éboulement.' },
  'trace-bertrand': { famille: 'trace', titre: 'L\'épée de Bertrand', texte: 'L\'épée de Bertrand, plantée dans le mur. La lame montre une direction, vers le bas.' },
  'trace-coups': { famille: 'trace', titre: 'Les coups dans la pierre', texte: 'Trois coups, une pause, deux coups. C\'est le signal de la compagnie. Quelqu\'un vit encore, plus bas.' },
  'faiblesse-nom': { famille: 'faiblesse', titre: 'Le nom gravé sur l\'autel', texte: 'Un nom que nul ne prononce plus. Celui qui l\'entend doit obéir, le temps d\'un souffle.' },
  'faiblesse-cloche': { famille: 'faiblesse', titre: 'La peur des cloches', texte: 'Le démon craint les cloches. Chaque vibration le fait reculer.' },
  'faiblesse-flamme': { famille: 'faiblesse', titre: 'La flamme claire', texte: 'Il voit par le feu des braseros. Une flamme pure l\'aveugle.' },
  'faiblesse-refus': { famille: 'faiblesse', titre: 'Le pouvoir du refus', texte: 'Le pacte ne tient que si l\'on accepte. Un refus dit à voix haute lui brûle la peau.' }
};
