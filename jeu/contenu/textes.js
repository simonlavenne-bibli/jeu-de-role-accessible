/**
 * textes.js — Toutes les phrases du jeu, chacune avec un identifiant.
 *
 * L'identifiant est aussi le nom du fichier de voix : la phrase « combat.ecoute »
 * se lit dans jeu/voix/combat.ecoute.mp3. Pour remplacer la voix provisoire par une
 * voix enregistrée, il suffit de déposer un fichier du même nom. Voir docs/voix.md.
 *
 * Chaque phrase est entière : aucun nombre ni nom n'est collé au milieu.
 * Tutoiement, et aucun accord qui donnerait un genre au héros.
 */
import { CREATURES } from './creatures/index.js';
import { LIEUX } from './lieux/index.js';
import { INFORMATIONS } from './informations.js';

export var TEXTES = {
  // --- Accueil et menus -------------------------------------------------
  'titre.accueil': 'Legia',
  'titre.entree': 'Réglons le jeu à ta façon',
  'mode.question': 'Comment veux-tu jouer ? Ici, touche une fois un bouton pour l\'entendre, et une deuxième fois pour le choisir. Au clavier, les flèches et la touche Entrée suffisent.',
  'mode.voix': 'Je joue à l\'oreille',
  'mode.agrandi': 'Je vois mal l\'écran',
  'mode.vue': 'Je vois bien l\'écran',
  'mode.lecteur': 'J\'utilise un lecteur d\'écran',
  'menu.bienvenue': 'Tu te réveilles sous la cathédrale de Legia. Une partie dure environ quinze minutes, et aucune ne ressemble à la précédente.',
  'menu.nouvelle': 'Nouvelle partie',
  'menu.reprendre': 'Reprendre ma partie',
  'menu.carnet': 'Mon carnet',
  'menu.histoire': 'Introduction : l\'histoire avant ton réveil',
  'menu.regles': 'Règles et sons du combat',
  'menu.reglages': 'Réglages',
  'menu.ecraser': 'Une partie est en cours. En commencer une nouvelle l\'effacera.',
  'menu.confirmer': 'Commencer quand même',
  'titre.menu': 'Menu',
  'titre.histoire': 'Introduction',
  'titre.reglages': 'Réglages',
  'titre.regles': 'Règles',
  'titre.carnet': 'Mon carnet',
  'titre.point': 'Où j\'en suis',
  'titre.avis': 'Ton avis',

  // --- Choix communs ----------------------------------------------------
  'choix.continuer': 'Continuer',
  'choix.suivant': 'Suivant',
  'choix.retour': 'Retour',
  'choix.menu': 'Menu principal',
  'choix.gauche': 'La porte de gauche',
  'choix.droite': 'La porte de droite',
  'choix.reecouter-portes': 'Réécouter les deux portes',
  'choix.accepter': 'Laisser faire',
  'choix.chance': 'Lancer un dé de chance',
  'choix.combattre': 'Combattre',
  'choix.sons': 'Écouter ses trois sons',
  'choix.attaquer': 'Attaquer',
  'choix.esquiver': 'Esquiver',
  'choix.parer': 'Parer',
  'choix.fuir': 'Fuir',
  'choix.reecouter': 'Réécouter le son',
  'choix.monstre': 'À son tour',
  'choix.bouclier': 'Lever ton bouclier',
  'choix.eviter': 'Éviter le coup',
  'choix.bouclier-neuf': 'Prendre le bouclier neuf',
  'choix.amulette': 'Prendre l\'amulette',
  'choix.lancer': 'Lancer le dé',
  'choix.refuser': 'Refuser, et te battre',
  'choix.refuser.voix': 'Refuser à voix haute, et te battre',
  'choix.faiblesse': 'Exploiter une faiblesse',
  'choix.faiblesse-flamme': 'Brandir ta torche : sa prochaine attaque rate.',
  'choix.faiblesse-nom': 'Dire son nom : ton prochain coup touche.',
  'choix.faiblesse-cloche': 'Faire sonner les cloches : il devient plus facile à toucher.',
  'choix.marche': 'Accepter son marché',
  'choix.fouiller.4': 'Fouiller. Il faut 4 ou plus.',
  'choix.fouiller.3': 'Fouiller. Il faut 3 ou plus.',
  'choix.denoncer': 'Glisser les preuves par la grille',
  'choix.degager': 'Dégager les pierres',
  'choix.rejouer': 'Jouer une autre partie',
  'choix.avis': 'Donner mon avis',

  // --- Départ, portes, actes --------------------------------------------
  'titre.depart': 'Les catacombes',
  'depart.1': 'Vous étiez quatre à enquêter sur les pèlerins disparus de Legia : Bertrand, Isaure, Gilles, et toi. On vous a repérés. La voûte s\'est effondrée derrière vous.',
  'depart.2': 'Tu reprends conscience. La torche brûle encore. Bertrand, Isaure et Gilles ne répondent pas. Derrière toi, un mur de roche. Devant toi, l\'obscurité.',
  'depart.3': 'Ton épée est restée sous les pierres. Il te reste un bouclier, qui se brisera au troisième coup arrêté.',
  'titre.couloir': 'Le couloir',
  'couloir.entree': 'Un couloir. Une porte à gauche, une porte à droite. Au fond, l\'obscurité semble bouger.',
  'choix.observer': 'Observer l\'obscurité. Il faut 2 ou plus, sinon elle t\'avale.',
  'couloir.1': 'Un frisson caresse ton échine. L\'obscurité du couloir n\'est pas normale, et elle gagne du terrain. Tu ramasses une vieille torche, tu l\'allumes et tu la jettes au loin. Elle s\'éteint d\'un coup, dans un bruit de souffle.',
  'couloir.2': 'Dès qu\'une pièce devient sombre, aucun retour en arrière n\'est possible. Quelqu\'un, ou quelque chose, veut t\'attirer de force quelque part. Il faut absolument avancer vers la lumière.',
  'couloir.avale': 'Un frisson caresse ton échine. Trop tard. L\'obscurité se jette sur toi, et elle t\'avale.',
  'titre.portes': 'Deux portes',
  'portes.ecoute': 'Deux portes. Tu tends l\'oreille.',
  'portes.gauche': 'À gauche.',
  'portes.droite': 'À droite.',
  'titre.gardiens': 'Le passage est gardé',
  'gardiens.0': 'Deux couloirs, et quelque chose attend dans chacun. Tu n\'as que tes poings. Écoute, et choisis ton adversaire.',
  'gardiens.1': 'Pour descendre, il n\'y a que deux passages. Derrière chacun, quelque chose attend.',
  'gardiens.2': 'Pour atteindre le cœur de la cathédrale, il reste deux passages. Aucun n\'est vide.',
  'titre.acte2': 'Sous la cathédrale',
  'acte2.debut': 'L\'escalier débouche sous la cathédrale. La pierre est plus lisse, l\'air sent la cire et l\'encens. Au-dessus de toi, on prie. On ne sait rien.',
  'titre.resultat': 'Ton action',

  // --- Rattraper un dé --------------------------------------------------
  'rattrapage.karma': 'Ton karma peut corriger le dé.',
  'rattrapage.chance': 'Un dé de chance peut encore te sauver. Il faut 4 ou plus.',
  'rattrapage.mortel': 'Ce coup est mortel.',
  'chance.reussie': 'La chance est avec toi.',
  'chance.ratee': 'La chance te tourne le dos.',
  'karma.corrige': 'Ton karma fait basculer le dé.',

  // --- Effets -----------------------------------------------------------
  'effet.vie.1': 'Tu regagnes 1 point de vie.',
  'effet.vie.2': 'Tu regagnes tes points de vie.',
  'effet.vie.pleine': 'Tes points de vie étaient déjà au complet.',
  'effet.vie.-1': 'Tu perds 1 point de vie.',
  'effet.vie.tenue': 'Le choc est rude, mais tu tiens debout.',
  'effet.karma.1': 'Tu gagnes 1 point de karma.',
  'effet.karma.2': 'Tu gagnes 2 points de karma.',
  'effet.chance.1': 'Tu gagnes 1 dé de chance.',
  'info.deja': 'Tu le savais déjà, mais cette confirmation te donne du courage.',

  // --- La fouille, l'arrestation et les compagnons ------------------------------------------
  'titre.fouille': 'La fouille',
  'fouille.entree': 'Avant de repartir, tu fouilles la pièce.',
  'fouille.entree.des': 'Avant de repartir, tu jettes les dés de feu dans la flamme de ta torche. Elle se penche, et te montre où fouiller.',
  'des-de-feu.trouves': 'Deux petits dés, chauds comme des braises. Les dés de feu d\'Isaure ! Elle y lisait l\'avenir, dans les flammes.',
  'des-de-feu.usage': 'Désormais, tes fouilles réussissent sur 3 ou plus. Et tu peux encore fouiller ici.',
  'point.des-de-feu': 'Tu portes les dés de feu d\'Isaure. Tes fouilles réussissent sur 3 ou plus.',
  'fouille.trouve': 'Tu cherches à tâtons. Soudain, tu t\'arrêtes.',
  'fouille.rien': 'Tu cherches à tâtons, longtemps. Rien. Si cette pièce a un secret, elle le garde.',
  'preuve.compte.1': 'C\'est une preuve contre le frère hospitalier. Il t\'en faut trois pour le faire arrêter.',
  'preuve.compte.2': 'C\'est ta deuxième preuve. Encore une, et tu pourras faire arrêter le frère hospitalier.',
  'preuve.compte.3': 'C\'est ta troisième preuve. Elle suffit pour faire arrêter le frère hospitalier.',
  'preuve.compte.4': 'C\'est ta quatrième preuve. Le frère hospitalier ne pourra plus rien nier.',
  'trace.compte.1': 'C\'est une trace de tes compagnons. Encore une, et tu sauras où chercher.',
  'trace.compte.2': 'C\'est ta deuxième trace. Tu sais maintenant où chercher Isaure.',
  'trace.compte.3': 'C\'est ta troisième trace. Tu sais où chercher Isaure et Gilles.',
  'trace.compte.4': 'C\'est ta quatrième trace. Tu sais où chercher Isaure, Gilles et Bertrand.',
  'titre.arrestation': 'Sous la grille',
  'arrestation.grille': 'Au-dessus de toi, une grille donne sur la cathédrale. C\'est la messe. Tu reconnais une voix douce : celle du frère hospitalier.',
  'arrestation.1': 'Les preuves passent de main en main. Le chant s\'arrête. Un cri, des pas qui courent, une porte qu\'on verrouille.',
  'arrestation.2': '« Au nom du mayeur ! » Les gardes emmènent le frère hospitalier.',
  'arrestation.3': 'Plus personne ne livrera de pèlerins au démon. Il aura 2 points de vie en moins.',
  'aide.arrestation': 'Plus personne ne le nourrit : il a déjà perdu 2 points de vie.',
  'point.arrete': 'Le frère hospitalier est arrêté.',
  'titre.liberation': 'Derrière le mur',
  'liberation.perdu': 'Trois coups, une pause, deux coups. C\'est le signal de la compagnie ! Mais l\'écho vient de partout. Avec une seule trace, tu ne sais pas où creuser.',
  'liberation.signal': 'Trois coups, une pause, deux coups. C\'est le signal de la compagnie ! Tu suis les traces jusqu\'à un éboulis. On frappe encore, juste derrière.',
  'liberation.isaure': 'Une main sort des pierres et serre la tienne. C\'est Isaure. « Je savais que tu viendrais. »',
  'liberation.gilles': 'Gilles sort à son tour, blanc de poussière. « Des heures là-dedans, et pas une seule serrure. »',
  'liberation.bertrand': 'Bertrand passe le dernier et repousse un bloc d\'un coup d\'épaule. « Bon. On finit le travail ? »',
  'liberation.aide.1': 'Isaure se battra contre le démon à tes côtés.',
  'liberation.aide.2': 'Isaure et Gilles se battront contre le démon à tes côtés.',
  'liberation.aide.3': 'Vous êtes de nouveau quatre. Tous les trois se battront contre le démon à tes côtés.',
  'aide.1': 'Isaure frappe la première. Le démon perd 1 point de vie.',
  'aide.2': 'Isaure et Gilles frappent les premiers. Le démon perd 2 points de vie.',
  'aide.3': 'Isaure, Gilles et Bertrand frappent les premiers. Le démon perd 3 points de vie.',
  'point.liberes.1': 'Isaure est avec toi.',
  'point.liberes.2': 'Isaure et Gilles sont avec toi.',
  'point.liberes.3': 'Isaure, Gilles et Bertrand sont avec toi.',

  // --- Équipement --------------------------------------------------------
  'titre.objet': 'Ton équipement',
  'objet.epee': 'Là où elle est tombée, tes doigts se referment sur une poignée. Une épée ! Tu toucheras plus facilement, et un 6 comptera double.',
  'objet.choix': 'Elle gardait un bouclier et une amulette. Tu ne peux emporter qu\'un seul des deux.',
  'objet.offre-bouclier': 'Le bouclier est neuf : il arrêtera trois coups.',
  'objet.offre-amulette': 'L\'amulette de la Lumière arrêtera un coup mortel, une seule fois.',
  'objet.bouclier-neuf': 'Tu passes le bouclier neuf à ton bras.',
  'objet.amulette': 'Tu passes l\'amulette à ton cou. Elle est tiède.',
  'objet.bouclier-seul': 'Elle gardait un bouclier neuf. Tu le passes à ton bras : il arrêtera trois coups.',
  'bouclier.etat.3': 'Ton bouclier est intact. Il peut arrêter trois coups.',
  'bouclier.etat.2': 'Ton bouclier est fêlé. Il peut encore arrêter deux coups.',
  'bouclier.etat.1': 'Ton bouclier est fendu. Il ne peut plus arrêter qu\'un seul coup.',
  'bouclier.etat.0': 'Tu n\'as plus de bouclier.',
  'bouclier.use.2': 'Ton bouclier craque. Il tiendra encore deux coups.',
  'bouclier.use.1': 'Ton bouclier se fend. Il ne tiendra plus qu\'un seul coup.',
  'bouclier.use.0': 'Ton bouclier vole en éclats !',
  'point.epee': 'Tu portes une épée.',
  'point.mains': 'Tu n\'as pas d\'arme.',
  'point.amulette': 'Tu portes l\'amulette de la Lumière. Elle arrêtera un coup mortel.',

  // --- Combat -----------------------------------------------------------
  'titre.combat': 'Combat',
  'titre.apprendre': 'Ses trois sons',
  'combat.ecoute': 'Écoute.',
  'combat.bondir.juste': 'Bien entendu ! Elle allait bondir. Tu gagnes 1 point de karma.',
  'combat.proteger.juste': 'Bien entendu ! Elle se protégeait. Tu gagnes 1 point de karma.',
  'combat.tourner.juste': 'Bien entendu ! Elle cherchait une faille. Tu gagnes 1 point de karma.',
  'combat.bondir.faux': 'Mauvaise réponse. Elle allait bondir : il fallait esquiver.',
  'combat.proteger.faux': 'Mauvaise réponse. Elle se protégeait : il fallait attaquer.',
  'combat.tourner.faux': 'Mauvaise réponse. Elle cherchait une faille : il fallait parer.',
  'combat.surprise': 'Elle te surprend ! Son attaque part à coup sûr.',
  'combat.plein.bondir': 'Bien entendu ! Elle allait bondir. Ton karma est au maximum.',
  'combat.plein.proteger': 'Bien entendu ! Elle se protégeait. Ton karma est au maximum.',
  'combat.plein.tourner': 'Bien entendu ! Elle cherchait une faille. Ton karma est au maximum.',
  'combat.critique': 'Un 6 ! Ton coup compte double.',
  'combat.leve-bouclier': 'Lève ton bouclier. Il faut 4 ou plus.',
  'combat.sans-bouclier': 'Tu n\'as plus de bouclier. Il faut un 6 pour éviter le coup.',
  'combat.evite': 'Tu te jettes de côté. Le coup te frôle.',
  'combat.amulette': 'Le coup allait te tuer. L\'amulette éclate en lumière et l\'arrête. Il n\'en reste que de la poussière.',
  'combat.mains': 'À mains nues, tu touches plus difficilement.',
  'combat.mains.affaiblie': 'Elle est déjà affaiblie. Mais à mains nues, tu touches plus difficilement.',
  'mains.touche.1': 'Ton poing la frappe de plein fouet.',
  'mains.touche.2': 'Tu la repousses d\'un violent coup d\'épaule.',
  'mains.rate': 'Ton poing ne rencontre que le vide.',
  'combat.fuite-reussie': 'Tu lui échappes par une brèche. Derrière toi, elle frappe la pierre de rage.',
  'combat.fuite-ratee': 'Elle te barre le passage.',
  'combat.victoire': 'Victoire ! La créature ne se relèvera pas.',
  'combat.rien': 'Elle ne gardait rien. Tu connais déjà tous ses secrets.',
  'apprendre.bondir': 'Un élan vif et bref : elle va bondir. Esquive.',
  'apprendre.proteger': 'Un son sourd : elle se protège. Attaque.',
  'apprendre.tourner': 'Un raclement : elle cherche une faille. Pare.',

  // --- Les faiblesses du démon ---------------------------------------------
  // usage : en la découvrant. coup et suite : quand on s'en sert.
  'titre.faiblesse': 'Ses faiblesses',
  'faiblesse.question': 'Chacune sert une seule fois, sans perdre ton tour.',
  'faiblesse-flamme.usage': 'C\'est une faiblesse du démon. Il ne rate jamais son coup, sauf si tu brandis ta torche.',
  'faiblesse-flamme.coup': 'Tu brandis ta torche devant ses yeux. La flamme claire l\'aveugle, et il hurle.',
  'faiblesse-flamme.suite': 'Il ratera sa prochaine attaque.',
  'faiblesse-flamme.aveugle': 'Aveuglé, il frappe au hasard.',
  'faiblesse-nom.usage': 'C\'est une faiblesse du démon. Face à lui, tu pourras dire son nom.',
  'faiblesse-nom.coup': 'Tu dis le nom gravé sur l\'autel. Le démon se fige, le temps d\'un souffle.',
  'faiblesse-nom.suite': 'Ton prochain coup le touchera à coup sûr.',
  'faiblesse-nom.obeit': 'Mais il obéit encore à son nom, et ne peut rien éviter.',
  'faiblesse-cloche.usage': 'C\'est une faiblesse du démon. Face à lui, tu pourras faire sonner les cloches.',
  'faiblesse-cloche.coup': 'Tu frappes une colonne de toutes tes forces. La pierre vibre jusqu\'à la tour, et les cloches répondent.',
  'faiblesse-cloche.suite': 'Le démon recule et baisse sa garde, jusqu\'à la fin du combat.',
  'faiblesse-refus.usage': 'C\'est une faiblesse du démon. S\'il te propose un marché, refuse : ce refus le blessera.',

  // --- Règles -----------------------------------------------------------
  'regle.1': 'Avant chaque assaut, la créature fait entendre un son. Choisis la bonne réponse : tu gagnes 1 point de karma. Avec une mauvaise réponse, elle te surprend, et son attaque part à coup sûr.',
  'regle.2': 'Ensuite, un seul dé décide si tu touches. S\'il te manque un ou plusieurs points, ton karma peut les payer.',
  'regle.3': 'Puis la créature attaque. Ton bouclier l\'arrête sur 4 ou plus, mais il se brise au troisième coup arrêté. Sans bouclier, il faut un 6. Là aussi, le karma peut corriger le dé.',
  'regle.4': 'Contre un coup mortel, une fuite ratée ou un piège, il te reste tes dés de chance.',
  'regle.5': 'Si tu n\'as plus de points de vie, la partie est finie. Tes blessures ne guérissent que dans certains lieux.',
  'regle.6': 'Si tu découvres une faiblesse du démon, tu pourras t\'en servir une fois contre lui, sans perdre ton tour.',

  // --- Antichambre et fins ----------------------------------------------
  'titre.antichambre': 'L\'antichambre',
  'antichambre.1': 'Une dernière salle, et une chaleur de forge. Tu reprends ton souffle contre le mur.',
  'antichambre.2': 'Une voix te parle, sans bouche et sans écho. « Tu cherches tes amis. Je peux te les rendre. Il suffit que tu remontes, et que tu te taises. »',
  'antichambre.2.amis': 'Une voix vous parle, sans bouche et sans écho. « Des retrouvailles. Comme c\'est touchant. Je peux vous laisser remonter, tous les quatre. Il suffit que vous vous taisiez. »',
  'antichambre.2.arret': 'Une voix te parle, sans bouche et sans écho. « Tu m\'as pris mon serviteur. Je peux te rendre tes amis. Il suffit que tu m\'en trouves un autre. »',
  'antichambre.2.amis.arret': 'Une voix vous parle, sans bouche et sans écho. « Vous m\'avez pris mon serviteur. Je peux vous laisser remonter, tous les quatre. Il suffit que vous m\'en trouviez un autre. »',
  'antichambre.refus': '« Non. » Le mot résonne sous la voûte.',
  'antichambre.conseil': 'Tu te souviens : un refus dit à voix haute lui brûle la peau.',
  'antichambre.brulure': 'Le démon hurle. Ton refus lui brûle la peau : il aura 1 point de vie en moins.',
  'antichambre.faiblesses': 'Tu connais ses faiblesses. Pendant le combat, tu pourras les exploiter.',
  'titre.fin.sans-preuve': 'Sans preuve',
  'fin.sans-preuve.1': 'Le démon n\'est plus que cendres. Tu remontes vers le jour, et personne ne marche à côté de toi.',
  'fin.sans-preuve.2': 'Le mayeur t\'écoute sans te regarder. « Je ne vous connais pas », dit-il. À l\'hospice, le frère hospitalier accueille déjà d\'autres pauvres.',
  'fin.sans-preuve.3': 'Avec trois preuves, on aurait arrêté le frère hospitalier. Avec deux traces, tu aurais retrouvé Isaure.',
  'titre.fin.verite': 'La vérité',
  'fin.verite.1': 'Le démon n\'est plus que cendres. Tu remontes dans la cathédrale, et la foule s\'écarte pour te laisser passer.',
  'fin.verite.2': 'Le frère hospitalier est sous les verrous. Ce soir-là, Legia prononce enfin les noms de ses disparus.',
  'fin.verite.3': 'Tes compagnons, eux, manquent toujours. Avec deux traces, tu aurais retrouvé Isaure.',
  'titre.fin.compagnon': 'Les compagnons',
  'fin.compagnon.1': 'Le démon n\'est plus que cendres. Dans le silence, une main se pose sur ton épaule.',
  'fin.compagnon.2': 'Vous remontez ensemble, et l\'aube sur Legia n\'a jamais été aussi belle.',
  'fin.compagnon.3': 'Le frère hospitalier, lui, dort encore tranquille. Avec trois preuves, on l\'aurait arrêté.',
  'titre.fin.delivree': 'Legia délivrée',
  'fin.delivree.1': 'Le démon n\'est plus que cendres. Vous remontez ensemble dans la cathédrale, et la foule s\'écarte pour vous laisser passer.',
  'fin.delivree.2': 'Le frère hospitalier est sous les verrous. Ce soir-là, toutes les cloches de Legia sonnent pour les disparus.',
  'fin.delivree.3': 'C\'est une victoire complète.',
  'fin.liberes.1': 'Gilles et Bertrand sont restés sous la pierre. Isaure dit leurs noms à voix haute.',
  'fin.liberes.2': 'Bertrand est resté sous la pierre. Isaure et Gilles disent son nom à voix haute.',
  'fin.liberes.3': 'Vous étiez quatre à descendre. Vous êtes quatre à remonter.',
  'titre.fin.marche': 'Défaite : le marché',
  'fin.marche.1': '« Bien », dit la voix. La roche s\'écarte. Tu remontes vers la lumière, et tes trois compagnons marchent à côté de toi.',
  'fin.marche.2': 'Ils sourient. Ils ne parlent pas. Ils ne clignent jamais des yeux. Au matin, un pauvre frappe à la porte de l\'hospice, et tu ne dis rien.',
  'fin.marche.3': 'C\'est une défaite. Le démon a gagné, et d\'autres pèlerins vont disparaître.',
  'titre.mort': 'Tu tombes',
  'mort.1': 'Le noir se referme. Ta torche roule sur la pierre, et plus rien ne bouge.',
  'mort.2': 'Ta partie s\'arrête ici. Ton carnet garde tout ce que tu as découvert.',

  // --- Bilan et carnet --------------------------------------------------
  'titre.bilan': 'Ton carnet se remplit',
  'carnet.vide': 'Ton carnet est encore vide. Chaque partie y laissera des traces.',
  'carnet.autres': 'D\'autres portes, d\'autres créatures et d\'autres fins t\'attendent.',
  'carnet.complet': 'Tu connais tous les secrets et toutes les fins de Legia.',
  'avis.question': 'Cette partie t\'a plu ? Réponds de 1 à 5. Ta note et le résumé de ta partie seront envoyés à l\'équipe de La Lumière.',
  'avis.note.1': 'Pas du tout',
  'avis.note.2': 'Un peu',
  'avis.note.3': 'Moyennement',
  'avis.note.4': 'Bien',
  'avis.note.5': 'Beaucoup',
  'avis.non': 'Ne rien envoyer',
  'avis.merci': 'Merci, ton avis est envoyé.',
  'avis.echec': 'L\'envoi n\'a pas marché. Tu peux réessayer avec une connexion.',

  // --- Outils et réglages -----------------------------------------------
  'outil.repeter': 'Répéter',
  'outil.point': 'Où j\'en suis',
  'outil.regles': 'Règles',
  'outil.menu': 'Menu',
  'point.sauvegarde': 'Ta partie est enregistrée à chaque instant sur cet appareil.',
  'etat.oui': 'Oui',
  'etat.non': 'Non',
  'reglage.voix': 'Voix du jeu',
  'reglage.double': 'Toucher deux fois pour choisir',
  'reglage.musique': 'Musique',
  'reglage.bruitages': 'Bruitages et ambiance',
  'reglage.des': 'Dés animés',
  'reglage.lancer': 'Lancer du dé',
  'lancer.doigt': 'Avec le dé',
  'lancer.auto': 'Automatique',
  'reglage.images': 'Illustrations',
  'reglage.mouvements': 'Animations des combats',
  'reglage.vibrations': 'Vibrations',
  'reglage.volume-voix': 'Volume de la voix',
  'reglage.volume-bruitages': 'Volume des bruitages',
  'reglage.volume-ambiance': 'Volume de l\'ambiance',
  'reglage.volume-indices': 'Volume des sons à écouter',
  'reglage.couleurs': 'Couleurs',
  'reglage.taille': 'Taille du texte',
  'couleur.blanc-sur-noir': 'Blanc sur noir',
  'couleur.noir-sur-blanc': 'Noir sur blanc',
  'couleur.jaune-sur-noir': 'Jaune sur noir',
  'couleur.orange-sur-noir': 'Orange sur noir',
  'taille.100': 'Normale',
  'taille.125': 'Grande',
  'taille.150': 'Très grande',
  'taille.175': 'Immense',
  'taille.200': 'Géante',
  'taille.250': 'Maximale',
  'etat.actuel': 'réglage actuel',
  'reglage.refaire': 'Refaire mes réglages pas à pas',

  // --- Le parcours de réglages, à l'entrée du jeu -------------------------
  'titre.geste': 'Essaie le geste',
  'entree.geste': 'Dans ce jeu, touche un bouton une fois pour l\'entendre, et une deuxième fois pour le choisir. Il y a un seul bouton sur cet écran. Au clavier, appuie sur Entrée.',
  'entree.geste.bouton': 'Continuer : touche-moi deux fois',
  'entree.volume': 'Tu m\'entends bien ? Règle d\'abord le son de ton appareil. Tu peux ensuite baisser ma voix ici, sans baisser les autres sons.',
  'entree.taille': 'Chaque bouton est écrit à la taille qu\'il propose. L\'écran change dès que tu choisis : compare, puis continue.',
  'entree.couleurs': 'Chaque bouton montre ses couleurs. L\'écran change dès que tu choisis : compare, puis continue.',
  'entree.voix': 'Veux-tu que la voix du jeu te lise les textes ? Ils sont toujours écrits à l\'écran.',
  'entree.voix.oui': 'Oui, avec la voix',
  'entree.voix.non': 'Non, je lis sans la voix',
  'titre.resume': 'Tes réglages',
  'entree.lecteur': 'Ton lecteur d\'écran lit tout, et la voix du jeu se tait.',
  'entree.resume': 'Tu peux tout changer plus tard, dans les réglages du menu principal.',
  'entree.valider': 'C\'est bon pour moi',
  'entree.affichage': 'Changer la taille du texte ou les couleurs',
  'entree.autres': 'Découvrir les autres options',
  'entree.recommencer': 'Recommencer les réglages',
  'entree.option-suivante': 'Option suivante',
  'entree.revenir': 'Revenir à mes réglages',
  'titre.volumes': 'Volumes',
  'explique.images': 'Un dessin de chaque créature s\'affiche pendant les combats. Sans lui, le texte a plus de place, et tu ne perds aucune information.',
  'explique.mouvements': 'Les créatures bougent à chaque coup. Coupe les animations si les mouvements te gênent : les dessins restent fixes.',
  'explique.des': 'Les dés roulent à l\'écran avec leur bruit avant chaque résultat. Sans eux, le résultat arrive tout de suite.',
  'explique.lancer': 'Avec le dé : tu le fais glisser, ou tu appuies dessus. Automatique : il roule tout seul dès que tu as choisi.',
  'explique.vibrations': 'Ton appareil vibre quand un coup porte ou quand tu perds de la vie.',
  'explique.double': 'Le premier toucher fait entendre le bouton, le deuxième le choisit. C\'est utile pour ne rien choisir par erreur.',
  'explique.bruitages': 'Les coups, les cris et le fond sonore des catacombes. Les sons à reconnaître en combat restent toujours audibles.',
  'explique.musique': 'Une musique sombre accompagne l\'introduction et les moments importants.',
  'explique.volumes': 'Chaque sorte de son a son propre volume. Les sons à écouter sont ceux qui annoncent ce que la créature va faire.'
};

