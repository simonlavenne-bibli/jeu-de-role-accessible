#!/usr/bin/env python3
"""Fabrique les sons des créatures (jeu/sons/) à partir d'enregistrements libres de droits (CC0).

    python3 outils/fabriquer_sons.py <dossier des sources>

Demande numpy et ffmpeg. Les sources, à déposer dans un même dossier, sont dans docs/sons.md.
Chaque créature garde la même forme sonore, pour que le joueur la reconnaisse :
  tourner   UN grattement, que le jeu fait passer trois fois d'une oreille à l'autre
  bondir    un souffle qui monte
  proteger  UN coup sourd, que le jeu joue deux fois
  attaque   le cri
"""
import os
import subprocess
import sys

import numpy as np

F = 44100
ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '..', 'jeu', 'sons')


def lire(nom, debut=0.0, fin=None):
    brut = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(sys.argv[1], nom), '-ac', '1', '-ar', str(F), '-f', 'f32le', '-'],
                          capture_output=True, check=True).stdout
    x = np.frombuffer(brut, np.float32).astype(float)
    return x[int(debut * F):int(fin * F) if fin else None]


def vitesse(x, v):
    """Plus grave et plus lent si v < 1. v peut varier au fil du son (tableau)."""
    pas = np.full(int(len(x) / v), v) if np.isscalar(v) else v
    return np.interp(np.cumsum(pas) - pas[0], np.arange(len(x)), x, right=0)


def filtre(x, bas=0, haut=F):
    """Garde les fréquences entre bas et haut, avec des bords doux."""
    s = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / F) + 1e-9
    return np.fft.irfft(s / np.sqrt((1 + (bas / f) ** 6) * (1 + (f / haut) ** 6)), len(x))


def bords(x, entree=0.005, sortie=0.05):
    x = x.copy()
    a, b = int(entree * F), int(sortie * F)
    x[:a] *= np.linspace(0, 1, a)
    x[-b:] *= np.linspace(1, 0, b) ** 2
    return x


def ajouter(*couches):
    """Superpose des (son, départ en secondes, volume)."""
    y = np.zeros(max(int(d * F) + len(x) for x, d, _ in couches))
    for x, d, v in couches:
        y[int(d * F):int(d * F) + len(x)] += v * x / np.abs(x).max()
    return y


def etirer(x, duree, hasard):
    """Prolonge une matière bruitée en recollant de petits morceaux pris au hasard."""
    n, y = int(0.08 * F), np.zeros(int((duree + 0.1) * F))
    for i in range(0, len(y) - n, n // 4):
        j = hasard.integers(0, len(x) - n)
        y[i:i + n] += x[j:j + n] * np.hanning(n)
    return y[:int(duree * F)]


def ecrire(creature, nom, x, force):
    """force : niveau moyen de la partie sonore ; les crêtes sont arrondies, jamais coupées net."""
    fort = np.abs(x) > 0.05 * np.abs(x).max()
    x = 0.92 * np.tanh(x * force / np.sqrt(np.mean(x[fort] ** 2)) / 0.92)
    dossier = os.path.join(SORTIE, creature)
    os.makedirs(dossier, exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(F), '-ac', '1', '-i', '-', '-b:a', '96k',
                    os.path.join(dossier, nom + '.mp3')], input=x.astype(np.float32).tobytes(), check=True)
    print('%s/%s : %.2f s' % (creature, nom, len(x) / F))


def loup_garou():
    # Trois griffes, presque ensemble, sur la pierre.
    griffe = bords(lire('scrape-7.ogg', 0.50, 0.80), 0.01, 0.12)
    griffe2 = bords(lire('scrape-5.ogg', 0.74, 1.00), 0.01, 0.12)
    corps = bords(lire('scrape-1.ogg', 0.35, 0.65), 0.02, 0.15)
    ecrire('loup-garou', 'tourner', filtre(ajouter((griffe, 0, 1), (griffe2, 0.025, 0.8), (corps, 0, 0.5)), 250), 0.23)

    # Le souffle enfle et monte ; la gorge gronde dessous.
    h = np.random.default_rng(7)
    d = 0.95
    t = np.linspace(0, 1, int(d * F))
    air = etirer(lire('breath_02.ogg', 0.07, 0.2), 2 * d, h)
    air = vitesse(air, 0.5 * 3.2 ** t)
    gorge = vitesse(etirer(lire('grunt.flac', 0.12, 0.42), 2 * d, h), 0.7 * 2 ** t)
    rale = 0.65 + 0.35 * np.sin(2 * np.pi * np.cumsum(24 + 14 * t) / F)
    souffle = ajouter((air * rale, 0, 1), (gorge, 0, 0.45)) * (0.12 + 0.88 * t ** 1.4)
    ecrire('loup-garou', 'bondir', bords(filtre(souffle, 150), 0.03, 0.07), 0.15)

    # Un grognement court, gueule fermée. Rien sous 300 Hz : un téléphone ne le rendrait pas.
    ecrire('loup-garou', 'proteger', bords(filtre(vitesse(lire('grunt.flac', 0.10, 0.36), 1.0), 300, 1100), 0.01, 0.1), 0.17)

    # Le cri : le loup, et deux aboiements par-dessus.
    loup = bords(lire('wolf_monster_6.mp3', 0.52, 1.35), 0.02, 0.3)
    aboi = vitesse(lire('barking_01.ogg'), 0.8)
    ecrire('loup-garou', 'attaque', bords(filtre(ajouter((loup, 0, 1), (aboi, 0.0, 0.7), (aboi, 0.33, 0.8)), 90), 0.005, 0.12), 0.23)


loup_garou()
