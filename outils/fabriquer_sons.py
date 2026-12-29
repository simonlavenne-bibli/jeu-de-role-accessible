#!/usr/bin/env python3
"""Fabrique les sons des créatures (jeu/sons/) à partir d'enregistrements.

    python3 outils/fabriquer_sons.py <dossier des sources>

Demande numpy et ffmpeg. Les sources, à déposer dans un même dossier, sont dans docs/sons.md.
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


def ecrire(creature, nom, x, force):
    """force : niveau moyen de la partie sonore ; les crêtes sont arrondies, jamais coupées net."""
    fort = np.abs(x) > 0.05 * np.abs(x).max()
    x = 0.92 * np.tanh(x * force / np.sqrt(np.mean(x[fort] ** 2)) / 0.92)
    dossier = os.path.join(SORTIE, creature)
    os.makedirs(dossier, exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(F), '-ac', '1', '-i', '-', '-b:a', '96k',
                    os.path.join(dossier, nom + '.mp3')], input=x.astype(np.float32).tobytes(), check=True)
    print('%s/%s : %.2f s' % (creature, nom, len(x) / F))


def communs():
    """Les sons fournis par Simon, pour toutes les créatures ; chacune les joue à sa hauteur."""
    # Trois morceaux de grattement, un par passage d'une oreille à l'autre.
    for n, (a, b) in enumerate([(0.18, 0.60), (0.62, 1.04), (2.02, 2.44)], 1):
        ecrire('commun', 'tourner-%d' % n, bords(lire('cherche-une-faille.mp3', a, b), 0.015, 0.06), 0.15)
    # Le saut, sans le silence du début ni celui de la fin.
    ecrire('commun', 'bondir', bords(lire('saut.mp3', 0.20, 1.0), 0.01, 0.1), 0.17)
    # Le coup est presque tout entier sous 300 Hz, muet sur un téléphone : on lui ajoute des harmoniques.
    coup = lire('se-protege.mp3')
    coup = coup / np.abs(coup).max()
    harmoniques = filtre(np.tanh(6 * coup), 250, 1100)
    ecrire('commun', 'proteger', bords(coup * 0.5 + harmoniques, 0.003, 0.1), 0.17)
    ecrire('commun', 'mort', bords(lire('mort.mp3'), 0.01, 0.05), 0.13)


def loup_garou():
    # Le cri d'attaque : le loup, et deux aboiements par-dessus.
    loup = bords(lire('wolf_monster_6.mp3', 0.52, 1.35), 0.02, 0.3)
    aboi = vitesse(lire('barking_01.ogg'), 0.8)
    ecrire('loup-garou', 'attaque', bords(filtre(ajouter((loup, 0, 1), (aboi, 0.0, 0.7), (aboi, 0.33, 0.8)), 90), 0.005, 0.12), 0.23)


communs()
loup_garou()
