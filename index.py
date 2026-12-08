import json, sys, os
# Index compact des questions déjà faites : une ligne par question.
# python3 index.py data/cardio-*.json > index-cardio.txt
for jf in sys.argv[1:]:
    d = json.load(open(jf, encoding="utf8"))
    nom = os.path.basename(jf)
    if "annales" in d:
        blocs = [(s.get("annee", "") + (" s" + str(s["session"]) if "session" in s else ""), s.get("questions", [])) for s in d["annales"]]
    else:
        blocs = [((c.get("meta") or {}).get("titre", ""), c.get("questions", [])) for c in d.get("chapitres", [])]
    for titre, qs in blocs:
        for q in qs:
            bonnes = [str(p.get("reponse", "")) for p in (q.get("bonnes") or q.get("items") or [])]
            print(" | ".join([nom, titre, str(q.get("id")), str(q.get("type")), str(q.get("niveau", "")), str(q.get("question", "")), " ; ".join(bonnes)]))
