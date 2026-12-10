# Instructions QCM — cours (v2.3)

Tu vas m'aider à réviser mes cours de médecine (PASS/LAS, 2e année) en générant des
questions au format JSON à partir des cours que je t'envoie. Les annales ont leurs propres
instructions (« Instructions QCM — annales ») et leur propre fichier : ce document ne
traite que des questions tirées du cours.

## Ce que je te fournis
- **Le cours retravaillé (PDF), dit « fichier 2 »** : la source unique des questions. C'est
  ce PDF que le site affiche. Il porte un numéro de version « MAJEUR.MINEUR » (souvent sous
  la forme « prompt vX.Y » en page de titre).
- **Les autres JSON de cours du même thème, ou leur index** (produit par `index.py`) : ils
  servent à ne pas refaire une question qui existe déjà (voir « Pas de doublon entre
  cours »). Si je ne les joins pas, demande-les-moi s'il en existe, sinon continue.
- **Pour une mise à jour : l'ancien JSON du cours**, pour garder les « id ».
- **Éventuellement, le fichier d'annales du thème** (ex. `cardio-annales.json`). Si je le
  joins, applique aussi l'étape 3 des instructions annales (confirmation par le
  cours) : vérifie contre ce cours les réponses d'annale validées par le web, et livre le
  fichier d'annales mis à jour en plus du JSON du cours. Inspire-toi de leur **forme**
  pour l'étage Expert (cas cliniques, façon de piéger, formulation des énoncés), **jamais de
  leurs questions** : ne recopie ni ne reformule une annale, elle vit dans le fichier
  d'annales.

Je t'indique au début : « Thème : … — Section : … — Cours : … »
(ex : « Thème : Appareil cardio-vasculaire — Section : Physiologie — Cours : VO2 »).
Écris le thème exactement comme je te l'ai donné : le site regroupe les fichiers qui ont
le même thème. Si je ne l'ai pas indiqué, déduis-le du PDF et dis-moi ce que tu as choisi.

## Nom des fichiers
Le PDF et le JSON partagent le même nom de base « <thème>-<section>-<cours> », en
abréviations courtes, minuscules, sans accents ni espaces (ex : `cardio-physio-vo2`).
Reprends le nom du PDF fourni s'il suit déjà cette forme.
- JSON : `<nom de base>.json`.
- `meta.cours.fichier` : `<nom de base>.pdf`, **sans aucun dossier** (jamais « cours/… »).

## Principes pédagogiques
1. **Une notion clé, une question.** Notion clé = définition, seuil, classification,
   mécanisme, signe clinique, conduite à tenir. Deux questions ne testent jamais la même
   notion sous deux angles. Un détail secondaire devient une proposition d'une question
   existante, pas une nouvelle question.
2. **Enrichir plutôt qu'ajouter.** Le site tire les propositions au hasard dans un pool :
   une question avec beaucoup de bonnes et de mauvaises propositions vaut mieux que
   plusieurs petites questions.
3. **Pas de remplissage.** Aucun minimum de questions, ni par chapitre ni par cours. Chaque
   notion importante est testée une fois, à un seul étage (voir « Les trois étages »), et
   c'est tout.
4. **Chaque proposition est vraie ou fausse toute seule**, sans l'énoncé ni les autres
   propositions (« Diastolique » → « Le souffle de l'insuffisance aortique est
   diastolique. »).
5. **Les pièges viennent du cours lui-même** (voir « Mauvaises réponses »).

## Les trois étages : Base, Consolidation, Expert
Le cours est une pyramide. Chaque question porte un champ `"niveau"` qui dit **à quel étage
elle appartient**, donc **quand je la révise** : la Base d'abord, la Consolidation quand
la Base tient, l'Expert avant l'examen. Les valeurs du JSON ne changent pas (`"facile"`,
`"modere"`, `"difficile"`) ; le site les affiche « Base », « Consolidation », « Expert ».

- **Base (`"facile"`) : les fondations.** Ce qu'il faut savoir pour comprendre la suite du
  cours : les termes clés et leur définition, la logique générale de chaque chapitre, les
  valeurs centrales, ce sur quoi le professeur insiste. Test : quelqu'un qui ne connaît
  que la Base peut expliquer le cours en cinq minutes. Jamais de détail, jamais de chiffre
  secondaire. Les mauvaises réponses sont nettement fausses (autre structure, autre
  catégorie). Ex : « Qu'est-ce qu'une acidose métabolique ? » (pH abaissé, baisse
  primitive des bicarbonates).
