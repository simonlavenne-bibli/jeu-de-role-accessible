/** La macralle, sorcière du pays de Liège. Seule créature animée pour l'instant (voir interface/animation.js). */
export default {
  id: 'macralle',
  actes: [2],
  chiffres: { seuil: 4, vie: 3, attaque: 3, degats: 2, fuite: 4 },
  image: 'images/macralle.jpg',
  animation: 'macralle',
  cri: 'macralle',
  signe: { onde: 'sawtooth', base: 300, filtre: 2200, volume: 0.24, grondement: true },
  textes: {
    nom: 'Macralle',
    porte: 'Une vieille voix marmonne. Un balai frotte les dalles.',
    arrivee: 'Deux yeux s\'allument dans le noir. Une macralle sort de l\'ombre, la vieille sorcière des contes, son balai à la main.',
    touche: ['Ta lame s\'abat. La macralle recule en sifflant.', 'Tu traverses sa robe noire. De la fumée s\'en échappe.'],
    rate: 'La macralle s\'écarte d\'un pas. Ta lame ne fend que l\'air.',
    attaque: 'La macralle bondit, toutes griffes dehors.',
    manque: 'La macralle crache un sort de travers. Il s\'éteint sur le mur.',
    parade: 'Ses griffes ripent sur le bois de ton bouclier.',
    recu: ['Ses griffes passent ton bouclier.', 'Elle souffle un mot, et le froid te traverse.'],
    mort: 'La macralle fond en une flaque d\'encre noire.',
    victoire: 'La macralle se penche sur toi et murmure ton nom. Puis plus rien.'
  }
};
