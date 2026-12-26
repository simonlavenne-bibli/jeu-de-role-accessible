/** Tous les lieux du jeu, rangés par acte. */
import acte1 from './acte1.js';
import acte2 from './acte2.js';

export var LIEUX = {};
acte1.concat(acte2).forEach(function (l) { LIEUX[l.id] = l; });