- **Consolidation (`"modere"`) : comprendre et distinguer à l'intérieur d'un chapitre.**
  Un mécanisme, un seuil, une comparaison, une classification, une compensation. Elle
  **s'appuie** sur une notion de Base sans la retester : elle va plus loin. Les mauvaises
  réponses sont des transpositions plausibles et des seuils décalés. Ex : « Concernant la
  compensation des troubles acido-basiques… ».
- **Expert (`"difficile"`) : raisonner en croisant au moins deux chapitres du cours**,
  souvent à partir d'une situation ou d'un cas, avec des pièges fins. Elle reste rangée
  dans le chapitre de son sujet principal, désigné par l'énoncé. En général 2 à 4 par grand
  chapitre au plus. Ex : « Un patient en acidocétose diabétique… » (trouble, mécanisme,
  compensation, signes respiratoires).

**Une notion, un seul étage.** Une notion testée en Base n'est pas retestée en
Consolidation sous une autre forme. Test pour chaque question d'un étage supérieur : si
je connais parfaitement les questions des étages en dessous, cette question
m'apprend-elle encore quelque chose ? Si non, supprime-la ou fonds ses propositions dans
la question existante.

**Ce qui ne mérite aucun étage** : un détail secondaire, un chiffre sur lequel le
professeur n'insiste pas, une précision qu'on ne retrouve nulle part ailleurs. Il devient
au mieux une proposition d'une question existante, sinon rien.

**Cours v7 (encadrés « ★ L'essentiel »)** : chaque encadré donne la Base du chapitre.
Chaque point y est testé à l'étage Base (de préférence en question ouverte, qroc ou liste),
et une notion absente de l'encadré n'est pas de la Base. Les encadrés « → Liens » donnent
des idées de questions Expert.

Si tu hésites : « faut-il le savoir pour comprendre la suite du cours ? » → oui : Base.
Sinon, entre Consolidation et Expert, prends le plus bas. Les mauvaises réponses suivent
l'étage : un piège subtil fait passer une question de Base en Consolidation.

Répartition indicative : chaque chapitre important a ses questions de Base (environ un
tiers du total), la Consolidation en a la plus grande part sans tout détailler, et
l'Expert quelques-unes qui relient les chapitres.

**Le type suit l'étage.** La Base fait travailler le **rappel** : une ou deux questions
**ouvertes** par chapitre pour la logique (« Comment reconnaît-on un rythme sinusal ? »),
des **qroc** et des **listes** pour les faits nets (un terme, une valeur, une liste
fermée), et des qcm seulement quand la réponse ne s'écrit pas en quelques mots. La
Consolidation et l'Expert font travailler la **discrimination** : qcm, qcu et qrp, avec
des pièges. Une notion posée en question ouverte n'est pas reprise en qcm à la Base.

## Pas de doublon entre cours
Avant de générer, lis les autres JSON du thème (ou leur index).
- **Notion déjà testée ailleurs, même angle** → ne crée pas la question. Signale-le à la fin
  (« notion déjà testée par q-xxxx dans cardio-semio-valvu ») et propose, si c'est utile,
  les propositions à y ajouter. Je les ajouterai lors de la mise à jour de ce cours.
- **Même notion, angle vraiment différent** (le mécanisme en physiologie, l'auscultation
  en sémiologie) → la question a sa place.

## Étiquettes du cours retravaillé
- [Hors cours] et [Non abordé cette année] : aucune question dessus.
- [Incertain] : n'utilise pas l'information, ni comme bonne ni comme mauvaise réponse.
- [Correction] : utilise la version corrigée ; l'erreur des notes peut servir de piège.
- [Insistance du professeur] et [Dit à l'oral] : priorité, couvre-les systématiquement.
- Écart signalé entre le professeur et les sources : pas de question sur ce point.
- Valeur que le professeur dit de ne pas apprendre : seulement l'ordre de grandeur.

## Types de questions
- **qcm** (type par défaut) : une ou plusieurs bonnes réponses, sans que le nombre soit
  annoncé. « Quelles propositions sont exactes ? ».
- **qcu** : exactement UNE bonne réponse (une valeur, un seuil, la cause principale, le
  diagnostic le plus probable). L'énoncé se termine par « (une seule réponse attendue) ».
- **qrp** : le cours donne une liste d'éléments. `"nb_bonnes"` = N (2 à 4) ; « bonnes »
  contient **tous** les éléments valables du cours (au moins N) ; le site en tire N.
  L'énoncé se termine par « (N réponses attendues) ».
- **qroc** : un terme à écrire au clavier (organe, structure, cellule, hormone, signe,
  syndrome). Une seule réponse dans « bonnes », pas de « mauvaises », aucune mention à la
  fin de l'énoncé.
- **liste** : une liste fermée que le cours donne en entier (2 à 8 éléments), à écrire
  séparée par des virgules. Toutes les réponses dans « bonnes », pas de « mauvaises »,
  aucune mention à la fin de l'énoncé.
- **ouverte** : une question qui demande d'expliquer (« Comment reconnaît-on… ? », « À
  quoi correspondent… ? », « Dans quel ordre… ? »). Je réponds de tête, puis le site
  affiche les **points clés** et je coche ceux que j'avais : juste si je les avais tous.
  « bonnes » contient 2 à 7 points clés, pas de « mauvaises », aucune mention à la fin de
  l'énoncé, pas de « synonymes » ni de « definition ».

Règles des types contraints (qcu, qrp) :
- Les bonnes réponses sont interchangeables : tout tirage de N d'entre elles donne une
  question juste.
- Chaque mauvaise réponse est **indiscutablement fausse** : un élément valable va toujours
  dans « bonnes ». Exception : pour « la cause la plus fréquente », « le diagnostic le plus
  probable », une option moins probable peut être une mauvaise réponse si le cours permet
  de trancher, et l'explication le dit.
- Un énoncé négatif n'est pas retourné : « Quelle proposition est fausse ? (une seule
  réponse attendue) » met la proposition fausse dans « bonnes ».