// --- Phrases avec un nombre : une phrase entière par nombre --------------
function points(n, mot) { return n + (n > 1 ? ' points de ' : ' point de ') + mot; }
var n;
for (n = 1; n <= 6; n += 1) {
  TEXTES['de.heros.' + n] = 'Ton dé donne ' + n + '.';
  TEXTES['de.creature.' + n] = 'Son dé donne ' + n + '.';
  TEXTES['de.bouclier.' + n] = 'Ton bouclier donne ' + n + '.';
  TEXTES['de.chance.' + n] = 'Le dé de chance donne ' + n + '.';
}
for (n = 1; n <= 5; n += 1) {
  TEXTES['numero.' + n] = String(n);
  TEXTES['manque.' + n] = 'Il te manque ' + n + (n > 1 ? ' points.' : ' point.');
}
for (n = 1; n <= 3; n += 1) { TEXTES['choix.karma.' + n] = 'Dépenser ' + points(n, 'karma'); }
for (n = 6; n <= 12; n += 1) { TEXTES['numero.' + n] = String(n); }
for (n = 3; n <= 6; n += 1) {
  TEXTES['seuil.' + n] = n === 6 ? 'Pour la toucher, il faut un 6.' : 'Pour la toucher, il faut ' + n + ' ou plus.';
  TEXTES['seuil-fuite.' + n] = n === 6 ? 'Pour fuir, il faut un 6.' : 'Pour fuir, il faut ' + n + ' ou plus.';
}
TEXTES['seuil-fuite.0'] = 'Cette fois, aucune fuite n\'est possible.';
for (n = 1; n <= 2; n += 1) { TEXTES['perte.' + n] = 'Tu perds ' + points(n, 'vie') + '.'; }
for (n = 1; n <= 7; n += 1) { TEXTES['creature.reste.' + n] = 'Il lui reste ' + points(n, 'vie') + '.'; }
for (n = 1; n <= 3; n += 1) { TEXTES['heros.vie.' + n] = 'Tu as ' + points(n, 'vie') + ' sur 3.'; }
for (n = 0; n <= 3; n += 1) { TEXTES['heros.karma.' + n] = n ? 'Tu as ' + points(n, 'karma') + '.' : 'Tu n\'as pas de karma.'; }
for (n = 0; n <= 5; n += 1) {
  TEXTES['heros.chance.' + n] = n ? 'Il te reste ' + n + (n > 1 ? ' dés de chance.' : ' dé de chance.') : 'Tu n\'as plus de dé de chance.';
}
for (n = 0; n <= 12; n += 1) {
  TEXTES['carnet.infos.' + n] = n ? 'Tu connais ' + n + (n > 1 ? ' secrets' : ' secret') + ' sur 12.' : 'Tu ne connais encore aucun secret.';
}
for (n = 0; n <= 4; n += 1) {
  TEXTES['point.preuves.' + n] = n ? 'Tu tiens ' + n + (n > 1 ? ' preuves.' : ' preuve.') : 'Tu n\'as aucune preuve.';
  TEXTES['point.traces.' + n] = n ? 'Tu suis ' + n + (n > 1 ? ' traces de tes compagnons.' : ' trace de tes compagnons.') : 'Tu n\'as aucune trace de tes compagnons.';
  TEXTES['point.faiblesses.' + n] = n ? 'Tu connais ' + n + (n > 1 ? ' faiblesses du démon.' : ' faiblesse du démon.') : 'Tu ne connais aucune faiblesse du démon.';
}
for (n = 0; n <= 5; n += 1) {
  TEXTES['carnet.fins.' + n] = n ? 'Tu as vu ' + n + (n > 1 ? ' fins' : ' fin') + ' sur 5.' : 'Tu n\'as encore vu aucune fin.';
}
for (n = 25; n <= 100; n += 25) { TEXTES['volume.' + n] = n + ' pour cent'; }
TEXTES['volume.0'] = 'Coupé';

