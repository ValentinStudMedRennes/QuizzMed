import json, re, sys, os, secrets, unicodedata
from pypdf import PdfReader
a = [x for x in sys.argv[1:] if not x.startswith("--")]
jf, pf = a[0], a[1]
vf = sys.argv[sys.argv.index("--version") + 1] if "--version" in sys.argv else None
err, avert = [], []
num = lambda t: tuple(int(x) for x in re.findall(r"\d+", t)) if t else None
norm = lambda v: v + (0,) * (3 - len(v)) if v else None
base = os.path.splitext(os.path.basename(pf))[0]
r = PdfReader(pf)
if not vf:
    VERS = re.compile(r"prompt\s*:?\s*v?\s*(\d+(?:\.\d+)*)", re.I)
    m = VERS.search(str((r.metadata or {}).get("/Keywords") or "")) or VERS.search(r.pages[0].extract_text() or "")
    vf = m.group(1) if m else None
print("Version du fichier 2 :", vf or "INTROUVABLE (demande-la et relance avec --version)")
# normalisation du site : accents retirés, minuscules, apostrophes uniformisées, espaces et tirets supprimés
def site(t):
    t = "".join(ch for ch in unicodedata.normalize("NFKD", t) if not unicodedata.combining(ch)).lower()
    t = re.sub(r"[’‘ʼ´`]", "'", t)
    return re.sub(r"[\s\-‐‑–—]+", "", t)