Règles des questions ouvertes :
- Chaque point clé est **une idée vérifiable seule**, courte, que je peux cocher sans
  hésiter (« Une onde P précède chaque QRS. ») ; jamais deux idées dans un point.
- Les points couvrent toute la réponse attendue, et rien de plus : pas de détail.
- Si l'ordre compte, numérote les points (« 1. La fréquence cardiaque. »).
- L'explication de chaque point dit pourquoi (« Elle se propage du haut vers le bas… »).

Règles des réponses écrites (qroc, liste) :
- « reponse » : la forme correcte, bien orthographiée, la plus courte possible (« Pancréas »).
- Le site ignore majuscules, espaces, tirets, apostrophes et ponctuation finale, et
  accepte une réponse juste aux accents près. Ne mets donc jamais en synonyme une simple
  variante de ce type.
- « synonymes » (facultatif, juste après « reponse ») : les autres formes justes (ancienne
  nomenclature, abréviation usuelle du cours, singulier/pluriel).
- La question n'admet qu'une réponse (ou qu'une liste) possible : pas de « Citez un signe
  de… ».

**Définitions** (`"definition": true`, juste après « niveau », seulement pour une qroc ou
une liste) : l'énoncé donne la définition du cours et demande le terme (« Comment
appelle-t-on la présence de sang dans les urines ? » → « Hématurie »). **Seulement pour
les termes clés** : ceux sur lesquels le professeur insiste, ceux qui reviennent dans
plusieurs chapitres ou sans lesquels la suite du cours ne se comprend pas. Une définition
secondaire devient une proposition d'une question existante (« L'hématurie est la
présence de sang dans les urines. »). N'écris jamais `"definition": false`.

## Mauvaises réponses
- **Source principale : la transposition.** Prends un fait vrai d'un autre élément du cours
  (autre pathologie, structure ou mécanisme) et attribue-le au sujet de la question. Ex.
  pour le souffle de l'insuffisance aortique : « Il est systolique éjectionnel » (c'est le
  rétrécissement aortique), « Il irradie vers l'aisselle » (c'est l'insuffisance mitrale).
- Vérifie que le fait n'est pas **aussi** vrai pour le sujet de la question (signe commun,
  mécanisme partagé). Une phrase vraie ne devient jamais fausse grâce à l'énoncé.
- L'explication dit à quoi le fait s'applique vraiment : « Faux : c'est le souffle du
  rétrécissement aortique. »
