# Remplacer les voix du jeu par des enregistrements

Oui, c'est simple : **une phrase = un fichier**. Le jeu lit `jeu/voix/<nom>.mp3`. Remplacer ce fichier par un enregistrement du même nom suffit, sans toucher au programme.

- On peut les remplacer une par une : le jeu mélange sans problème voix enregistrées et voix de synthèse.
- Les phrases sont les mêmes pour tout le monde : pas de nom, pas de genre, aucun nombre collé dans une phrase au moment de jouer.

## Enregistrer

1. Ouvrir `docs/textes-a-enregistrer.csv` dans un tableur : le nom du fichier à gauche, la phrase à lire à droite.
2. Enregistrer chaque phrase dans son propre fichier, en mp3 mono, avec très peu de silence au début et à la fin (environ un quart de seconde).
3. Garder la même distance au micro et le même volume d'une séance à l'autre.
4. Donner à chaque fichier le nom de la colonne de gauche. Un fichier d'un autre format (m4a de l'iPhone, wav) doit être converti en mp3 ; Claude peut le faire, et peut aussi découper un long enregistrement.
5. Déposer les fichiers dans `jeu/voix/`, par une demande de fusion.

L'histoire complète (cinq parties) est à part : `essais/voix/histoire-1.mp3` à `histoire-5.mp3`, texte dans `docs/intrigue.md`.

Pour commencer par ce qui s'entend le plus : les menus, les phrases de combat et les créatures. Les lieux et les fins peuvent suivre.

## Changer une phrase

Les phrases sont dans `jeu/contenu/`. Après une modification, `npm test` signale que la voix n'est plus à jour. Il faut alors :

1. `node outils/textes-du-jeu.js manquantes > manquantes.json` : la liste des phrases à refaire ;
2. refaire ces voix, par un enregistrement ou avec `outils/generer_voix.py` ;
3. `node outils/textes-du-jeu.js noter` : note que les voix correspondent aux textes.

`node outils/textes-du-jeu.js liste` refait la liste à enregistrer.

## Voix provisoire

Voix de synthèse française Siwis (Piper), licence CC-BY 4.0 : l'auteur est à citer tant qu'elle est utilisée.
