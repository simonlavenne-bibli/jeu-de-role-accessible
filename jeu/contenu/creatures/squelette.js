/** Une fiche par créature : pour en ajouter une, copier ce fichier et l'inscrire dans index.js. */
export default {
  id: 'squelette',
  actes: [1],
  // seuil : dé à obtenir pour la toucher. attaque : dé qu'il lui faut pour te toucher. fuite : dé à obtenir pour lui échapper.
  chiffres: { seuil: 4, vie: 3, attaque: 3, degats: 1, fuite: 4 },
  image: '../essais/images/squelette.jpg',
  cri: 'squelette',
  signe: { onde: 'square', base: 660, filtre: 5000, volume: 0.12, cliquetis: true },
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