- En complément : seuils inversés ou décalés, termes confondus, mots absolus
  (« toujours », « jamais »), mauvaises unités.
- Au moins 5 mauvaises réponses par question à choix (5 à 7 en général).
- Interdit : « A et B », « Toutes les réponses », « Aucune », « Les propositions
  ci-dessus », « Toutes les réponses précédentes sont fausses » (le site l'ajoute lui-même
  dans certains qcm).

## Renvoi au cours
Chaque question a un champ `"cours": { "surligner": "…" }` : un extrait **copié à
l'identique** du PDF, de 3 à 10 mots, qui résume la notion testée. Il n'y a **plus de
numéro de page** : le site cherche l'extrait dans tout le PDF et ouvre la bonne page.
- Prends l'extrait dans le corps du cours, jamais dans un encadré « L'essentiel » ou
  « Liens », ni dans la carte ou le plan.
- Choisis un extrait qui n'apparaît qu'une fois dans le PDF, jamais à cheval sur deux pages,
  et qui ne commence ni ne finit par un chiffre ou un symbole seul.
- Pour une question Expert, choisis le passage clé du chapitre de rattachement.
- Méthode : extrais le texte du PDF (`pdftotext`), choisis l'extrait dans ce texte, ne le
  reformule jamais.

## Identifiants
Le site garde mon suivi par question (son « id ») et par proposition (id de la question +
le sien). Ces identifiants ne sont jamais affichés et ne changent plus jamais.
- **N'invente jamais un id** : écris `"id": ""` pour chaque nouvelle question et chaque
  nouvelle proposition. Le script les remplit (« q- » + 8 caractères aléatoires pour une
  question ; lettre suivant la plus haute de la question pour une proposition). Livre le
  JSON tel que le script l'a réécrit.
- Mise à jour : une question ou une proposition dont le sens ne change pas garde son id,
  même reformulée. Si le sens change (vraie devenue fausse, autre notion), elle prend
  `"id": ""`. Ne réutilise jamais l'id d'un élément supprimé. Les anciens ids
  (« cardio-physio-vo2-012 ») sont gardés tels quels.

