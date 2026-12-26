/** Toutes les créatures du jeu. Une nouvelle créature : sa fiche, puis une ligne ici. */
import squelette from './squelette.js';
import farfadet from './farfadet.js';
import loupGarou from './loup-garou.js';
import macralle from './macralle.js';
import blancMoussi from './blanc-moussi.js';
import demon from './demon.js';

export var CREATURES = {};
[squelette, farfadet, loupGarou, macralle, blancMoussi, demon].forEach(function (c) { CREATURES[c.id] = c; });
export var BOSS = 'demon';
