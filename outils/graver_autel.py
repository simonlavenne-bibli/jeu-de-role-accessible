"""Grave une inscription inventée, à demi effacée, sur l'autel de la chapelle murée.

L'image tirée de Canva (2336 x 1752) porte à cet endroit des lettres d'imprimerie : on les efface,
puis on trace, dans un cadre creusé, des signes anguleux qui ne forment aucun mot. Le hasard est fixé : même dessin à chaque fois.

    python3 outils/graver_autel.py image-de-canva.png sortie.png
"""
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ZONE = (795, 1100, 1308, 1332)      # les lettres à effacer
# Signes inventés, en traits, dans une case de 1 x 1
SIGNES = [
    [(0, 1, 0, 0), (0, 0, 1, .5), (1, .5, 0, 1)], [(0, 0, .5, 1), (.5, 1, 1, 0), (.2, .45, .8, .45)],
    [(.5, 0, .5, 1), (0, .35, .5, 0), (1, .35, .5, 0)], [(0, 0, 0, 1), (0, .5, 1, 0), (0, .5, 1, 1)],
    [(0, 1, 0, 0), (0, 0, 1, 1), (1, 1, 1, 0)], [(.5, 0, 1, .5), (1, .5, .5, 1), (.5, 1, 0, .5), (0, .5, .5, 0)],
    [(0, 0, 1, 1), (1, 0, 0, 1)], [(.2, 0, .2, 1), (.2, .1, 1, .35), (.2, .5, 1, .75)],
]
LIGNES = [[0, 5, 2, 7, 3, 1, 4], [6, 3, 0, 2, 5, 7, 1]]


def graver(source):
    hasard = random.Random(7)
    a = np.array(source)
    x0, y0, x1, y1 = ZONE
    a[y0:y1, x0:x1] = 252                         # effacer les lettres
    im = Image.fromarray(a)
    creux = Image.new('L', im.size, 0)
    d = ImageDraw.Draw(creux)

    def trait(xa, ya, xb, yb, large):
        n = 26
        usure = hasard.random()
        for i in range(n + 1):
            t = i / n
            if usure > .7 and .42 < t < .62:      # morceau de trait effacé par le temps
                continue
            r = large * (1.25 - .75 * t) * (.8 + .4 * hasard.random()) / 2   # en coin, comme au ciseau
            x, y = xa + (xb - xa) * t + hasard.uniform(-1.5, 1.5), ya + (yb - ya) * t + hasard.uniform(-1.5, 1.5)
            d.ellipse((x - r, y - r, x + r, y + r), fill=255)

    for xa, ya, xb, yb in ((x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)):
        for i in range(161):                      # le cadre, irrégulier
            t = i / 160
            r = hasard.uniform(2.5, 6.5)
            x, y = xa + (xb - xa) * t + hasard.uniform(-2, 2), ya + (yb - ya) * t + hasard.uniform(-2, 2)
            d.ellipse((x - r, y - r, x + r, y + r), fill=255)
    for _ in range(75):                           # hachures d'ombre sous le bord du haut et à gauche
        x, h = hasard.uniform(x0, x1), hasard.uniform(6, 24)
        d.line((x, y0, x + hasard.uniform(-2, 2), y0 + h), fill=255, width=2)
        y, h = hasard.uniform(y0, y1), hasard.uniform(4, 15)
        d.line((x0, y, x0 + h, y + hasard.uniform(-2, 2)), fill=255, width=2)

    for n, ligne in enumerate(LIGNES):
        for i, s in enumerate(ligne):
            x, y = x0 + 26 + i * 69, y0 + 32 + n * 100
            for (a1, b1, a2, b2) in SIGNES[s]:
                trait(x + a1 * 46, y + b1 * 70, x + a2 * 46, y + b2 * 70, 14)
    for _ in range(170):                          # grain de la pierre
        x, y, r = hasard.uniform(x0, x1), hasard.uniform(y0, y1), hasard.uniform(.8, 3.2)
        d.ellipse((x - r, y - r * .7, x + r, y + r * .7), fill=255)
    creux = creux.filter(ImageFilter.GaussianBlur(1.2))
    return Image.composite(Image.new('L', im.size, 0), im, creux)


if __name__ == '__main__':
    graver(Image.open(sys.argv[1]).convert('L')).save(sys.argv[2])