// --- Phrases rangées dans les fiches --------------------------------------
Object.keys(CREATURES).forEach(function (id) {
  var t = CREATURES[id].textes;
  Object.keys(t).forEach(function (cle) {
    if (Array.isArray(t[cle])) { t[cle].forEach(function (phrase, i) { TEXTES['creature.' + id + '.' + cle + '.' + (i + 1)] = phrase; }); return; }
    TEXTES['creature.' + id + '.' + cle] = t[cle];
  });
});
Object.keys(LIEUX).forEach(function (id) {
  var l = LIEUX[id];
  TEXTES['lieu.' + id + '.titre'] = l.titre;
  TEXTES['lieu.' + id + '.porte'] = l.porte;
  TEXTES['lieu.' + id + '.entree'] = l.entree;
  l.choix.forEach(function (c) {
    TEXTES['lieu.' + id + '.' + c.id] = c.texte;
    TEXTES['lieu.' + id + '.' + c.id + '.reussite'] = c.reussite.texte;
    if (c.echec) { TEXTES['lieu.' + id + '.' + c.id + '.echec'] = c.echec.texte; }
  });
});
Object.keys(INFORMATIONS).forEach(function (id) {
  TEXTES['info.' + id] = INFORMATIONS[id].texte;
  TEXTES['info.' + id + '.titre'] = INFORMATIONS[id].titre;
});