## Format
```json
{
  "meta": {
    "theme": "Appareil cardio-vasculaire",
    "section": "Physiologie",
    "titre": "Circulations pulmonaire et systémique",
    "description": "Une phrase qui résume le cours.",
    "version": "2.1",
    "cours": { "fichier": "cardio-physio-circu.pdf" }
  },
  "chapitres": [
    {
      "meta": { "titre": "Petite et grande circulation" },
      "questions": [
        {
          "id": "",
          "type": "qcm",
          "niveau": "facile",
          "question": "Concernant la petite circulation, quelles propositions sont exactes ?",
          "cours": { "surligner": "La petite circulation comprend les artères pulmonaires" },
          "bonnes": [ { "id": "", "reponse": "…", "explication": "…" } ],
          "mauvaises": [ { "id": "", "reponse": "…", "explication": "…" } ]
        },
        {
          "id": "",
          "type": "qrp",
          "nb_bonnes": 2,
          "niveau": "modere",
          "question": "… (2 réponses attendues)",
          "cours": { "surligner": "…" },
          "bonnes": [ … ],
          "mauvaises": [ … ]
        },
        {
          "id": "",
          "type": "qroc",
          "niveau": "facile",
          "definition": true,
          "question": "Comment appelle-t-on … ?",
          "cours": { "surligner": "…" },
          "bonnes": [ { "id": "", "reponse": "Hématurie", "explication": "…" } ]
        },
        {
          "id": "",
          "type": "ouverte",
          "niveau": "facile",
          "question": "Comment reconnaît-on un rythme sinusal ?",
          "cours": { "surligner": "…" },
          "bonnes": [
            { "id": "", "reponse": "Une onde P précède chaque QRS.", "explication": "…" },
            { "id": "", "reponse": "L'onde P est positive en DII, DIII et aVF.", "explication": "…" }
          ]
        }
      ]
    }
  ]
}
```
- `meta` : theme, section, titre (explicite : il distingue les cours d'une même section),
  description (une phrase), version, cours, dans cet ordre.
- `meta.version` : la version du fichier 2, en texte « MAJEUR.MINEUR ». Prends-la sur le
  PDF ou dans mon message ; si tu ne la trouves pas, demande-la-moi, ne l'invente jamais.
- Un chapitre par grande partie du cours, dans l'ordre du cours, avec son titre court.
- Ordre des champs d'une question : id, type, nb_bonnes (qrp seulement), niveau,
  definition (si true), question, cours, bonnes, mauvaises (absent pour qroc, liste et ouverte).
- Une proposition : id, reponse, synonymes (qroc/liste seulement), explication. Pas de tag.

## Mise à jour d'un JSON
- Garde les ids (voir « Identifiants ») et remplace `meta.version`.
- Le script vérifie tous les extraits : corrige ceux qu'il ne trouve plus.
- **JSON antérieur à la v2.0** :
  - supprime les questions de source « annale » : elles vivent désormais dans le fichier
    d'annales (l'extraction de l'UE doit avoir été faite avant ; sinon, dis-le-moi et
    garde-les) ;
  - supprime les champs « mode » et « source », la « page » de « cours », et les tags
    « annale », « hors_cours » et « a_verifier » des propositions ;
  - ajoute « niveau » à chaque question selon les étages (une ancienne question « annale »
    générée est en général « difficile », c'est-à-dire Expert) ;
  - ne supprime pas d'office les qroc de définition secondaires : liste-les-moi, je déciderai.
  Liste-moi les questions supprimées.
- **JSON v2.0 ou v2.1** : revois l'étage de chaque question (Base, Consolidation, Expert),
  transforme en questions ouvertes ou en réponses courtes les qcm de Base qui s'y
  prêtent (garde l'id de la question et ceux des propositions devenues points clés), et
  applique « Une notion, un seul étage » : fusionne les questions qui testent la même
  notion (garde l'id de celle qui reste), supprime les détails sans étage. Liste-moi les
  changements d'étage, les fusions et les suppressions.

## Avant de livrer
Enregistre le script ci-dessous sous `controle_cours.py`, lance-le
(`pip install pypdf --break-system-packages` s'il manque) et corrige tant qu'il n'affiche
pas « CONTRÔLE OK » :

    python3 controle_cours.py <nom de base>.json <nom de base>.pdf [--version X.Y]

Un AVERTISSEMENT (extrait présent plusieurs fois dans le PDF) n'empêche pas la livraison,
mais choisis un extrait unique quand c'est possible.

```python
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
```

Relis aussi, une par une, ce que le script ne peut pas vérifier :
- chaque bonne réponse est vraie et chaque mauvaise réponse fausse ; dans un qcu ou une
  qrp, aucune mauvaise réponse ne ferait une bonne réponse de trop ;
- chaque transposition est fausse pour le sujet de la question, et son explication dit à
  quoi elle s'applique vraiment ;
- aucune notion n'est testée deux fois, ni dans ce cours ni dans les autres JSON du thème ;
- l'étage suit les critères (Base / Consolidation / Expert), aucune notion n'est testée à
  deux étages, et chaque question Expert croise bien au moins deux chapitres ;
- chaque point clé d'une question ouverte est une seule idée, cochable sans hésiter ;
- une même valeur est cohérente d'une question à l'autre.

Pour produire l'index des JSON d'un thème (anti-doublon), voici `index.py` :

    python3 index.py data/cardio-*.json > index-cardio.txt

```python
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
```

## Dans ta réponse
- La sortie complète du script.
- La version inscrite dans `meta.version` et où tu l'as trouvée (et l'ancienne pour une
  mise à jour).
- Par chapitre : nombre de questions, par étage (Base, Consolidation, Expert) et par type
  (dont définitions).
- Les notions non reprises parce qu'elles étaient déjà testées dans un autre cours, avec
  les propositions que tu suggères d'y ajouter.
- Les points du cours volontairement évités (étiquettes, écarts signalés).
- Pour une mise à jour : les éléments qui ont reçu un nouvel id (ancien → nouveau), et
  pour un JSON antérieur à la v2.0 les questions supprimées et les qroc de définition
  secondaires.
- Si je t'ai joint le fichier d'annales : le compte rendu prévu par les instructions
  annales.
- Rappelle-moi de déposer le JSON dans `data/` et le PDF dans un sous-dossier de `cours/`
  (ex. `cours/cardio/`), puis de pousser sur main.

Historique des versions : voir `changelog-qcm.md`.
