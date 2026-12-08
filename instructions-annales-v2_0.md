# Instructions QCM — annales (v2.0)

Les annales sont des questions **déjà tombées**, avec leur propre style. On les reprend
telles quelles pour s'entraîner, dans **un fichier par UE**, séparé des JSON de cours :
`<thème>-annales.json` (ex. `cardio-annales.json`, `pneumo-annales.json`), déposé dans
`data/`. On ne leur ajoute jamais rien, sauf pour les questions ouvertes (voir plus bas).

Le travail se fait en trois étapes :
1. **Extraction** : une fois par UE, à partir du livret. Toutes les questions sont reprises.
2. **Correction** : juste après l'extraction, dans la même conversation. Tu prends la
   correction officielle si le livret la donne ; sinon, tu valides chaque item par une
   recherche web dans des sources fiables. Les annales sont ainsi utilisables tout de suite.
3. **Confirmation par le cours** : plus tard, au fil des cours. Quand je traite un cours et
   que je joins le fichier d'annales, tu vérifies les réponses validées par le web contre
   ce cours, qui fait foi pour l'examen.

Les annales n'ont **pas de renvoi au cours** : leurs explications doivent se suffire à
elles-mêmes.

## Format
```json
{
  "meta": {
    "theme": "Appareil cardio-vasculaire",
    "sujet": "Cardiologie",
    "titre": "Annales de cardiologie",
    "description": "Sujets d'examen de l'UE cardiologie, de 2018 à 2025."
  },
  "annales": [
    {
      "annee": "2024-2025",
      "session": 1,
      "questions": [
        {
          "id": "",
          "type": "qcm",
          "niveau": "modere",
          "discipline": "Sémiologie",
          "numero": 5,
          "corrigee": false,
          "question": "Concernant l'insuffisance aortique, quelles propositions sont exactes ?",
          "items": [
            { "id": "", "reponse": "Le souffle est diastolique." },
            { "id": "", "reponse": "Le souffle irradie vers l'aisselle." }
          ]
        },
        {
          "id": "",
          "type": "qrp",
          "nb_bonnes": 3,
          "niveau": "facile",
          "discipline": "Anatomie",
          "discipline_deduite": true,
          "numero": 2,
          "ouverte": true,
          "corrigee": true,
          "question": "Quelles structures appartiennent au médiastin postérieur ? (3 réponses attendues)",
          "bonnes": [
            { "id": "a", "reponse": "L'œsophage.", "explication": "… (réponse déduite du cours d'anatomie du médiastin)" }
          ],
          "mauvaises": [
            { "id": "f", "reponse": "Le thymus.", "ajoutee": true, "explication": "Faux : il est dans le médiastin antérieur." }
          ]
        }
      ]
    }
  ]
}
```
- `meta` : theme (écrit exactement comme dans les JSON de cours du thème), sujet (l'UE telle
  que la nomme le livret), titre, description, dans cet ordre.
- Un bloc par sujet d'examen (« annee » au format « 2024-2025 », « session » 1 ou 2 si le
  livret la précise, sinon champ absent), du plus récent au plus ancien. Les questions
  sont dans l'ordre du livret.
- Ordre des champs d'une question : id, type, nb_bonnes (qrp seulement), niveau,
  discipline, discipline_deduite (si true), numero, ouverte (si true), corrigee, question,
  puis `items` si `corrigee` vaut false, ou `bonnes` et `mauvaises` si elle vaut true
  (pas de `mauvaises` pour une qroc ou une liste).
- **Une même question qui retombe d'une année à l'autre garde une copie par année** : on
  doit pouvoir refaire chaque sujet en entier.

## Étape 1 : extraction
Entrée : le livret d'annales (ou un extrait). En option : les anciens JSON de cours
antérieurs à la v2.0, qui contiennent des annales déjà corrigées (voir « Reprise »).

Pour chaque question du livret :
- **discipline** : celle qu'indique le livret (Physiologie, Anatomie, Sémiologie,
  Histologie-Embryologie…). S'il ne l'indique pas, déduis-la du sujet de la question et
  ajoute `"discipline_deduite": true`.
- **numero** : le numéro de la question dans le livret (pour une question ouverte, son
  numéro dans sa discipline).
