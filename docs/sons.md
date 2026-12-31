# Les sons des créatures en combat

Avant chaque assaut, la créature fait entendre un son : le joueur doit y répondre. Les sons communs servent à toutes ; chacune les joue à sa hauteur.

| Fichier dans `jeu/sons/` | Moment | Ce que le jeu en dit | Bonne réponse |
|---|---|---|---|
| `commun/tourner` | elle cherche une faille | des pas de course | parer |
| `commun/bondir` | elle va bondir | un élan vif et bref | esquiver |
| `commun/proteger` | elle se protège | un son sourd | attaquer |
| `<créature>/attaque` | son attaque part, plus tard dans l'assaut | rien à reconnaître | |
| `commun/parade` | le bouclier du héros arrête son coup, à la même hauteur pour toutes ; les craquements du bouclier, fabriqués par le programme, suivent | rien à reconnaître | |
| `<créature>/victoire` | elle a vaincu le héros ; la voix attend la fin | rien à reconnaître | |
| `commun/mort` | elle meurt | rien à reconnaître | |

- Chaque son est joué une seule fois. « Cherche une faille » dure environ 2 secondes : des pas accélérés 2,55 fois (`PRESSE` dans `outils/fabriquer_sons.py`), avec des harmoniques, car l'enregistrement est trop grave pour un téléphone. Le son s'arrête dès que le joueur choisit.
- Fichiers mp3, à peu près au niveau de la voix du jeu.
- Dans la fiche de la créature : `sons: { vitesse: 1.3 }` (au-dessus de 1, plus aigu et plus rapide ; en dessous, plus grave et plus lent). `attaque: true` si elle a son propre cri d'attaque ; sinon, elle garde le cri fabriqué par le programme. De même, `victoire: true` si elle a son propre cri de victoire ; sinon, elle garde le cri commun.
- Remplacer un son : remplacer le fichier du même nom. Nouveau fichier : l'ajouter à la liste de `jeu/sw.js`. Si la nature du son change, vérifier que la phrase `apprendre.…` le décrit encore.
- Si un fichier ne se charge pas, le son fabriqué prend le relais.

## D'où viennent les sons

Montés par `outils/fabriquer_sons.py`.

| Son | Fichiers utilisés | Origine |
|---|---|---|
| Cherche une faille | `pas-dans-un-couloir.mp3` (« Footsteps in a hallway », de freesound_community) | fourni par Simon le 31 décembre 2026 ; origine à confirmer (sans doute Pixabay) |
| Autres sons communs | `saut.mp3`, `se-protege.mp3`, `mort.mp3` | Pixabay (https://pixabay.com), choisis et raccourcis par Simon, fournis le 29 décembre 2026 ; licence de contenu Pixabay (https://pixabay.com/service/license/), qui n'est pas CC0 |
| Coup sur le bouclier | `coup-sur-le-bouclier.mp3` (« punch 6 », de floraphonic) | Pixabay, fourni par Simon le 31 décembre 2026 ; même licence |
| Rire de victoire de la macralle | `rire-macralle.mp3` (« Dark witch evil laugh », d'alesiadavina) | Pixabay, fourni par Simon le 31 décembre 2026 ; même licence |
| Cri d'attaque du loup-garou | `barking_01.ogg` | CC0, https://opengameart.org/content/80-cc0-creature-sfx |
| Cri d'attaque du loup-garou | `wolf_monster_6.mp3` | CC0, https://opengameart.org/content/wolf-monster-sound |
