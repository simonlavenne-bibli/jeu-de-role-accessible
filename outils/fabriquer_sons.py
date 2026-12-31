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
PRESSE = 2.55   # pas de course : combien de fois plus vite que l'enregistrement
SORTIE = os.path.join(ICI, '..', 'jeu', 'sons')


def lire(nom, debut=0.0, fin=None, cote=None):
    """cote : 0 pour l'oreille gauche, 1 pour la droite, None pour les deux mélangées."""
    voie = ['-ac', '1'] if cote is None else ['-af', 'pan=mono|c0=c%d' % cote]
    brut = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(sys.argv[1], nom)] + voie + [ '-ar', str(F), '-f', 'f32le', '-'],
                          capture_output=True, check=True).stdout
    x = np.frombuffer(brut, np.float32).astype(float)
    return x[int(debut * F):int(fin * F) if fin else None]


def vitesse(x, v):
    """Plus grave et plus lent si v < 1. v peut varier au fil du son (tableau)."""
    pas = np.full(int(len(x) / v), v) if np.isscalar(v) else v
    return np.interp(np.cumsum(pas) - pas[0], np.arange(len(x)), x, right=0)


def presser(oreilles, fois, hauteur=1.0):
    """Raccourcit un son « fois » fois, les deux oreilles ensemble pour qu'elles restent accordées.
    hauteur : 1 pour la garder, 1.2 pour un son un peu plus aigu."""
    reste = (fois / hauteur) ** 0.5   # en deux passes : au-delà de 2, atempo saute des morceaux
    x = np.array(oreilles, np.float32)
    y = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(F), '-ac', str(len(x)), '-i', '-',
                        '-af', 'atempo=%f,atempo=%f' % (reste, reste), '-f', 'f32le', '-'],
                       input=x.T.tobytes(), capture_output=True, check=True).stdout
    return [vitesse(c, hauteur) for c in np.frombuffer(y, np.float32).astype(float).reshape(-1, len(x)).T]


def filtre(x, bas=0, haut=F):
    """Garde les fréquences entre bas et haut, avec des bords doux."""
    s = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / F) + 1e-9
    return np.fft.irfft(s / np.sqrt((1 + (bas / f) ** 6) * (1 + (f / haut) ** 6)), len(x))


def audible(oreilles):
    """Un son presque tout entier sous 150 Hz est muet sur un téléphone : on lui ajoute des harmoniques."""
    fort = max(np.abs(x).max() for x in oreilles)
    return [0.35 * x / fort + filtre(x, 300) / fort * 2 + 0.8 * filtre(np.tanh(6 * x / fort), 250, 1500) for x in oreilles]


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
    """x : un son, ou deux (gauche, droite). force : niveau moyen de la partie sonore.
    Les crêtes sont arrondies, jamais coupées net."""
    x = np.atleast_2d(x)
    fort = np.abs(x) > 0.05 * np.abs(x).max()
    x = 0.92 * np.tanh(x * force / np.sqrt(np.mean(x[fort] ** 2)) / 0.92)
    dossier = os.path.join(SORTIE, creature)
    os.makedirs(dossier, exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(F), '-ac', str(len(x)), '-i', '-', '-b:a', '%dk' % (64 + 32 * len(x)),
                    os.path.join(dossier, nom + '.mp3')], input=x.T.astype(np.float32).tobytes(), check=True)
    print('%s/%s : %.2f s' % (creature, nom, x.shape[1] / F))


def communs():
    """Les sons fournis par Simon, pour toutes les créatures ; chacune les joue à sa hauteur."""
    # Des pas dans un couloir, pressés en 3 secondes de course, de plus en plus proches.
    pas = presser([lire('pas-dans-un-couloir.mp3', 3.15, 10.8, c) for c in (0, 1)], PRESSE, 1.15)
    ecrire('commun', 'tourner', [bords(x, 0.01, 0.15) for x in audible(pas)], 0.17)
    # Le saut, sans le silence du début ni celui de la fin.
    ecrire('commun', 'bondir', bords(lire('saut.mp3', 0.20, 1.0), 0.01, 0.1), 0.17)
    # Le coup est presque tout entier sous 300 Hz, muet sur un téléphone : on lui ajoute des harmoniques.
    coup = lire('se-protege.mp3')
    coup = coup / np.abs(coup).max()
    harmoniques = filtre(np.tanh(6 * coup), 250, 1100)
    ecrire('commun', 'proteger', bords(coup * 0.5 + harmoniques, 0.003, 0.1), 0.17)
    ecrire('commun', 'mort', bords(lire('mort.mp3'), 0.01, 0.05), 0.13)

    # Le bouclier du héros arrête un coup : sans le silence du début ni celui de la fin.
    ecrire('commun', 'parade', bords(lire('coup-sur-le-bouclier.mp3', 0.065, 0.45), 0.005, 0.05), 0.23)


def loup_garou():
    # Le cri d'attaque : le loup, et deux aboiements par-dessus.
    loup = bords(lire('wolf_monster_6.mp3', 0.52, 1.35), 0.02, 0.3)
    aboi = vitesse(lire('barking_01.ogg'), 0.8)
    ecrire('loup-garou', 'attaque', bords(filtre(ajouter((loup, 0, 1), (aboi, 0.0, 0.7), (aboi, 0.33, 0.8)), 90), 0.005, 0.12), 0.23)


def macralle():
    # Son rire quand elle a vaincu le héros.
    rire = [lire('rire-macralle.mp3', 0, 3.1, c) for c in (0, 1)]
    ecrire('macralle', 'victoire', [bords(x, 0.005, 0.15) for x in rire], 0.2)


communs()
loup_garou()
macralle()