- **type**, d'après l'énoncé :
  - « qcu » : mention explicite (« une seule réponse possible », « une seule proposition
    vraie »…), ou énoncé au singulier dont les items sont des alternatives exclusives ou
    qui demande un superlatif (« la cause la plus fréquente », « je pense avant tout à ») ;
  - « qrp » : nombre de bonnes réponses annoncé (« 3 réponses exactes »), avec
    `"nb_bonnes"` égal à ce nombre (2 à 4) ;
  - « qcm » : tous les autres cas. La mention explicite l'emporte sur la tournure. Un énoncé
    au singulier, sans mention, dont les items ne sont ni exclusifs ni superlatifs, reste un
    qcm : signale-le-moi.
- **niveau** : mêmes critères que pour les cours (facile : reconnaître un fait isolé ;
  modere : comprendre ou distinguer à l'intérieur d'un thème ; difficile : croiser
  plusieurs notions ou raisonner sur un cas).
- **question** : l'énoncé, reformulé fidèlement et terminé par la mention de son type
  (« (une seule réponse attendue) », « (N réponses attendues) »). Pour un qcm, un énoncé
  négatif est retourné en énoncé positif ; pour un qcu ou une qrp, il ne l'est pas.
- **items** : TOUS les items, avec `"id": ""` et leur texte complété si besoin pour être
  vrai ou faux tout seul, sauf « Toutes les réponses précédentes sont fausses », « Aucune »
  et équivalents (le site les ajoute lui-même).
- `"corrigee": false` : la question passe à true à l'étape 2.

**Questions ouvertes** (« Citez 3 structures… », « Donnez la définition de… ») : reprends-les
avec `"ouverte": true` et `"items": []`. L'énoncé est déjà transformé en question de
reconnaissance (« Citez 3 structures du médiastin postérieur » → « Quelles structures
appartiennent au médiastin postérieur ? (3 réponses attendues) »). Type :
- « Citez N … » (N de 2 à 4, écrit ou donné par le barème) → qrp avec nb_bonnes N ;
- un terme unique à écrire (« Quel est le nom de… ») → qroc ; une liste fermée courte à
  donner en entier → liste ;
- une définition ou une valeur unique → qcu ;
- « Décrivez », « Expliquez », N de 5 ou plus → qcm ;
- « Citez les … » sans nombre : laisse `"type": ""`, il sera fixé à la correction.
Une question à plusieurs parties (a, b) devient une question par partie, avec le même
numéro suivi de la lettre dans l'énoncé si besoin. Un schéma à légender n'est pas repris :
signale-le-moi.

### Reprise des anciennes annales corrigées
Les JSON de cours antérieurs à la v2.0 contiennent des questions de source « annale » déjà
corrigées. Si je te les joins, ne refais pas leur travail : pour chaque référence (année,
discipline, numéro) qui correspond à une question du livret,
- reprends son **id**, les **id** de ses propositions, sa répartition bonnes/mauvaises et ses
  explications, et mets `"corrigee": true` ;
- retire le tag « annale » des propositions ; une mauvaise réponse sans tag « annale »
  (ajoutée à une question ouverte) reçoit `"ajoutee": true` ;
- adapte les mentions finales des explications à celles de l'étape 2 : une réponse qui
  était « déduite du cours » devient « (confirmé par le cours de <titre du cours>) », sans
  tag ; une réponse « hors cours » reçoit `"verifie_web": true` ;
- si l'ancienne question fusionnait plusieurs années, elle garde son id dans **l'année la
  plus récente** ; les autres années sont reprises du livret avec de nouveaux ids, et
  corrigées en recopiant les explications des items identiques.

Ces questions reprises sont déjà corrigées : l'étape 2 ne les refait pas.

## Étape 2 : correction (juste après l'extraction)
Pour chaque question `"corrigee": false`, détermine la réponse de chaque item dans cet
ordre :
1. **Correction officielle** du livret, si elle existe : pas de tag, explication terminée
   par « (correction officielle) ».
2. **Sinon, validation par le web** : fais une recherche et appuie-toi sur des sources
   fiables (recommandations HAS ou de sociétés savantes, collèges des enseignants, manuels
   et références médicales reconnues, cours universitaires en ligne ; pas de forums ni de
   sites grand public). `"verifie_web": true` et explication terminée par « (vérifié sur
   <nom de la source>) ».
3. **Sinon** (sources introuvables ou contradictoires) : place l'item selon ta meilleure
   estimation, `"a_verifier": true`, explication terminée par « (à vérifier : réponse non
   confirmée par une source fiable) ».

N'invente jamais une correction : en cas de doute, c'est `a_verifier`, jamais une réponse
présentée comme sûre. Les explications disent pourquoi c'est vrai ou faux, sans renvoyer à
une page.

