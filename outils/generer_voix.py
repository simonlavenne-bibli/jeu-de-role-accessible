"""Enregistre des textes du jeu avec une voix neuronale Piper (voix provisoire).

Usage :
  python3 generer_voix.py textes.json modele.onnx dossier_de_sortie [lenteur]

textes.json associe un identifiant à une phrase, ou à une liste de paragraphes
(lus l'un après l'autre, séparés par un court silence). Le script produit un
fichier MP3 par identifiant, tous ramenés au même niveau sonore.
lenteur : 1 = vitesse normale, 1.1 = un peu plus lent (récit). 1 par défaut.

Voix utilisée pour l'essai : Siwis (française, féminine), licence CC-BY 4.0.
Modèle : https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-fr_FR-siwis-medium.tar.bz2
(L'ancien modèle, piper v0.0.2, ne connaît pas les sons « an », « on », « in » : ne plus l'utiliser.)
Nécessite : pip install piper-tts numpy, et ffmpeg.
"""
import io
import json
import subprocess
import sys
import wave

import numpy as np
from piper import PiperVoice, SynthesisConfig

SILENCE_PARAGRAPHE = 0.7   # secondes entre deux paragraphes


def enregistrer(voix, phrase, reglage):
    tampon = io.BytesIO()
    with wave.open(tampon, "wb") as sortie:
        voix.synthesize_wav(phrase, sortie, syn_config=reglage)
    tampon.seek(0)
    with wave.open(tampon) as entree:
        cadence = entree.getframerate()
        son = np.frombuffer(entree.readframes(entree.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return son, cadence


def rogner(son, cadence):
    # Retire le silence au début et à la fin.
    fort = np.where(np.abs(son) > 0.01)[0]
    if len(fort):
        debut = max(0, fort[0] - int(0.03 * cadence))
        fin = min(len(son), fort[-1] + int(0.12 * cadence))
        son = son[debut:fin]
    return son


def egaliser(son):
    niveau = np.sqrt(np.mean(son ** 2)) or 1.0
    son = son * (0.11 / niveau)
    crete = np.max(np.abs(son))
    if crete > 0.89:
        son = son * (0.89 / crete)
    return son


def ecrire_mp3(son, cadence, chemin):
    brut = (np.clip(son, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(cadence),
         "-ac", "1", "-i", "pipe:0", "-b:a", "48k", chemin],
        input=brut, check=True,
    )


def main():
    textes = json.load(open(sys.argv[1], encoding="utf-8"))
    modele = sys.argv[2]
    dossier = sys.argv[3].rstrip("/")
    lenteur = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
    voix = PiperVoice.load(modele, config_path=modele + ".json")
    reglage = SynthesisConfig(length_scale=lenteur)
    total = 0.0
    for identifiant, contenu in textes.items():
        paragraphes = contenu if isinstance(contenu, list) else [contenu]
        morceaux = []
        cadence = 22050
        for p in paragraphes:
            son, cadence = enregistrer(voix, p, reglage)
            if morceaux:
                morceaux.append(np.zeros(int(SILENCE_PARAGRAPHE * cadence), dtype=np.float32))
            morceaux.append(rogner(son, cadence))
        son = egaliser(np.concatenate(morceaux))
        ecrire_mp3(son, cadence, "%s/%s.mp3" % (dossier, identifiant))
        total += len(son) / cadence
        print("%s : %.0f secondes" % (identifiant, len(son) / cadence))
    print("%d fichiers, %.0f secondes au total" % (len(textes), total))


if __name__ == "__main__":
    main()
