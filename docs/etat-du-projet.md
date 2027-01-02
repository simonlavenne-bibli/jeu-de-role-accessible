# État du projet

Mis à jour le 2 janvier 2027.

**En une phrase :** le jeu se joue de bout en bout (`jeu/`), avec le combat « karma et son », une aventure à embranchements et des voix provisoires ; il reste à le tester sur iPhone et à enregistrer les voix.

## Fait

### Conception

- Cahier des charges et contrat de données validés par Simon (`docs/`).
- Règles de base : système D6, héros prédéfini (Habileté 7, Vie 12, 3 dés de chance), donjon de 8 salles plus un boss, sauvegarde à chaque salle.
- Bestiaire : gobelin, squelette, araignée géante, loup-garou, le Murmureur (créature propre au jeu), et un démon en boss final.
- Intrigue générale et prologue en cinq parties (`docs/intrigue.md`) : à Legia, un groupe de francs-tireurs enquête sur des pèlerins disparus et découvre un pacte avec un démon ; piégé dans les catacombes, un seul survit, le héros.

### Illustrations

- 16 images en pixel art monochrome, générées avec Canva puis converties par script, affichables en quatre couleurs.
- Au format du jeu dans la branche `illustrations-essai` (`assets/images/`), en blanc sur noir dans le dossier Drive, originaux dans Canva.
- Les règles de style et le bestiaire ont été ajoutés au cahier des charges sur la branche `illustrations-essai`, pas encore sur `main`.

### Premier prototype (branche `illustrations-essai`)

- `prototype/premier-combat.html` : porte, salle, combat contre un gobelin, butin.
- Dés animés à l'écran, jauges de vie, table de combat qui explique le calcul.
- Bruitages et ambiance fabriqués par le jeu, couleur sonore rétro.
- Voix en suspens : la synthèse du navigateur a été jugée mauvaise, et la voix enregistrée ne fonctionnait plus sur iPhone.

### Voix

- Deux voix neuronales essayées : A (Siwis, féminine, licence CC-BY 4.0) et B (Tom, masculine, licence AGPL). Simon préfère B.
- Décision : Simon fera enregistrer les textes par une personne. Liste des 118 phrases du prototype, avec consignes, dans le document « Textes à enregistrer — Premier combat » sur Claude.

### Essai des combats en texte seul (`main`)

- `essais/combats.html`, publiée sur GitHub Pages, compare sept systèmes :
  - **A :** relance risquée.
  - **B :** garder et relancer, inspiré de King of Tokyo.
  - **C :** lire le monstre, avec un indice sonore ou un indice texte.
  - **D :** seuil et karma, inspiré d'EZD6.
  - **E :** deux actions par tour, inspiré de TinyD6.
  - **F :** réserve de dés et états de santé, inspiré de Mini Six.
  - **G :** 2 dés contre 9, inspiré de Barbarians of Lemuria.
- Chaque combat terminé et chaque avis de testeur sont envoyés à la feuille Google « Essai des combats — résultats des testeurs ».
- La collecte fonctionne : premiers combats reçus le 20 novembre.
- Depuis le 20 novembre, les combats se jouent en tour par tour dans les sept systèmes. Tu lances tes dés, puis tes dégâts si le système en a. Ensuite seulement, le monstre lance ses dés, puis ses dégâts s'il te touche, chacun sur son bouton. Chaque assaut se termine par un bilan des points de vie des deux combattants (états de santé en F, squelettes encore debout en G).
- Depuis le 21 novembre, la page est découpée en écrans : menu principal (Jouer, Avis, Résultats et journal, Réglages), une question par écran, règles page par page. En combat, seuls les compteurs (monstre à gauche, héros à droite), le récit de l'étape et les choix sont affichés. Le système C se joue uniquement au son.
- Illustrations à l'encre dans l'essai des combats (21 novembre) : squelette, loup-garou et démon (`essais/images/`), en grand sur l'écran « Ton adversaire », puis en bandeau sous les compteurs. Images décoratives, ignorées par le lecteur d'écran ; un réglage permet de les masquer. Le style à l'encre reste un essai non validé.
- Textes d'arrivée accordés aux illustrations (21 novembre) : le démon apparaît entre les colonnes, à la lueur des braseros (plus de trône) ; contre la bande du système G, un squelette s'avance et les deux autres attendent dans l'ombre.
- Essai des dés en 3D (21 novembre, `essais/des.html`) : 1, 2, 3 ou 6 dés qui roulent à l'écran en 1,5 seconde et s'arrêtent sur le bon résultat, avec un bruit de dés fabriqué par le programme. Le résultat est écrit à la fin, pour le lecteur d'écran. Validé par Simon et intégré à l'essai des combats le 21 novembre : chaque jet roule à l'écran avant que le récit et les boutons n'apparaissent ; les compteurs changent une fois les dés arrêtés. Réglage « Animation et bruit des dés ». Le moteur des dés est commun aux deux pages (`essais/des3d.js`).
- Bruitages et ambiance dans l'essai des combats (21 novembre, `essais/sons.js`) : cri de chaque monstre à son arrivée, cri de douleur et choc de lame quand il est touché, puis cri de rage (trois variantes par monstre, plus furieux quand il lui reste peu de vie), son de mort, coup sourd quand le héros est touché, parade, coup dans le vide, dés de chance, fanfare, glas, fuite, et ambiance de fond (grondement, gouttes d'eau). Sons rétro fabriqués par le programme, joués quand les dés s'arrêtent. Réglage « Bruitages et ambiance » et sous-menu « Écouter les bruitages ».
- Sons enregistrés fournis par Simon (21 novembre, libres de droits, `essais/sons/`) : cri du monstre touché (même enregistrement, plus aigu pour le squelette, plus grave pour le démon), cri de douleur du héros, cri de victoire du monstre quand le héros meurt (avant le glas). Le cri de rage suit le cri enregistré. Si un fichier manque, le son fabriqué prend le relais.
- L'histoire dans l'essai des combats (21 novembre) : « 1. L'histoire » dans le menu principal, le prologue de `docs/intrigue.md` en cinq parties, une par écran, avec une musique sombre fabriquée par le programme (`essais/musique.js` : orgue grave en ré mineur, bourdon, cloche lointaine) qui joue tant qu'on lit. Case « Musique de l'histoire » dans Réglages.
- Grande mise à jour technique de l'essai des combats (23 novembre, branche `moteur-en-modules`, à valider par Simon) :
  - **Moteur séparé de l'affichage, en modules** : les règles des sept systèmes sont dans `essais/combats/moteur/` et ne touchent ni à la page ni au son. Sur 168 combats rejoués avec le même hasard, l'ancienne et la nouvelle page affichaient exactement les mêmes textes, choix et compteurs.
  - **Textes hors du moteur** (contrat de données, §4 et §5) : le moteur émet des messages nommés ; toutes les phrases sont dans `essais/combats/contenu/textes.js`. Pour réécrire une phrase, on ne touche qu'à ce fichier.
  - **Bruitages signalés par le moteur** au lieu d'être devinés dans le récit. Corrigé au passage : en D, un 1 au dé fait entendre le coup dans le vide ; en B, les parades qui bloquent tout et l'arrêt sans coup font entendre leur bruitage.
  - **Dé de chance après une fuite ratée** (décision du 15 novembre) : sur le seuil de chance ou plus, on échappe quand même ; « Rester et combattre » laisse le monstre frapper sans riposte, comme avant.
  - **Un seul contexte audio** pour toute la page (`essais/audio.js`), au lieu de quatre, et **un volume par couche** dans Réglages : bruitages et dés, ambiance, musique, indices du système C.
  - **Focus pendant les dés** : le lecteur d'écran est placé sur « Les dés roulent… », puis sur le récit quand les dés s'arrêtent (avant, il tombait sur un récit caché).
  - **Commandes** (cahier des charges, §3 et §9) : « Répéter » (R) et « Où j'en suis » (P), aussi en boutons sous les choix ; flèches pour parcourir les choix ; O ouvre les réglages depuis n'importe quel écran, « Retour » ramène au combat en cours.
  - **Réglages d'affichage** (décision du 15 novembre, cahier, §4) : quatre jeux de couleurs (blanc sur noir, noir sur blanc, jaune sur noir, orange sur noir), illustrations teintées en conséquence ; quatre tailles de texte ; vibrations (Android seulement, la case est cachée sur iPhone).
  - **Application installable et jouable hors ligne** (décision du 15 novembre) : manifeste, icônes, service worker qui prend toujours la dernière version quand on est en ligne.
  - **Panneau de diagnostic** (cahier, §10), dans Réglages : version, navigateur, son, hors ligne, réglages et erreurs, à copier pour signaler un problème.
  - **Hasard avec graine** : `combats.html?graine=12` rejoue toujours le même combat.
  - **Tests sans navigateur** (`npm test`) et **simulation d'équilibrage** (`npm run simulation`).
  - Pas fait, car pas encore décidé ou hors de la page d'essai : voix, donjon, sauvegarde, butin, coup critique sur double 6 (« à valider » dans le contrat), illustrations en pixel art (branche `illustrations-essai`).

