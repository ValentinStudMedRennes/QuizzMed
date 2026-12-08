import json, re, sys, os, secrets, unicodedata
jf = sys.argv[1]
err = []
d = json.load(open(jf, encoding="utf8"))
# "id" vides : question → "q-" + 8 caractères aléatoires ; proposition → lettre suivant la plus haute de la question
lettre = lambda n: (lettre(n // 26 - 1) if n >= 26 else "") + "abcdefghijklmnopqrstuvwxyz"[n % 26]
def rang(t):
    x = 0
    for ch in t: x = x * 26 + ord(ch) - 96
    return x - 1
props = lambda q: (q.get("items") or []) + (q.get("bonnes") or []) + (q.get("mauvaises") or [])
qs = [q for s in d.get("annales", []) for q in s.get("questions", [])]
pris, nq, nl = {q.get("id") for q in qs}, 0, 0
for q in qs:
    if q.get("id") == "":
        while q["id"] in pris: q["id"] = "q-" + "".join(secrets.choice("abcdefghijklmnopqrstuvwxyz0123456789") for _ in range(8))
        pris.add(q["id"]); nq += 1
    P = props(q)
    k = max([rang(p["id"]) for p in P if isinstance(p.get("id"), str) and re.fullmatch(r"[a-z]+", p["id"])], default=-1) + 1
    for p in P:
        if p.get("id") == "": p["id"] = lettre(k); k += 1; nl += 1
if nq or nl:
    json.dump(d, open(jf, "w", encoding="utf8"), ensure_ascii=False, indent=2)
    print("Id attribués :", nq, "questions,", nl, "propositions (JSON réécrit :", jf + ")")
m = d.get("meta", {})
if list(m) != ["theme", "sujet", "titre", "description"]: err.append("champs de meta absents ou dans le désordre : " + ", ".join(m))
if not re.fullmatch(r"[a-z0-9]+-annales\.json", os.path.basename(jf)): err.append("nom du fichier (" + os.path.basename(jf) + ") : « <thème>-annales.json » attendu, ex. cardio-annales.json")
if list(d) != ["meta", "annales"]: err.append("structure : { meta, annales } attendue")
ids = [q.get("id") for q in qs]
if any(not isinstance(x, str) or not x.strip() for x in ids): err.append("id de question absent ou vide")
if len(ids) != len(set(ids)): err.append("ids de questions en double")
NIV, stats, averif, web, cles = ("facile", "modere", "difficile"), [], 0, 0, set()
annees = []
for s in d.get("annales", []):
    an, se = s.get("annee"), s.get("session")
    lib = str(an) + (" session " + str(se) if se is not None else "")
    if list(s) not in (["annee", "questions"], ["annee", "session", "questions"]): err.append(lib + " : champs du sujet absents ou dans le désordre : " + ", ".join(s))
    if not isinstance(an, str) or not re.fullmatch(r"(\d{4})-(\d{4})", an) or int(an[5:]) != int(an[:4]) + 1: err.append(lib + ' : annee mal formée ("2024-2025" attendu)')
    if se is not None and se not in (1, 2): err.append(lib + " : session doit valoir 1 ou 2")
    if (an, se) in cles: err.append(lib + " : sujet en double")
    cles.add((an, se)); annees.append(str(an))
    cpt, nums = {}, set()
    for q in s.get("questions", []):
        i, t, cor, ouv = q.get("id"), q.get("type"), q.get("corrigee"), q.get("ouverte") is True
        cpt["corrigées" if cor else "à corriger"] = cpt.get("corrigées" if cor else "à corriger", 0) + 1
        cpt[q.get("discipline")] = cpt.get(q.get("discipline"), 0) + 1
        if not ouv: cpt["QCM"] = cpt.get("QCM", 0) + 1
        else: cpt["ouvertes"] = cpt.get("ouvertes", 0) + 1
        ecrit = t in ("qroc", "liste")
        ordre = ["id", "type"] + (["nb_bonnes"] if "nb_bonnes" in q else []) + ["niveau", "discipline"] + (["discipline_deduite"] if "discipline_deduite" in q else []) + ["numero"] + (["ouverte"] if "ouverte" in q else []) + ["corrigee", "question"]
        ordre += (["bonnes"] + ([] if ecrit else ["mauvaises"])) if cor else ["items"]
        if list(q) != ordre: err.append(str(i) + " : champs absents ou dans le désordre : " + ", ".join(q) + " (attendu : " + ", ".join(ordre) + ")")
        if cor not in (True, False): err.append(str(i) + ' : "corrigee" doit valoir true ou false')
        if q.get("niveau") not in NIV: err.append(str(i) + " : niveau absent ou inconnu (" + repr(q.get("niveau")) + ")")
        if not isinstance(q.get("discipline"), str) or not q["discipline"].strip(): err.append(str(i) + " : discipline absente")
        if "discipline_deduite" in q and q["discipline_deduite"] is not True: err.append(str(i) + ' : "discipline_deduite" seulement à true')
        if "ouverte" in q and q["ouverte"] is not True: err.append(str(i) + ' : "ouverte" seulement à true')
        n0 = q.get("numero")
        if not isinstance(n0, int) or isinstance(n0, bool): err.append(str(i) + " : numero absent ou non entier")
        elif not ouv and (q.get("discipline"), n0) in nums: err.append(str(i) + " : numéro " + str(n0) + " en double dans le sujet " + lib)
        if not ouv: nums.add((q.get("discipline"), n0))
        enon = str(q.get("question") or "").strip()
        if not enon: err.append(str(i) + " : énoncé vide")
        P = props(q)
        pid = [p.get("id") for p in P]
        if any(list(p)[:2] != ["id", "reponse"] for p in P): err.append(str(i) + ' : proposition sans "id" puis "reponse" en premiers champs')
        elif any(not isinstance(x, str) or not re.fullmatch(r"[a-z]+", x) for x in pid): err.append(str(i) + " : id de proposition invalide : " + ", ".join(map(repr, pid)))
        elif len(pid) != len(set(pid)): err.append(str(i) + " : id de proposition en double dans la question")
        if any(k in p for p in P for k in ("annale",)): err.append(str(i) + ' : tag "annale" inutile dans le fichier d\'annales')
        n = q.get("nb_bonnes")
        if "nb_bonnes" in q and (t != "qrp" or not isinstance(n, int) or isinstance(n, bool) or not 2 <= n <= 4): err.append(str(i) + " : nb_bonnes seulement pour une qrp, entre 2 et 4")
        if t == "qrp" and "nb_bonnes" not in q: err.append(str(i) + " : qrp sans nb_bonnes")
        if t == "qcu" and not enon.endswith("(une seule réponse attendue)"): err.append(str(i) + " : énoncé de qcu sans « (une seule réponse attendue) » à la fin")
        if t == "qrp" and isinstance(n, int) and not enon.endswith("(" + str(n) + " réponses attendues)"): err.append(str(i) + " : énoncé sans « (" + str(n) + " réponses attendues) » à la fin")
        if t in ("qcm", "qroc", "liste") and "attendue" in enon: err.append(str(i) + " : " + t + " dont l'énoncé annonce un nombre de réponses")
        if not cor:
            if t not in ("qcm", "qcu", "qrp") and not (ouv and t in ("", "qroc", "liste")): err.append(str(i) + " : type " + repr(t) + " invalide (qcm, qcu, qrp ; vide, qroc ou liste permis pour une question ouverte)")
            if not isinstance(q.get("items"), list): err.append(str(i) + ' : question à corriger sans liste "items"')
            elif not ouv and not q["items"]: err.append(str(i) + " : QCM sans items")
            elif ouv and q["items"]: err.append(str(i) + " : question ouverte avec des items (ils sont construits à la correction)")
            if any(list(p) != ["id", "reponse"] for p in q.get("items") or []): err.append(str(i) + ' : un item à corriger n\'a que "id" et "reponse"')
            continue
        if t not in ("qcm", "qcu", "qrp") and not (ouv and ecrit): err.append(str(i) + " : type " + repr(t) + " invalide (qroc et liste seulement pour une question ouverte)"); continue
        B, M = q.get("bonnes") or [], q.get("mauvaises") or []
        nb = len(B)
        if any(not str(p.get("explication") or "").strip() for p in P): err.append(str(i) + " : proposition sans explication")
        for p in P:
            ex = str(p.get("explication") or "")
            if p.get("verifie_web") and p.get("a_verifier"): err.append(str(i) + "/" + str(p.get("id")) + " : verifie_web et a_verifier à la fois")
            if "hors_cours" in p: err.append(str(i) + "/" + str(p.get("id")) + ' : tag "hors_cours" remplacé par "verifie_web" en v2.0')
            if p.get("verifie_web"):
                web += 1
                if not re.search(r"\(vérifié sur [^()]+\)$", ex): err.append(str(i) + "/" + str(p.get("id")) + " : explication verifie_web sans « (vérifié sur <source>) » à la fin")
            if p.get("a_verifier"):
                averif += 1
                if not ex.endswith("(à vérifier : réponse non confirmée par une source fiable)"): err.append(str(i) + "/" + str(p.get("id")) + " : explication a_verifier sans la mention finale prévue")
            for k in ("verifie_web", "a_verifier", "ajoutee"):
                if k in p and p[k] is not True: err.append(str(i) + "/" + str(p.get("id")) + " : " + k + " seulement à true")
        if any(p.get("ajoutee") for p in B): err.append(str(i) + ' : "ajoutee" interdit dans les bonnes réponses')
        if not ouv and any(p.get("ajoutee") for p in M): err.append(str(i) + " : proposition ajoutée à un QCM d'annale (interdit)")
        if ouv and any(not p.get("ajoutee") for p in M): err.append(str(i) + ' : mauvaise réponse d\'une question ouverte sans "ajoutee": true')
        if any("synonymes" in p for p in M) or not ecrit and any("synonymes" in p for p in B): err.append(str(i) + ' : "synonymes" seulement dans les bonnes réponses d\'une qroc ou d\'une liste')
        if ecrit:
            if M: err.append(str(i) + " : " + t + ' avec des mauvaises réponses ("mauvaises" doit être absent)')
            if t == "qroc" and nb != 1: err.append(str(i) + " : qroc avec " + str(nb) + " réponses attendues (1 seule)")
            if t == "liste" and nb < 2: err.append(str(i) + " : liste avec moins de 2 réponses attendues")
        elif ouv:
            if len(M) < 5: err.append(str(i) + " : question ouverte convertie avec moins de 5 mauvaises réponses")
            if nb < 1: err.append(str(i) + " : question ouverte convertie sans bonne réponse")
        if t == "qcu" and nb != 1: err.append(str(i) + " : qcu avec " + str(nb) + " bonnes réponses (1 attendue)")
        if t == "qrp" and isinstance(n, int):
            if not ouv and nb != n: err.append(str(i) + " : QCM d'annale avec " + str(nb) + " bonnes réponses pour nb_bonnes = " + str(n))
            if ouv and nb < n: err.append(str(i) + " : " + str(nb) + " bonnes réponses, moins que nb_bonnes = " + str(n))
        if not B + M: err.append(str(i) + " : aucune proposition")
    stats.append("  " + lib + " : " + str(len(s.get("questions", []))) + " questions | " + ", ".join(str(k) + " " + str(v) for k, v in sorted(cpt.items(), key=str)))
if annees != sorted(annees, reverse=True): err.append("sujets à ranger du plus récent au plus ancien")
print("Questions :", len(ids), "dans", len(d.get("annales", [])), "sujets | items vérifiés sur le web :", web, "| items à vérifier :", averif)
print("\n".join(stats))
print("\n".join("ERREUR : " + e for e in err) if err else "CONTRÔLE OK")
sys.exit(1 if err else 0)
