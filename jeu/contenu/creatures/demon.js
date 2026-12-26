/** Le démon : l'adversaire final. On ne peut pas le fuir (fuite : 0). */
export default {
  id: 'demon',
  actes: [],
  chiffres: { seuil: 5, vie: 4, attaque: 2, degats: 2, fuite: 0 },
  image: '../essais/images/demon.jpg',
  cri: 'demon',
  signe: { onde: 'sawtooth', base: 65, filtre: 600, volume: 0.40, souffle: true },
  textes: {
    nom: 'Démon',
    porte: 'Une chaleur sourde bat derrière la pierre.',
    arrivee: 'La chaleur devient insoutenable. Entre les colonnes, à la lueur des braseros, le démon déploie ses ailes et tend vers toi ses griffes.',
    touche: ['Ta lame entaille son aile.', 'Ton coup fait jaillir une gerbe de braises.'],
    rate: 'Ta lame ripe sur ses écailles.',
    attaque: 'Le démon lève un poing de pierre.',
    manque: 'Le poing du démon fait éclater une colonne, à un pas de toi.',
    parade: 'Ton bouclier plie sous le choc, mais il tient.',
    recu: ['Son poing t\'écrase l\'épaule.', 'Ses griffes brûlantes te lacèrent.'],
    mort: 'Le démon s\'effondre et se dissout en cendres.',
    victoire: 'Le démon referme ses ailes sur toi. Les braseros s\'éteignent un à un.'
  }
};
