/** Le Blanc Moussi, inspiré du carnaval de Stavelot. */
export default {
  id: 'blanc-moussi',
  actes: [2],
  chiffres: { seuil: 4, vie: 4, attaque: 3, degats: 1, fuite: 4 },
  image: 'images/blanc-moussi.jpg',
  cri: 'blanc-moussi',
  signe: { onde: 'sine', base: 220, filtre: 1500, volume: 0.45, souffle: true },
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
