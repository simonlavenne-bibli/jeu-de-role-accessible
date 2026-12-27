# Les sons propres à chaque créature

Chaque créature annonce son intention par un son, puis pousse un cri quand elle attaque. Le joueur les reconnaît à leur **forme**, la même pour toutes, comme l'expliquent les règles du jeu. Seule la matière change.

| Fichier | Moment | Forme à respecter | Durée |
|---|---|---|---|
| `tourner.mp3` | elle cherche une faille | un seul grattement ; le jeu le fait passer trois fois d'une oreille à l'autre | 0,3 s |
| `bondir.mp3` | elle va bondir | un souffle qui monte et qui enfle | 1 s au plus |
| `proteger.mp3` | elle se protège | un seul coup sourd ; le jeu le joue deux fois | 0,3 s |
| `attaque.mp3` | elle attaque | le cri, libre | 1 s au plus |

- Les fichiers sont dans `jeu/sons/<créature>/`, en mp3 mono, à peu près au niveau de la voix du jeu.
- La fiche de la créature les nomme : `sons: ['tourner', 'bondir', 'proteger', 'attaque']`. Sans cette ligne, ou si un fichier ne se charge pas, elle garde les sons fabriqués par le programme.
- Remplacer un son : remplacer le fichier du même nom. Nouveau fichier : l'ajouter à la liste de `jeu/sw.js`.
- Le jeu change un peu la hauteur et le rythme à chaque assaut (`jeu/interface/sons-creatures.js`).

## D'où viennent les sons

Enregistrements libres de droits (CC0 : aucune mention obligatoire), pris sur OpenGameArt et montés par `outils/fabriquer_sons.py`.

| Créature | Fichiers utilisés | Page |
|---|---|---|
| Loup-garou | `scrape-1.ogg`, `scrape-5.ogg`, `scrape-7.ogg` | https://opengameart.org/content/scrapes |
| Loup-garou | `breath_02.ogg` | https://opengameart.org/content/80-cc0-creture-sfx-2 |
| Loup-garou | `barking_01.ogg` | https://opengameart.org/content/80-cc0-creature-sfx |
| Loup-garou | `dog-frieda-grunt-96khz-01.flac`, renommé `grunt.flac` | https://opengameart.org/content/dog-grunt |
| Loup-garou | `wolf_monster_6.mp3` | https://opengameart.org/content/wolf-monster-sound |