- Avis à chaud (24 novembre) : à la fin de chaque combat, « Ce combat t'a plu ? » (de 1 à 5, ou Passer), puis un mot facultatif. La note part dans l'onglet Avis de la feuille, sans changer le script Google : le commentaire commence par « Note 4/5 · Système D · squelette · victoire ». L'écran Résultats précise que chaque combat est envoyé automatiquement (plus rien à copier).

- Illustrations retravaillées (24 novembre) : squelette, loup-garou et démon redessinés avec un trait d'encre plus épais et une ambiance plus sombre (sang sur l'épée du squelette, loup-garou qui bondit, démon penché vers le héros). Mêmes noms de fichiers dans `essais/images/`. Originaux dans Canva : MAHb3W4QQjo (squelette), MAHb3XNHysc (loup-garou), MAHb3atWcZ0 (démon).

- Voix provisoire sur l'histoire (3 décembre, branche `voix-histoire`, à tester par Simon sur iPhone) : les cinq parties du prologue sont lues par la voix de synthèse Siwis (Piper, licence CC-BY 4.0), en attendant l'enregistrement par une personne. Fichiers dans `essais/voix/`, fabriqués par `outils/generer_voix.py`. La voix passe par le contexte audio unique (`essais/voix.js`, couche « voix » du mixeur), un petit fichier par partie, pour éviter le problème du premier prototype sur iPhone. La musique baisse pendant la voix. Sur iPhone récent, le son joue aussi en mode silencieux. Réglages : case « Voix de l'histoire » et volume « Voix ». Bouton « Réécouter ». Modèle de voix pris dans la version d'origine (le site Hugging Face est bloqué depuis les sessions Claude) : les sons nasals peuvent être mal rendus.
- Analyse des retours des testeurs (3 décembre, 49 combats et 12 notes du 20 au 25 novembre) : D en tête (le plus joué, rejoué spontanément, noté 3 ou 4 sur 5), E ensuite, F le moins apprécié. Problèmes récurrents : règles oubliées en plein combat, karma de D mal compris, ordre des sons de C différent entre règles et jeu. Le profil des testeurs n'était pas connu. Pistes retenues par Simon, une à la fois : profil du testeur, puis commande « Règles » en combat, puis explication du karma.

- Profil du testeur (3 décembre, branche `profil-testeur`, à valider par Simon) : au premier « Jouer un combat », deux écrans demandent « Comment vois-tu ? » (je ne vois pas, je vois mal, je vois bien, je préfère ne pas répondre) et « Joues-tu avec un lecteur d'écran ? » (oui, non, je ne sais pas). Réponses gardées sur l'appareil et modifiables dans Réglages. Sans changer le script Google, chaque combat et chaque avis envoyés commencent par « Profil : malvoyant, lecteur d'écran » (colonne « Détail du combat » et commentaire d'avis).

### Le jeu « Legia » (26 décembre, `jeu/`, à tester par Simon)