PAGES = [site(p.extract_text() or "") for p in r.pages]
d = json.load(open(jf, encoding="utf8"))
# "id" vides : question → "q-" + 8 caractères aléatoires ; proposition → lettre suivant la plus haute de la question
lettre = lambda n: (lettre(n // 26 - 1) if n >= 26 else "") + "abcdefghijklmnopqrstuvwxyz"[n % 26]
def rang(t):
    x = 0
    for ch in t: x = x * 26 + ord(ch) - 96
    return x - 1
pris, nq, nl = {q.get("id") for c in d.get("chapitres", []) for q in c.get("questions", [])}, 0, 0
for c in d.get("chapitres", []):
    for q in c.get("questions", []):
        if q.get("id") == "":
            while q["id"] in pris: q["id"] = "q-" + "".join(secrets.choice("abcdefghijklmnopqrstuvwxyz0123456789") for _ in range(8))
            pris.add(q["id"]); nq += 1
        P = (q.get("bonnes") or []) + (q.get("mauvaises") or [])
        k = max([rang(p["id"]) for p in P if isinstance(p.get("id"), str) and re.fullmatch(r"[a-z]+", p["id"])], default=-1) + 1
        for p in P:
            if p.get("id") == "": p["id"] = lettre(k); k += 1; nl += 1
if nq or nl:
    json.dump(d, open(jf, "w", encoding="utf8"), ensure_ascii=False, indent=2)
    print("Id attribués :", nq, "questions,", nl, "propositions (JSON réécrit :", jf + ")")
m = d.get("meta", {})
print("meta.version :", repr(m.get("version")), "| meta.cours.fichier :", repr((m.get("cours") or {}).get("fichier")))
if list(m) != ["theme", "section", "titre", "description", "version", "cours"]:
    err.append("champs de meta absents ou dans le désordre : " + ", ".join(m))
v = m.get("version")
if not isinstance(v, str) or not re.fullmatch(r"\d+\.\d+", v):
    err.append('meta.version absente ou mal formée (chaîne "MAJEUR.MINEUR" attendue)')
elif not vf:
    err.append("version du fichier 2 inconnue : impossible de contrôler meta.version")
elif norm(num(v)) != norm(num(vf)):
    err.append("meta.version (" + v + ") différente de la version du fichier 2 (" + vf + ")")
f = (m.get("cours") or {}).get("fichier")
if not f: err.append("meta.cours.fichier absent")
elif "/" in f or "\\" in f: err.append("meta.cours.fichier contient un dossier (" + f + ") : mettre seulement " + base + ".pdf")
elif f != base + ".pdf": err.append("meta.cours.fichier (" + f + ") ≠ nom du fichier 2 (" + base + ".pdf)")
if os.path.basename(jf) != base + ".json":
    err.append("nom du JSON (" + os.path.basename(jf) + ") ≠ " + base + ".json")
qs = [q for c in d.get("chapitres", []) for q in c.get("questions", [])]
ids = [q.get("id") for q in qs]
if any(not isinstance(x, str) or not x.strip() for x in ids): err.append("id de question absent ou vide")
if len(ids) != len(set(ids)): err.append("ids de questions en double")
NIV = ("facile", "modere", "difficile")
stats = []
for c in d.get("chapitres", []):
    cpt = {}
    for q in c.get("questions", []):
        i, t, nv = q.get("id"), q.get("type"), q.get("niveau")
        cpt[nv] = cpt.get(nv, 0) + 1; cpt[t] = cpt.get(t, 0) + 1
        nb, enon = len(q.get("bonnes") or []), str(q.get("question") or "").strip()
        if t not in ("qcm", "qcu", "qrp", "qroc", "liste", "ouverte"):
            err.append(str(i) + " : type inconnu (" + repr(t) + ")"); continue
        ecrit = t in ("qroc", "liste", "ouverte")   # ouverte : points clés dans « bonnes », pas de « mauvaises »
        ordre = ["id", "type"] + (["nb_bonnes"] if t == "qrp" else []) + ["niveau"] + (["definition"] if "definition" in q else []) + ["question", "cours", "bonnes"] + ([] if ecrit else ["mauvaises"])
        if list(q) != ordre: err.append(str(i) + " : champs absents ou dans le désordre : " + ", ".join(q) + " (attendu : " + ", ".join(ordre) + ")")
        if nv not in NIV: err.append(str(i) + " : niveau absent ou inconnu (" + repr(nv) + ")")
        if "definition" in q:
            if not (t in ("qroc", "liste") and q["definition"] is True): err.append(str(i) + ' : "definition" permis seulement pour une qroc ou une liste, et seulement à true')
            else: cpt["dont définitions"] = cpt.get("dont définitions", 0) + 1
        # renvoi au cours : un extrait à surligner, présent dans le PDF (page trouvée par le site)
        co = q.get("cours")
        if not isinstance(co, dict) or list(co) != ["surligner"] or not isinstance(co.get("surligner"), str):
            err.append(str(i) + ' : "cours" doit être { "surligner": "…" } (plus de "page")')
        else:
            s = co["surligner"]; nm = len(s.split())
            if not 3 <= nm <= 10: err.append(str(i) + " : extrait de " + str(nm) + " mots (3 à 10 attendus)")
            n = sum(p.count(site(s)) for p in PAGES) if site(s) else 0
            if n == 0: err.append(str(i) + " : extrait introuvable dans le PDF : « " + s + " »")
            elif n > 1: avert.append(str(i) + " : extrait présent " + str(n) + " fois dans le PDF (le site surligne la 1re) : « " + s + " »")
        B, M = q.get("bonnes") or [], q.get("mauvaises") or []
        pid = [p.get("id") for p in B + M]
        if any(list(p)[:2] != ["id", "reponse"] for p in B + M): err.append(str(i) + ' : proposition sans "id" puis "reponse" en premiers champs')
        elif any(not isinstance(x, str) or not re.fullmatch(r"[a-z]+", x) for x in pid): err.append(str(i) + " : id de proposition invalide : " + ", ".join(map(repr, pid)))
        elif len(pid) != len(set(pid)): err.append(str(i) + " : id de proposition en double dans la question")
        if any(k in p for p in B + M for k in ("annale", "hors_cours", "a_verifier", "ajoutee")): err.append(str(i) + " : tag d'annale dans une question de cours (les annales vont dans le fichier d'annales)")
        if any(not str(p.get("explication") or "").strip() for p in B + M): err.append(str(i) + " : proposition sans explication")
        if not ecrit and len(M) < 5: err.append(str(i) + " : moins de 5 mauvaises réponses")
        if any("synonymes" in p for p in M) or t not in ("qroc", "liste") and any("synonymes" in p for p in B): err.append(str(i) + ' : "synonymes" permis seulement dans les bonnes réponses d\'une qroc ou d\'une liste')
        if t == "ouverte":
            if nb < 2: err.append(str(i) + " : question ouverte avec moins de 2 points clés")
            if "attendue" in enon: err.append(str(i) + " : question ouverte dont l'énoncé annonce un nombre de réponses")
        elif ecrit:
            S = [p.get("synonymes", []) for p in B]
            if any(not isinstance(x, list) or not all(isinstance(y, str) and y.strip() for y in x) for x in S): err.append(str(i) + ' : "synonymes" doit être une liste de textes non vides')
            elif any(list(p)[2:3] not in (["synonymes"], ["explication"]) for p in B): err.append(str(i) + ' : "synonymes" doit suivre "reponse"')
            else:
                ws = lambda x: re.sub(r"[\s'’‘ʼ´`\-‐‑–—_]+", "", re.sub(r"[.!?;:…]+\s*$", "", x.lower().replace("œ", "oe").replace("æ", "ae")))
                wl = lambda x: "".join(ch for ch in unicodedata.normalize("NFD", ws(unicodedata.normalize("NFC", x))) if not unicodedata.combining(ch))
                F = [[wl(str(p.get("reponse", "")))] + [wl(y) for y in p.get("synonymes", [])] for p in B]
                for k, fo in enumerate(F):
                    if len(set(fo)) < len(fo): err.append(str(i) + " : réponse " + str(B[k].get("id")) + " : synonyme identique à une autre forme (majuscules, tirets et accents sont déjà tolérés)")
                    if any(set(fo) & set(g) for g in F[k + 1:]): err.append(str(i) + " : réponse " + str(B[k].get("id")) + " : forme commune avec une autre réponse attendue")
            if t == "qroc" and nb != 1: err.append(str(i) + " : qroc avec " + str(nb) + " réponses attendues (1 seule)")
            if t == "liste" and nb < 2: err.append(str(i) + " : liste avec moins de 2 réponses attendues")
            if "attendue" in enon: err.append(str(i) + " : " + t + " dont l'énoncé annonce un nombre de réponses")
        elif t == "qcm":
            if nb < 1: err.append(str(i) + " : qcm sans bonne réponse")
            if "attendue" in enon: err.append(str(i) + " : qcm dont l'énoncé annonce un nombre de réponses")
        elif t == "qcu":
            if nb != 1: err.append(str(i) + " : qcu avec " + str(nb) + " bonnes réponses (1 attendue)")
            if not enon.endswith("(une seule réponse attendue)"): err.append(str(i) + " : énoncé de qcu sans « (une seule réponse attendue) » à la fin")
        else:
            n = q.get("nb_bonnes")
            if not isinstance(n, int) or isinstance(n, bool) or not 2 <= n <= 4: err.append(str(i) + " : nb_bonnes absent ou hors de 2 à 4 (" + repr(n) + ")")
            else:
                if nb < n: err.append(str(i) + " : " + str(nb) + " bonnes réponses, moins que nb_bonnes = " + str(n))
                if not enon.endswith("(" + str(n) + " réponses attendues)"): err.append(str(i) + " : énoncé sans « (" + str(n) + " réponses attendues) » à la fin")
    stats.append("  « " + str((c.get("meta") or {}).get("titre")) + " » : " + str(len(c.get("questions", []))) + " questions | " + ", ".join(str(k) + " " + str(v) for k, v in sorted(cpt.items(), key=str)))
print("Questions :", len(ids), "dans", len(d.get("chapitres", [])), "chapitres")
print("\n".join(stats))
print("\n".join("AVERTISSEMENT : " + x for x in avert)) if avert else None
print("\n".join("ERREUR : " + e for e in err) if err else "CONTRÔLE OK")
sys.exit(1 if err else 0)