Puis range les items dans `bonnes` et `mauvaises` en gardant leurs ids, remplace `items`
par ces deux champs et passe `"corrigee"` à true.
- Un QCM n'a **jamais** de proposition ajoutée, même s'il a peu d'items.
- qcu ou qrp : une fois la (ou les N) bonne(s) réponse(s) établie(s), les autres items sont
  faux. Si ton analyse donne un autre nombre de bonnes réponses que celui annoncé, relis ;
  si le conflit persiste, garde le nombre annoncé, tague `a_verifier` les items douteux et
  signale-le-moi.
- Un qcm dont tous les items sont faux : tous vont dans `mauvaises` (le site ajoute
  « Toutes les réponses précédentes sont fausses »). Un qcu dans ce cas devient un qcm :
  signale-le-moi.

**Questions ouvertes** : fixe le type s'il était vide. `bonnes` = **tous** les éléments
valables (au moins N pour une qrp), établis de la même façon (correction officielle, sinon
web, sinon `a_verifier`). Pour une qcm, une qcu ou une qrp, ajoute au moins 5 mauvaises
réponses indiscutablement fausses, avec `"ajoutee": true`, construites par transposition
(éléments voisins qu'on confond : médiastin antérieur pour le postérieur, signe d'une
autre pathologie). Une qroc ou une liste n'a pas de mauvaises réponses ; elle peut avoir
des « synonymes » (mêmes règles que pour les cours).

**Livret long** : la validation par le web prend du temps. Procède sujet par sujet, du plus
récent au plus ancien. Si tu ne peux pas tout faire dans la conversation, livre le fichier
avec les sujets restants en `"corrigee": false` et dis-moi où tu t'es arrêté : je
relancerai une conversation qui reprendra à partir de là.

## Étape 3 : confirmation par le cours (pendant le traitement d'un cours)
Entrée : le cours (fichier 2) et le fichier d'annales. C'est le cours du professeur qui fait
foi pour l'examen. Pour les questions dont le **sujet principal** est traité par ce cours,
quelle que soit leur discipline :
- item `verifie_web` ou `a_verifier` **confirmé par le cours** : retire le tag, explication
  terminée par « (confirmé par le cours de <titre du cours>) » ;
- item **contredit par le cours** : le cours l'emporte. Déplace l'item si besoin (bonne ↔
  mauvaise), retire le tag, et l'explication signale l'écart (« Le cours retient…, alors
  que certaines sources indiquent… »). Signale-le-moi ;
- item **à correction officielle** contredit par le cours : ne change rien, signale-moi
  l'écart ;
- item dont le cours ne parle pas : ne change rien (il peut relever d'un autre cours) ;
- question encore `"corrigee": false` : corrige-la selon l'étape 2, en utilisant le cours
  en priorité après la correction officielle.
Ne touche à rien d'autre (énoncé, ids, autres items). Lance le script et livre le fichier
d'annales en plus du JSON du cours.

## Script de contrôle
Enregistre-le sous `controle_annales.py` et lance-le après chaque étape. Il remplit les
ids vides et réécrit le fichier : livre le fichier réécrit, et corrige tant qu'il n'affiche
pas « CONTRÔLE OK ».

    python3 controle_annales.py cardio-annales.json

```python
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
```

Relis aussi ce que le script ne peut pas vérifier : aucun item du livret n'a été oublié,
chaque bonne réponse est vraie et chaque mauvaise fausse, chaque item `verifie_web` s'appuie
réellement sur la source citée, aucune correction n'est présentée comme sûre en cas de doute.

## Dans ta réponse
Étape 1 (extraction) :
- la sortie du script ;
- par année : nombre de questions, de QCM et de questions ouvertes ;
- les disciplines déduites ;
- les QCM typés d'après la seule tournure (singulier sans mention) ;
- les questions ouvertes au type laissé vide, les schémas à légender non repris ;
- les questions reprises d'anciens JSON (id conservé).

Étape 2 (correction) :
- la sortie du script ;
- par sujet : questions corrigées par correction officielle, par le web, et nombre d'items
  « a_verifier » ;
- la liste des items « a_verifier » avec la réponse choisie ;
- les sources web principales utilisées ;
- les conflits de nombre de bonnes réponses et les qcu devenus qcm ;
- s'il en reste, les sujets encore à corriger.

Étape 3 (confirmation par le cours) :
- la sortie du script ;
- les questions vérifiées (année, numéro) et le nombre d'items confirmés ;
- les items contredits par le cours (ce qui a changé), et les écarts avec une correction
  officielle.

Historique des versions : voir `changelog-qcm.md`.
