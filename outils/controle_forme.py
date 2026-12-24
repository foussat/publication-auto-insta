#!/usr/bin/env python3
"""Contrôle avant dépôt : un fichier de site-a-deposer ne doit différer de la version EN LIGNE
que par les adresses d'images. Même nombre d'images, même structure. Sinon : REFUSÉ."""
import re, sys, os, urllib.request
BASE = "https://www.alliancemotoculture19.com/"
IMG = re.compile(r'(https?://[^"\'\s)]+|img-produits/[^"\'\s)]+)\.(?:jpe?g|png|webp|gif)(\?[^"\'\s)]*)?', re.I)
def norme(t):
    t = IMG.sub("IMG", t)
    t = re.sub(r'"photos":\s*', '"photos":', t)
    return t
def main(racine):
    ko = 0
    for d, _, fs in os.walk(racine):
        for f in fs:
            if not f.endswith((".html", ".js")): continue
            p = os.path.join(d, f); rel = os.path.relpath(p, racine)
            try:
                req = urllib.request.Request(BASE + rel, headers={"User-Agent": "Mozilla/5.0"})
                live = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
            except Exception:
                print("NOUVEAU (pas en ligne) :", rel); continue
            new = open(p, encoding="utf-8", errors="replace").read()
            a, b = norme(live), norme(new)
            if a.count("IMG") != b.count("IMG"):
                print(f"REFUSÉ {rel} : images en ligne {a.count('IMG')} / nouvelles {b.count('IMG')}"); ko += 1
            elif a != b:
                print(f"REFUSÉ {rel} : autre chose que les images a changé"); ko += 1
    print("OK : forme identique partout" if not ko else f"{ko} fichier(s) REFUSÉ(S)")
    sys.exit(1 if ko else 0)
main(sys.argv[1] if len(sys.argv) > 1 else "site-a-deposer")