// --- Créatures au masculin --------------------------------------------------
// Les phrases communes disent « elle », pour « la créature ». Ici, la même phrase avec « il » :
// une phrase nouvelle qui parle de la créature a besoin de sa version « .m ».
Object.assign(TEXTES, {
  'objet.epee.m': 'Là où il est tombé, tes doigts se referment sur une poignée. Une épée ! Tu toucheras plus facilement, et un 6 comptera double.',
  'objet.choix.m': 'Il gardait un bouclier et une amulette. Tu ne peux emporter qu\'un seul des deux.',
  'objet.bouclier-seul.m': 'Il gardait un bouclier neuf. Tu le passes à ton bras : il arrêtera trois coups.',
  'combat.bondir.juste.m': 'Bien entendu ! Il allait bondir. Tu gagnes 1 point de karma.',
  'combat.proteger.juste.m': 'Bien entendu ! Il se protégeait. Tu gagnes 1 point de karma.',
  'combat.tourner.juste.m': 'Bien entendu ! Il cherchait une faille. Tu gagnes 1 point de karma.',
  'combat.bondir.faux.m': 'Mauvaise réponse. Il allait bondir : il fallait esquiver.',
  'combat.proteger.faux.m': 'Mauvaise réponse. Il se protégeait : il fallait attaquer.',
  'combat.tourner.faux.m': 'Mauvaise réponse. Il cherchait une faille : il fallait parer.',
  'combat.surprise.m': 'Il te surprend ! Son attaque part à coup sûr.',
  'combat.plein.bondir.m': 'Bien entendu ! Il allait bondir. Ton karma est au maximum.',
  'combat.plein.proteger.m': 'Bien entendu ! Il se protégeait. Ton karma est au maximum.',
  'combat.plein.tourner.m': 'Bien entendu ! Il cherchait une faille. Ton karma est au maximum.',
  'combat.mains.affaiblie.m': 'Il est déjà affaibli. Mais à mains nues, tu touches plus difficilement.',
  'mains.touche.1.m': 'Ton poing le frappe de plein fouet.',
  'mains.touche.2.m': 'Tu le repousses d\'un violent coup d\'épaule.',
  'combat.fuite-reussie.m': 'Tu lui échappes par une brèche. Derrière toi, il frappe la pierre de rage.',
  'combat.fuite-ratee.m': 'Il te barre le passage.',
  'apprendre.bondir.m': 'Un élan vif et bref : il va bondir. Esquive.',
  'apprendre.proteger.m': 'Un son sourd : il se protège. Attaque.',
  'apprendre.tourner.m': 'Un raclement : il cherche une faille. Pare.'
});
for (n = 3; n <= 6; n += 1) { TEXTES['seuil.' + n + '.m'] = TEXTES['seuil.' + n].replace('la toucher', 'le toucher'); }

// L'identifiant de la phrase accordée à cette créature.
export function accorder(id, creature) {
  return creature && CREATURES[creature].genre === 'm' && (id + '.m') in TEXTES ? id + '.m' : id;
}

// La phrase d'un identifiant. Une phrase absente est une erreur, jamais un blanc.
export function texte(id) {
  if (!(id in TEXTES)) { throw new Error('Phrase inconnue : ' + id); }
  return TEXTES[id];
}