- Publié sur https://simonlavenne-bibli.github.io/jeu-de-role-accessible/jeu/
- **Combat « karma et son »** : mélange des systèmes D et C. Avant chaque assaut, la créature fait entendre un son ; la bonne réponse donne 1 point de karma, qui corrige un dé raté. Le héros a 3 points de vie et garde ses blessures d'un lieu à l'autre.
- **Aventure** : deux actes, 5 lieux (dont l'antre du démon), tirés parmi 8 lieux écrits. À chaque porte, on choisit à l'oreille. Chaque lieu propose des actions, certaines avec un dé, et peut livrer une information.
- **Rejouable** : 12 informations (preuves, traces des compagnons, faiblesses), 5 fins, un carnet gardé d'une partie à l'autre, et les lieux jamais vus proposés d'abord.
- **Créatures** : squelette, farfadet, loup-garou, macralle, Blanc Moussi, démon. Une fiche par créature dans `jeu/contenu/creatures/`.
- **Animation** : les six créatures sont animées en six phases (arrivée, coup porté, coup reçu, parade, coup dans le vide, fin), chacune avec ses gestes et sa fin : les os du squelette tombent en tas, le farfadet disparaît et laisse son bonnet, le loup-garou s'écroule, la macralle fond en encre, la robe du Blanc Moussi s'affaisse et son masque roule, le démon part en cendres. « Réduire les mouvements » montre des images fixes. Les réglages de chaque créature sont dans sa fiche (`animation`), le découpage des dessins dans `outils/decouper_creatures.py`. Vérifié dans Chromium au format iPhone pour les 36 combinaisons, pas encore sur un vrai iPhone. Quand un monstre est touché, une gerbe de sang à l'encre noire jaillit ; le squelette, qui n'a pas de sang, perd des éclats d'os. Effet changeable en une ligne (`EFFET_DU_COUP` dans `jeu/interface/animation.js`).
- **Voix** : 560 phrases en voix de synthèse provisoire, remplaçables une par une (`docs/voix.md`).
- **Introduction** (26 décembre) : les cinq parties du prologue se lisent et s'écoutent depuis le menu, juste après « Nouvelle partie ». À la fin, un bouton lance la partie.
- **Façons de jouer** : à l'oreille (toucher une fois pour entendre, deux fois pour choisir), avec l'écran et la voix, ou avec son lecteur d'écran. Aussi au clavier. Sauvegarde à chaque action, jeu hors ligne.
- **Mises à jour** (29 décembre) : le jeu demande toujours la dernière version au site. Avant, le navigateur pouvait garder l'ancienne 10 minutes après une mise en ligne.
- **Avis** : note de 1 à 5 à la fin, envoyée seulement si le joueur le choisit, dans l'onglet Avis de la feuille existante.
- **Difficulté** (27 décembre, à tester par Simon) : Simon gagnait toutes ses parties, car le héros se relevait sans limite. La mort termine maintenant la partie, et les combats sont plus durs (`docs/decisions.md`). Sur 3 000 parties jouées par un robot : 53 % gagnées en reconnaissant trois sons sur quatre, 65 % en les reconnaissant tous, 22 % au hasard. Mesure : `npm run simulation-jeu`. Un test signale si l'on sort de l'objectif.
- **Vérifié** : 1 000 parties jouées par un robot à chaque `npm test` ; une partie entière dans Chromium au format iPhone. Durée calculée d'après les voix, avec le temps de choisir estimé : environ 13 minutes, de 11 à 16 selon les parties.
- **Pas vérifié** : le jeu sur un vrai iPhone, avec VoiceOver, et à l'oreille par une personne.

### Réglages dès l'entrée du jeu (27 décembre, branche `reglages-a-l-entree`, à tester par Simon)

- **Parcours** (`jeu/interface/entree.js`), une question par écran, au premier lancement : « Comment veux-tu jouer ? » (à l'oreille, je vois mal l'écran, je vois bien l'écran, lecteur d'écran), puis seulement les questions utiles : essai du geste et volume de la voix à l'oreille ; taille, couleurs et voix pour qui voit mal ; voix pour qui voit bien.
- **On juge sur pièce** : chaque taille est écrite à sa taille, chaque jeu de couleurs est montré dans ses couleurs, et l'écran change dès le choix. Deux tailles de plus, 200 % et 250 %, aussi dans l'essai des combats, qui partage ce réglage.
- **Résumé** : valider, changer la taille ou les couleurs, découvrir les autres options une par une avec leur explication, ou recommencer.
- **Fois suivantes** : rien n'est redemandé. La couverture propose « Refaire mes réglages » (utile sur un appareil partagé) et, si la voix est coupée, « Commencer sans la voix ». Toucher ailleurs lance toujours la voix. Aussi dans Réglages : « Refaire mes réglages pas à pas ».
- **Vérifié** dans Chrome au format iPhone (390 et 320 points de large) : les quatre parcours, au toucher et au clavier, et 45 écrans de jeu à 250 % sans texte qui dépasse. **Pas vérifié** : sur un vrai iPhone, avec VoiceOver, et à l'oreille.
- **Couverture** (1er janvier, branche `accueil-boutons`, en ligne) : les quatre boutons ont la même taille de texte, le même alignement et le même cadre. Le texte passe à la taille du récit, pour que tout tienne sur un iPhone sans défiler. Toucher en dehors des boutons lance toujours la voix. La phrase sur le mode silencieux de l'iPhone est enlevée (branche `accueil-sans-mode-silencieux`).
- **Suite prévue**, une étape à la fois : bouton « Réglages » pendant la partie et explications dans les réglages ; puis vitesse de la voix.

### Écran-titre (en ligne depuis le 1er janvier ; bouton sur la branche `bouton-demarrer`, à tester par Simon)

- **Demande de Simon** : la cathédrale, le nom « Legia », un bouton « Touchez l'écran pour démarrer », 5 secondes de musique, puis la page d'accueil, sur un écran séparé. Le jeu s'appelle « Legia » partout, au lieu de « Les catacombes de Legia ».
- **Déroulement** : iPhone refuse le son avant un premier appui. Le bouton, ou un appui n'importe où, lance donc la musique (`essais/musique.js`), et la page d'accueil s'ouvre 5 secondes après ; un second appui n'attend pas. Sans appui, l'écran attend : l'ouverture automatique après 10 secondes a été retirée, car le bouton dit quoi faire.
- **Où** : `#ecran-titre` dans `jeu/index.html`, « ÉCRAN-TITRE » dans `jeu/interface/principal.js`, image `jeu/images/titre/cathedrale.webp`. Original dans Canva : MAHfZox_GWA.
- **Vérifié** dans Chrome : tout tient sans défiler à 390 × 675, 375 × 553, téléphone couché, ordinateur et texte à 250 %. Bouton, appui ailleurs, double appui, clavier, sans appui, sans musique, sans illustrations. **Pas vérifié** : sur un vrai iPhone, avec VoiceOver, et à l'oreille.

### Police Luciole et titre gothique (1er janvier, branche `police-luciole`, à tester par Simon)

- **Demande de Simon** : tout le jeu en Luciole, sauf le nom « Legia » de l'écran-titre, dans une police comme Cloister Black.
- **Luciole** remplace Verdana dans le jeu, la page d'accueil du site et les deux pages d'essai. Les fichiers sont dans le dépôt (`polices/`) : mêmes lettres sur tous les appareils, et hors ligne.
- **« Legia »** est en Manufacturing Consent, gothique du même style que Cloister Black, à la licence libre claire (`docs/polices.md`). Il s'écrit en minuscules après le L, car des capitales gothiques côte à côte sont difficiles à lire. Le « Legia » de la page d'accueil du jeu reste en Luciole.
- **Vérifié** dans Chrome : écran-titre sans défilement à 390 × 675, 375 × 553, téléphone couché, ordinateur et texte à 250 % ; une partie de 89 écrans différents à 390 × 675, où seuls défilent le résumé des réglages, les règles et l'introduction, comme avant. **Pas vérifié** : sur un vrai iPhone.

### Sons des créatures en combat (en ligne depuis le 29 décembre, à tester par Simon sur iPhone)

- **Sons fournis par Simon** (pris sur Pixabay) pour trois signaux (cherche une faille, saut, se protège) et la mort de la créature, joués par les six créatures, chacune à sa hauteur. Mode d'emploi : `docs/sons.md`.
- **Chaque son est joué une seule fois** (décision du 29 décembre). « Cherche une faille » est un seul raclement, accéléré trois fois et un peu plus aigu (version choisie par Simon). La protection est enrichie d'harmoniques, car elle est trop grave pour un téléphone. Phrases : « Un élan vif et bref : elle va bondir. », « Un son sourd : elle se protège. », « Un raclement : elle cherche une faille. »
- **Cri d'attaque** : un enregistrement libre de droits pour le loup-garou, les cris fabriqués pour les autres.
- **Vérifié** dans Chromium : chargement, durées, nombre de lectures, volume, son de secours si un fichier manque. **Pas vérifié** : à l'oreille, sur un vrai iPhone, et l'effet sur la difficulté.

### Écran de combat sans défiler (en ligne depuis le 29 décembre)

- **Demande de Simon** : les boutons empêchaient de voir l'animation, ou l'inverse. En combat, tout tient maintenant dans la fenêtre : points de vie et dé sur l'animation, boutons côte à côte. Sur un écran plus large que haut, l'animation est à gauche, le texte et les boutons à droite.
- **Le dé** roule sur l'animation et s'arrête contre le bord droit, en bas (option `bord` de `Des3D.lancer`).
- **Texte très agrandi** : la page défile, mais l'animation reste fixée en haut. Les points de vie sont alors écrits plus petit que le reste, pour ne pas cacher la créature ; le bouton « Où j'en suis » les donne en grand.
- **Où** : classe `scene` dans `jeu/index.html`, posée par `miseEnScene` dans `jeu/interface/principal.js`. Sans illustrations, l'ancienne présentation reste.
- **Vérifié** dans Chrome (390 × 664, 375 × 553, 750 × 342, 1366 × 650) : six créatures, quatre jeux de couleurs, parcours au clavier. **Pas vérifié** : sur un vrai iPhone, avec VoiceOver.
- **Simon l'a essayé** sur iPhone le 29 décembre : la disposition et le dé contre le bord lui conviennent.
- **« Ses trois sons »** (en ligne, à tester par Simon) : voix coupée, chaque phrase est le bouton qui joue son son, au lieu d'être écrite deux fois. Tout tient sans défiler à la taille normale sur un écran de 390 × 675.
- **Épreuves sans combat** (en ligne, à tester par Simon) : même présentation dans les lieux. Le dé roule sur le décor des catacombes, sans créature (`DECOR` dans `jeu/interface/principal.js`), en attendant un dessin par lieu. À partir de 150 %, le décor défile avec le texte. Vérifié dans Chrome pour les 22 actions des lieux : à la taille normale, tout tient sans défiler sur 390 × 675, sauf un écran de 16 points.
- **Lancer le dé au doigt** (en ligne, essayé par Simon le 29 décembre) : en jouant avec l'écran, le dé du héros attend sur l'image. On le fait glisser : il part et roule dans cette direction ; un appui dessus ou le bouton « Lancer le dé » le lance vers la droite. Le dé de la créature part tout seul. À l'oreille, avec un lecteur d'écran, ou sans illustrations, tout part tout seul comme avant. Code : `attendre` dans `essais/des3d.js`, `deLanceParLeJoueur` dans `jeu/interface/ecran.js`. Une voix de plus : `choix.lancer`.
- **Lancer depuis le bas** (en ligne, essayé par Simon le 29 décembre) : le lancer était trop court. Sur un téléphone tenu droit, le dé attend maintenant en bas de l'écran, au milieu, et traverse l'écran jusqu'à l'image (classe `grand` du tapis). Quelle que soit la direction, il finit en bas de l'image, aux pieds de la créature : s'il touche un bord plus haut, il rebondit et redescend en roulant (`tracer` dans `essais/des3d.js`). Sur ordinateur ou téléphone couché, il attend toujours sur l'image.
- **Bouton sous le dé, prise plus sûre** (en ligne depuis le 29 décembre) : à l'essai, le bouton barrait le chemin du dé, et le doigt faisait parfois défiler la page. Sur téléphone tenu droit, le bouton est maintenant tout en bas, le dé juste au-dessus. Un glissement commencé à côté du dé ou sur le bouton lance aussi le dé. Tant que le dé attend, la page ne défile pas (`retenir` dans `essais/des3d.js`) ; elle défile de nouveau dès qu'il est lancé.
- **Ralentissement régulier** (en ligne, essayé par Simon le 30 décembre) : lancé en diagonale, le dé perdait plus de la moitié de sa vitesse d'un coup en arrivant au cadre, puis se traînait. Deux causes : un freinage trop fort au début, et la perspective, qui déplaçait le dé à chaque rebond. Sa vitesse baisse maintenant régulièrement (`freine` et `surLeTrajet` dans `essais/des3d.js`). Le dé part aussi à la même vitesse dans toutes les directions (`VITESSE`) : c'est la durée qui suit la longueur du chemin. Il part dès que le doigt a pris son élan, sans attendre qu'il se lève. Lancé de biais, il rebondit sur le côté, monte, puis redescend aux pieds de la créature, du côté visé. Il peut rouler par-dessus les compteurs, qui repassent devant lui à l'arrêt, et finit toujours en bas, à gauche ou à droite de la créature (`aCote`) : visage dégagé vérifié pour les six créatures. Reste : sur un petit téléphone avec un texte à 200 %, le compteur du héros cache un coin du dé arrêté à droite.
- **Lancer avec le dé ou automatique** (en ligne depuis le 30 décembre) : un doigt posé par erreur sur la case « Lancer le dé » lançait le dé. La case a disparu : le bouton est transparent et posé sur le dé (`attendre` dans `essais/des3d.js`), donc un appui dessus ou la touche Entrée le lance encore. À côté, seul un glissement compte. Réglage « Lancer du dé » dans Réglages et dans « Découvrir les autres options » (`peutLancer` et `lancerAuto` dans `jeu/interface/reglages.js`), proposé seulement quand il sert : jeu à l'écran, avec les dés animés et les illustrations. Quatre voix de plus.
- **Tout à l'écran** (branche `tout-a-l-ecran`, à tester par Simon) : des boutons étaient coupés en bas, surtout devant les portes. Sans image, la classe `sans-image` reprend les tailles du combat et met les compteurs sur une ligne. Voix coupée, la phrase d'une porte est le bouton de son bruit (`bruitDecrit` dans `jeu/interface/ecran.js`). L'image se réduit juste assez, jusqu'à 24 % de la hauteur, 22 % dans un lieu (`ajusterImage`). Après une fuite, le dé reste posé sur le décor au lieu d'un cadre vide. Mesuré dans Chrome à 390 × 675 : les 27 types d'écran tiennent à la taille « Normale » (18 dépassaient). Dès « Grande », ou sur un téléphone plus petit, certains écrans défilent encore.
- **Corrigé au passage** : si le téléphone se verrouillait pendant que le dé roulait, l'écran restait bloqué.
- **Vérifié** dans Chrome, au toucher simulé et à la souris : quatre directions et diagonales, appui, bouton, clavier. **Pas vérifié** : le geste sur un vrai iPhone.

### Équipement (en ligne depuis le 31 décembre, à tester par Simon)

- **Première étape de la nouvelle structure** (`docs/decisions.md`). Le héros part à mains nues, avec un bouclier. Entre les deux premiers lieux, un premier combat contre une créature affaiblie (1 point de vie en moins) donne l'épée. Fuir ce combat laisse sans épée jusqu'à la victoire suivante.
- **Mains nues** : 1 de plus au dé pour toucher, un 6 ne compte pas double. Phrases, bruit et image propres (ni lame, ni sang).
- **Bouclier** : trois coups arrêtés, avec trois bruits d'usure (`bouclier-2`, `bouclier-1`, `bouclier-0` dans `jeu/interface/bruits.js`), puis il se brise. Sans lui, 6 au dé pour éviter un coup. Son état est dans les compteurs et dans « Où j'en suis ».
- **Coup sur le bouclier** (en ligne) : enregistrement fourni par Simon, `jeu/sons/commun/parade.mp3`, à la place du bruit fabriqué.
- **« Il » ou « elle »** (en ligne) : `genre` dans la fiche de la créature, et une version « .m » des phrases communes (`accorder` dans `jeu/contenu/textes.js`), avec leur voix.
- **Après chaque gardien** : bouclier neuf ou amulette (arrête d'elle-même un coup mortel, une fois). Qui a déjà l'amulette reçoit le bouclier.
- **Difficulté** : 47 % de parties gagnées par le robot en reconnaissant trois sons sur quatre (53 % avant). Remontée à 57 % par l'aide des compagnons (voir ci-dessous).
- **Sauvegardes** : une partie commencée avant cette version ne peut pas être reprise. Le carnet est gardé.
- **Vérifié** : `npm test` ; dans Chrome à 390 × 675, 17 écrans nouveaux ou modifiés, avec et sans la voix : tout tient sans défiler à la taille normale. **Pas vérifié** : sur un vrai iPhone, avec VoiceOver, et les bruits du bouclier à l'oreille.

### Compagnons (en ligne depuis le 31 décembre ; « La libération me convient », Simon)

- **Deuxième étape de la nouvelle structure.** Après un gardien vaincu, l'écran « Ta piste » demande quoi chercher : une preuve ou une trace. Les faiblesses du démon ne se trouvent plus que dans les lieux. Chaque trace annonce qui elle permet de retrouver.
- **Libération** : après le deuxième gardien, avant l'antichambre, on entend le signal de la compagnie (trois coups, une pause, deux coups). Avec 2 traces on libère Isaure, avec 3 Gilles aussi, avec 4 Bertrand aussi. Avec une seule, on entend frapper sans savoir où creuser. Sans trace, rien.
- **Contre le démon** : chaque compagnon libéré lui enlève 1 point de vie à son arrivée. Le démon propose alors un marché à toute la compagnie.
- **Fins** : le choix forcé entre Isaure et les preuves est retiré. Nouvelle fin « Legia délivrée » (2 preuves et au moins un compagnon). Il y a cinq fins dans le carnet, et la fin dit qui remonte.
- **Difficulté** : 57 % de parties gagnées par le robot en reconnaissant trois sons sur quatre, 69 % avec tous, 18 % au hasard. Le test exige de nouveau au moins 50 %.
- **Sauvegardes** : une partie en cours se reprend, sauf si elle est arrêtée sur un écran dont le texte a disparu.
- **Vérifié** : `npm test` ; dans Chrome à 390 × 675, 30 écrans avec et sans la voix, sans défiler à la taille normale ; les nouveaux bruits (signal, pierres) sont bien joués. **Pas vérifié** : sur un vrai iPhone, avec VoiceOver, et les bruits à l'oreille.

### Arrestation et fins (en ligne depuis le 31 décembre, à tester par Simon)

- **Troisième et dernière étape de la nouvelle structure.** Chaque preuve annonce combien il en manque. Avec 3 preuves (`PREUVES_UTILES`), après le deuxième gardien et avant la libération, une grille donne sur la cathédrale pendant la messe : on y glisse les preuves, et les gardes du mayeur arrêtent le frère hospitalier.
- **Contre le démon** : l'arrestation lui enlève 2 points de vie, en plus de 1 par compagnon libéré. Il en a donc entre 2 et 6. Son marché change aussi : il ne demande plus de se taire, mais de lui trouver un nouveau serviteur.
- **Fins** : « Legia délivrée » (frère arrêté et au moins un compagnon) est annoncée comme une victoire complète. Le marché est annoncé comme une défaite, dans le titre, dans le texte et par trois coups de glas. Les autres fins disent ce qui manquait.
- **Difficulté** : 59 % de parties gagnées par le robot en reconnaissant trois sons sur quatre, 71 % avec tous, 20 % au hasard. S'il cherche les preuves et les traces dans les lieux, 43 % de ses parties finissent par la victoire complète ; s'il y agit au hasard, 8 %.
- **Vérifié** : `npm test` ; dans Chrome à 390 × 675, 20 écrans avec et sans la voix, sans défiler à la taille normale ; les trois nouveaux bruits (messe, arrestation, glas) sont bien joués. **Pas vérifié** : sur un vrai iPhone, avec VoiceOver, et les bruits à l'oreille.
- L'écran « Sous la grille » a son dessin : voir la section des dessins des lieux.

### Son qui se coupe sur iPhone (31 décembre, en ligne ; « Le son semble ok », Simon)

- **Signalé par Simon** : plus aucun son après le deuxième combat. Une partie entière jouée dans Chrome, son mesuré à chaque écran, n'a aucun silence : la panne est propre à l'iPhone.
- **Cause probable, pas confirmée** : iPhone met le son en pause (état « interrupted ») au verrouillage, à un appel ou à une alarme. Le jeu ne le réveillait que depuis l'état « suspended » : il restait muet jusqu'à la fin.
- **Corrigé** dans `essais/audio.js`, commun à l'essai des combats : chaque appui réveille le son ; s'il reste bloqué une seconde, l'appui suivant refait le contexte audio. Les deux pannes, simulées dans Chrome, se réparent seules.

### Un dessin par lieu (en ligne depuis le 31 décembre, à tester par Simon)

- **Demande de Simon** : le dessin doit montrer ce que dit le texte. Tous les lieux montraient le décor des catacombes.
- **La chapelle murée**, premier lieu dessiné : arche murée, fissure, autel gravé, cierge éteint. Le cierge s'allume à l'image quand on choisit de l'allumer.
- **Où** : champ `image` dans la fiche du lieu, et dans la `reussite` d'une action pour changer de dessin (`decorDuLieu` dans `jeu/interface/principal.js`). Un lieu sans dessin garde le décor des catacombes. Fichiers dans `jeu/images/lieux/`, 1200 × 900 : garder le coin en haut à droite sans détail important (les compteurs), et le coin en bas à droite (le dé).
- **Originaux** dans Canva : MAHfTIUzTDI (cierge éteint), MAHfTDMFG_g (cierge allumé). L'export a remplacé l'inscription par des lettres d'imprimerie : `outils/graver_autel.py` grave à la place des signes inventés.
- **Vérifié** dans Chrome à 390 × 675 : entrée, cierge allumé, épreuve avec le dé, trois jeux de couleurs, sans défiler. **Pas vérifié** : sur un vrai iPhone.
- **Les sept autres lieux** ont aussi leur dessin. Originaux dans Canva : MAHfTgSiiCA (ossuaire), MAHfTq0ip6g (puits), MAHfTn_bsoc (dortoir), MAHfTiKKm54 (infirmerie), MAHfTmOtYts (cloches), MAHfTnIVjNw (cellules), MAHfTiYBdNY (offrandes). Vérifiés dans Chrome à 390 × 675, à l'entrée et avec le dé.
- **Les deux portes** (en ligne depuis le 31 décembre, à tester par Simon) : l'écran « Deux portes » a son dessin, deux portes identiques, pour ne donner aucun indice par l'image. Les compteurs y sont sur une ligne, en haut, pour ne pas cacher la porte de droite (classe `portes`). Original dans Canva : MAHfT27CFw0. Vérifié dans Chrome avec les deux phrases les plus longues : tout tient à 390 × 675, avec et sans la voix, et à 375 × 553 sans la voix. À 200 %, ou téléphone couché, la page défile.
- **Le passage est gardé** (en ligne depuis le 31 décembre, à tester par Simon) : deux couloirs noirs, et la même paire d'yeux dans chacun, pour ne donner aucun indice. Original dans Canva : MAHfTwFy-uA. C'est l'écran qui a le plus de texte : l'image peut y descendre à 16 % de la hauteur (`ajusterImage`). Vérifié dans Chrome avec les deux phrases les plus longues : tout tient à 390 × 664, avec la voix, et à 390 × 675, avec et sans elle. Sur un petit téléphone (375 × 553), la page défile.
- **Sous la grille** (en ligne depuis le 31 décembre, à tester par Simon) : la grille vue d'en dessous, la messe et la main du héros qui tend les preuves ; une fois les preuves glissées, le même dessin montre deux gardes qui tiennent le frère hospitalier. Originaux dans Canva : MAHfUEU4UXg et MAHfUEsydLk. Vérifié dans Chrome : tout tient à 390 × 675, 390 × 664 avec la voix, et 375 × 553.
- **Legia délivrée** (en ligne aussi) : l'allée de la cathédrale vue par les yeux du héros, la foule écartée, les cloches, les portes ouvertes. Les compagnons ne sont pas montrés, car leur nombre varie (1 à 3). Liste `FINS_ILLUSTREES` dans `jeu/interface/principal.js`, fichier dans `jeu/images/fins/`. Original dans Canva : MAHfUApjOJM. Vérifié dans Chrome avec un compagnon : tout tient à 390 × 675 et 390 × 664 avec la voix ; à 375 × 553, la page défile un peu. **Pas vérifié** : sur un vrai iPhone.
- **Les cinq autres fins** (branche `dessins-des-fins`, à tester par Simon après la fusion) : « Sans preuve » (le mayeur détourne la tête, le frère accueille des pauvres par la fenêtre), « La vérité » (la foule en deuil, un vieil homme lit les noms), « Les compagnons » (une main sur l'épaule du héros, l'aube sur Legia), « Défaite : le marché » (les trois compagnons au sourire figé), « Tu tombes » (la torche au sol et le carnet). Originaux dans Canva : MAHfUKi3TB0, MAHfUDGMNzg, MAHfUGyf_u0, MAHfUF1JVVk, MAHfUN8NwSE. Vérifiés dans Chrome avec le texte le plus long rencontré pour chacune : tout tient à 390 × 675 et à 390 × 664 avec la voix ; à 375 × 553, « Les compagnons » et « Le marché » défilent un peu. **Pas vérifié** : sur un vrai iPhone.
- **Plus de cadre blanc pendant le chargement** : le temps de charger un dessin, le cadre prend la couleur du fond (classe `charge`).

### Faiblesses du démon (1er janvier, branche `faiblesses-du-demon`, à tester par Simon)

- **Demande de Simon** : se servir des faiblesses découvertes. Avant, chacune donnait seulement 1 point de karma avant le démon. Chaque découverte dit maintenant à quoi elle servira.
- **Pendant le combat** : sur l'écran « Écoute », « Exploiter une faiblesse » ouvre la liste de celles qu'on connaît. Chacune sert une fois, sans prendre le tour ; on revient ensuite au même son. La torche fait rater l'attaque de cet assaut. Le nom fait toucher le coup de cet assaut à coup sûr. Les cloches enlèvent 1 au dé nécessaire pour toucher, jusqu'à la fin.
- **Le refus** sert au moment du marché : qui connaît cette faiblesse lit un rappel et le bouton « Refuser à voix haute, et te battre », et le démon perd 1 point de vie. Sans elle, on peut toujours refuser, sans ce bonus.
- **Difficulté** : pour compenser, le démon ne rate plus jamais son attaque, sauf aveuglé (`attaque: 1` dans sa fiche ; avant, il ratait sur un 1). Robot : 59 % de parties gagnées avec trois sons reconnus sur quatre, comme avant ; 70 % avec tous, 19 % au hasard. Face au démon, 62 % de victoires sans faiblesse, 69 % avec une, 77 % avec deux.
- **Où** : `COUPS` et `exploiter` dans `jeu/moteur/combat.js`, `antichambre` et `refuser` dans `jeu/moteur/partie.js`, quatre bruits fabriqués dans `jeu/interface/bruits.js`. Les coups n'ont pas de dessin propre : la torche s'entend et se lit, mais ne se voit pas.
- **Vérifié** : `npm test` ; dans Chrome à 390 × 675 et 390 × 664, avec et sans la voix, tous les écrans tiennent sans défiler à la taille normale et chaque bruit est bien joué. **Pas vérifié** : sur un vrai iPhone, avec VoiceOver, et les bruits à l'oreille.

### Cadre vide à la fin d'un combat (corrigé en ligne le 31 décembre, à tester par Simon)

- **Vu sur une capture de Simon** : après une défaite décidée par un dé de chance, l'image disparaissait et il restait un cadre vide, celui du dé.
- **Cause** : l'écran cherchait la créature dans le premier événement, or c'était le dé de chance, qui n'en nomme aucune. `creatureEnScene` (`jeu/moteur/partie.js`) cherche maintenant dans tous, et sert aussi à choisir « il » ou « elle », qui pouvait se tromper dans le même cas.

### Rire de la macralle (31 décembre, demande de fusion ouverte)

- **Demande de Simon** : la macralle rit quand elle gagne son combat. Enregistrement fourni par lui, `jeu/sons/macralle/victoire.mp3`, à la place du cri de victoire commun. Les autres créatures gardent ce cri.
- La voix attend la fin du rire (environ 3 secondes) avant de lire l'écran.
- Le fichier vient de Pixabay. **Pas vérifié** : à l'oreille, sur un vrai iPhone, avec VoiceOver.

### La fouille au dé (en ligne depuis le 1er janvier, à tester par Simon)

- **Demande de Simon** : plus de mystère et de hasard. L'écran « Ta piste », où l'on choisissait entre une preuve et une trace, est supprimé.
- **Après chaque gardien**, le héros fouille la pièce : 3 ou plus au dé (`SEUIL_FOUILLE` dans `jeu/moteur/partie.js`). Réussie, la fouille donne au hasard une preuve ou une trace, de préférence inconnue du carnet. Ratée, rien. Karma et dé de chance peuvent rattraper le dé, comme dans les autres épreuves. Les faiblesses du démon restent dans les lieux.
- **Difficulté** : 54 % de parties gagnées par le robot en reconnaissant trois sons sur quatre (59 % avant). La victoire complète devient plus rare : 24 % des parties d'un robot qui cherche les indices dans les lieux (43 % avant).
- **Vérifié** : `npm test` ; dans Chrome à 390 × 664, 15 écrans avec et sans la voix, sans défiler à la taille normale. **Pas vérifié** : sur un vrai iPhone, avec VoiceOver. Une partie enregistrée juste sur l'écran « Ta piste » ne se reprend pas.

### Fouiller chaque pièce, et les dés de feu d'Isaure (en ligne depuis le 1er janvier, à tester par Simon)

- **Demande de Simon** : une fouille dans chaque pièce visitée, et un objet à trouver, les dés de feu d'Isaure, qui rendent les fouilles plus faciles.
- **Fouille** : après l'action choisie dans chacun des quatre lieux, et toujours après chaque gardien. 4 ou plus au dé (`SEUIL_FOUILLE`), 3 ou plus avec les dés de feu (`SEUIL_FOUILLE_DES`). Ni karma ni dé de chance : le hasard seul décide, sinon la réussite dépassait de loin 3 et 4 chances sur 6.
- **Dés de feu** : une fouille réussie sur trois les donne (`CHANCE_DES_DE_FEU`), à la place d'un indice ; le héros fouille alors la même pièce une seconde fois, avec eux. Bruit, vibration et ligne dans « Où j'en suis ».
- **Démon** : 7 points de vie au lieu de 6, pour compenser les indices plus nombreux. Avec 6, le robot gagnait 68 % de ses parties.
- **Difficulté** : 57 % de parties gagnées par le robot en reconnaissant trois sons sur quatre, 68 % avec tous, 19 % au hasard. Victoire complète : 44 % des parties d'un robot qui cherche les indices, 23 % s'il agit au hasard dans les lieux. Il trouve les dés de feu dans 7 parties terminées sur 10.
- **Textes ajustés** : le témoignage du jeune frère peut se trouver ailleurs que dans sa cellule.
- **Vérifié** : `npm test` ; dans Chrome à 390 × 664, 69 écrans avec et sans la voix, sans défiler à la taille normale ; le bruit des dés de feu est bien joué. **Pas vérifié** : sur un vrai iPhone, avec VoiceOver, et le bruit à l'oreille.

### Une fouille après chaque combat (branche `fouille-apres-combat`, à tester par Simon après la fusion)

- **Demande de Simon** : une fouille après chaque combat, et pas dans les autres pièces, sauf si les chances de trouver les preuves sont trop basses.
- **Mesuré** sans les fouilles des lieux : un joueur qui cherche les indices arrive au démon avec trois preuves dans 37 % des cas (71 % avant), et obtient la victoire complète dans 15 % de ses parties (45 % avant). Trop bas : les fouilles des lieux restent.
- **Ajouté** : la fouille après le premier combat, à mains nues, la seule qui manquait.
- **Résultat** : 79 % d'arrestations et 52 % de victoires complètes pour ce joueur ; environ 6 parties gagnées sur 10.

### Le couloir sans retour (branche `couloir-sans-retour`, à tester par Simon)

- **Demande de Simon** : justifier qu'on ne puisse pas revenir en arrière. Après le réveil, un nouvel écran « Le couloir » : on observe l'obscurité, en lançant un dé.
- **Avec 2 ou plus** : le héros jette une vieille torche, qui s'éteint ; il comprend que l'obscurité coupe tout retour. **Avec 1** : elle l'avale, la partie est finie. Le bouton annonce le danger avant le lancer.
- **Ni karma ni dé de chance** sur ce dé : le karma du départ suffirait toujours à le corriger, et personne ne mourrait.
- **Dessin** : un couloir, une porte de chaque côté. Il remplace celui des deux portes côte à côte sur tous les écrans « Deux portes ». Original dans Canva : MAHfbAfgHAk.
- **Deux bruits** fabriqués par le programme : la torche qui s'éteint (`torche-eteinte`) et l'obscurité qui avale (`obscurite`).
- **Difficulté** (robot, 3 000 parties) : 53 % de parties gagnées en reconnaissant trois sons sur quatre (60 % avant), 63 % avec tous (73 % avant), 20 % au hasard (22 % avant).
- **Vérifié** : `npm test` ; dans Chrome, réussite et échec : tout tient à 390 × 664 avec la voix et, pour la réussite, à 390 × 675 sans elle. À 375 × 553, le texte de la réussite défile un peu. **Pas vérifié** : sur un vrai iPhone, avec VoiceOver, et les bruits à l'oreille.

### Affichage sur tablette (en ligne depuis le 2 janvier, à tester par Simon)

- **Demande de Simon** : sur iPad, les images sont coupées. Le jeu sera joué surtout sur téléphone ou tablette.
- **Cause** : la hauteur de l'image était réglée pour un téléphone (42 % de l'écran au plus). Sur un écran plus large, le bas et le haut du dessin étaient cachés ; iPad couché, c'étaient les côtés.
- **Correction** : à partir de 600 points de large (ou de haut, écran couché), le cadre prend la forme du dessin, 4/3 ou 16/9 (classe `large`, `DESSINS_LARGES` dans `jeu/interface/principal.js`). Les téléphones ne changent pas ; les ordinateurs en profitent aussi. Un nouveau dessin en 16/9 est à ajouter à `DESSINS_LARGES`.
- **Vérifié** dans Chrome, 37 écrans de la partie : image entière et rien à faire défiler, à la taille normale, sur iPad droit (810 × 948, 744 × 1000, 1024 × 1230), iPad couché (1080 × 678) et ordinateur (1366 × 650) ; lancer du dé au doigt dans les deux sens ; aucun changement mesuré sur iPhone (390 × 664). iPad droit à 150 %, 6 écrans sur 37 gardent une image un peu coupée, pour laisser la place au texte ; à 250 %, l'image reste coupée mais moins qu'avant. **Pas vérifié** : sur un vrai iPad.

### Trouver le jeu sur Google (2 janvier, branche `referencement-google`, à tester par Simon)

- **Titres et descriptions** de la page d'accueil du site et du jeu, avec les mots « jeu de rôle », « aveugles » et « malvoyantes ». L'écran-titre du jeu ne change pas.
- **Page d'accueil du site** (`index.html`) : l'histoire, les façons de jouer, les appareils, La Lumière.
- **Aperçu quand on partage le lien** : `partage.jpg`, avec le titre et la description.
- **`sitemap.xml`** : liste des pages pour les moteurs de recherche, à déclarer dans Google Search Console. Pas de `robots.txt` : il n'est lu qu'à la racine du domaine, hors de ce dépôt.
- **Pages d'essai** (`essais/`) : absentes des résultats de recherche (`noindex`), toujours accessibles par leur lien.
- **Reste à faire, avec le compte Google de Simon, après la mise en ligne** : déclarer le site dans Google Search Console (adresse complète du site, code à ajouter dans `index.html`), envoyer `sitemap.xml`, demander la visite des pages. Et un lien vers le jeu sur le site de La Lumière.

## En cours

- Test par Simon de la page d'accueil du site, puis déclaration dans Google Search Console.

- Test par Simon de l'affichage sur iPad.

- Test par Simon du couloir sans retour.

- Test par Simon de la fouille dans chaque pièce et des dés de feu.


- Test par Simon des faiblesses du démon.

- Test par Simon des dessins des huit lieux.

- Test par Simon de l'arrestation et des fins.

- Test par Simon de l'écran « Ses trois sons », voix coupée, du dé dans les épreuves, puis du lancer au doigt.

- Essai par Simon des sons des créatures sur iPhone.

- Test par Simon du parcours de réglages sur iPhone, avec et sans VoiceOver.

- Test par Simon des animations des six créatures sur iPhone.
- Test du jeu par Simon sur iPhone : compréhension des sons, durée, difficulté, confort des voix.

## Prochaines étapes

1. Corriger le jeu d'après ce test, un changement à la fois.
2. Relire et ajuster les textes provisoires (lieux, informations, fins) avant tout enregistrement.
3. Faire enregistrer les voix (`docs/voix.md`).
4. Faire jouer les testeurs et lire leurs avis.

## Questions ouvertes

- **Voix IA de Canva :** l'audio généré n'appartient pas à l'utilisateur et ne peut pas être diffusé seul (aide Canva, 3 décembre). Des fichiers joués par une page publique sont au mieux une zone grise : à éviter pour la page d'essai.
- **Licence de la voix B :** l'usage des enregistrements produits avec elle n'est pas clair. À vérifier avant toute diffusion, ou passer à la voix A ou à une voix humaine.
- **Lecteur d'écran :** que fait le jeu si VoiceOver ou TalkBack est déjà actif ?
- **Dés de chance :** réussite à 4 ou plus, ou à 5 ou plus ? Les deux sont testés.
- **Ton des monstres :** sombre seulement, ou une touche d'humour ?
- **Intrigue :** nom du démon, nom et rôle du frère hospitalier, sort des compagnons, fin de l'aventure (voir `docs/intrigue.md`).
- **Fins et compagnons (provisoire) :** dans le jeu, la première compagne retrouvée est Isaure, puis Gilles, puis Bertrand, et il y a cinq fins (Legia délivrée, la vérité, les compagnons, sans preuve, le marché du démon). À confirmer par Simon.
- **Cris provisoires :** ceux du farfadet, de la macralle et du Blanc Moussi sont fabriqués par le programme.
