# QuizzMed : note de passation (à coller au début d'une nouvelle conversation avec Claude)

Site de QCM de révision, front-end pur, en français.
Dépôt : https://github.com/ValentinStudMedRennes/QuizzMed

Contenu du dépôt : `index.html`, `script.js`, `style.css`, `data/` (un JSON par cours, sous-dossiers permis), `cours/` (les PDF, sous-dossiers permis : `cours/cardio/`, `cours/pneumo/`…), `genindex.py`, `serve.py`, `diag.py`, `.gitignore`, `.github/workflows/deploy.yml`, `programme/` (un JSON par UE : les cours prévus au planning), `README.md` (tutoriel), `mes-stats.json` (suivi des réponses, local seulement, dans `.gitignore`) les fichiers d'instructions (`instructions-cours-v….md`, `instructions-QCMv….md`, `instructions-annales-v….md`, `instructions-programme-v….md`), `changelog-qcm.md` (journal des instructions QCM depuis la v2.0) et les scripts des conversations QCM (`controle_cours.py`, `controle_annales.py`, `index.py` : index compact des questions déjà faites, contre les doublons). Et `liens.py` + `liens.json` : liens cliquables entre cours (voir « Liens entre cours »).
Le site est statique, sans framework. Les données se chargent par `fetch` : il faut GitHub Pages ou, en local, `python3 serve.py` (pas `python3 -m http.server`, qui ne fabrique pas l'index, ni `file://`).

### Index et déploiement

- **Un seul mécanisme : l'index.** Un site statique ne peut pas lister un dossier ; `index.json` dit au site quels fichiers existent : tous les PDF de `cours/`, tous les JSON de `data/`, ceux de `programme/`, et la version de chaque cours. Sans lui, le site affiche une erreur (il n'y a plus de mode de secours ni de `themes.json`).
- **Déploiement automatique** : l'Action `.github/workflows/deploy.yml` installe `pypdf` puis lance `genindex.py` à chaque push sur `main`, puis déploie GitHub Pages (réglage Settings › Pages › Source : « GitHub Actions »). Un workflow placé ailleurs que dans `.github/workflows/` est ignoré par GitHub.
- **`index.json` n'est jamais dans le dépôt** (`.gitignore`) : il est toujours fabriqué à la demande, donc jamais périmé. En ligne, l'Action l'écrit dans le site publié à chaque push. En local, `python3 serve.py` (port 8000, ou `python3 serve.py 8080`) le fabrique à chaque chargement de la page sans rien écrire sur le disque, avec un cache des versions (seuls les PDF modifiés sont relus) et `Cache-Control: no-store`.
- `genindex.py` : `construire()` (les listes), `construire_tout(cache)` (listes + clé `versions` : chemin de chaque PDF de cours hors résumés → `"4.1"`, ou `null`), `avertissements()` (pypdf absent, PDF en double), `num()`, `version_pdf()`. Lancé seul, il écrit `index.json` (c'est ce que fait l'Action). `serve.py` et `diag.py` l'importent. Sans `pypdf` : avertissement et versions à `null`.
- **`diag.py`** (local, nécessite `pip install pypdf`) : une ligne par cours avec `Cours | v. cours | v. résumé | v. QCM | Avertissements`, puis les `id` de questions en double entre JSON. Avertissement si une version manque ou si résumé / QCM ≠ cours (« version majeure, renvois à revérifier » quand le premier chiffre diffère) ; aussi : aucun QCM, PDF introuvable ou en double, résumé sans cours, JSON illisible. Il parcourt `cours/` et `data/` directement, sans `index.json`.
- **Versions** : celle de référence est **la version du cours** (PDF) : métadonnée « Keywords » (ex. « prompt v4.1 »), sinon en-tête de la 1re page (« Version du prompt v4.1 »). Le JSON porte dans **`meta.version`** la version du cours dont le QCM est tiré (`"4.1"`, `"v4.1"` ou `"prompt v4.1"`), ignorée par le site. Comparaison numérique (4.10 > 4.9, 4.1 = 4.1.0).
- **Programme** : `programme/ueNN-….json` liste les cours prévus au planning d'une UE (une entrée par cours, pas par créneau). Fichiers produits par une conversation Claude à part, selon `instructions-programme-v1.2.md` (lecture du planning PDF, règles de regroupement, format). Pas dans `data/`, sinon le site les prendrait pour des QCM.
- **Poids des PDF** : depuis `instructions-cours-v6_3.md`, images en JPEG (qualité 85, 2000 px au plus), moins de 10 Mo par fichier. Les 23 PDF générés avant en PNG pleine résolution (jusqu'à 56 Mo) ont été recompressés le 02/12/2026 (299 → 61 Mo, script pikepdf + Pillow, contrôle texte / pages / métadonnées / rendu) : renvois et surlignages des QCM inchangés.
- **Suivi des réponses (local seulement)** : `serve.py` sert `/mes-stats` : GET renvoie `mes-stats.json` (ou `{"questions": {}}` s'il n'existe pas, 500 s'il est illisible, sans l'écraser) ; POST `{ "id de question": suivi, … }` remplace ces entrées (verrou, écriture dans `.tmp` puis `os.replace`). Sur GitHub Pages, `/mes-stats` répond 404 : le site n'enregistre rien et tire les questions au hasard comme avant. Format : `{ "version": 1, "questions": { "id": { "niveau": 2, "prochaine": "2026-12-08", "vue": 3, "ratee": 1, "derniere": "2026-12-05", "props": { "a": { "vue": 3, "oubliee": 1, "piege": 0 } } } } }`. Clé d'une proposition : son `id` (lettre), sinon `"t:" + texte` (JSON antérieurs à qcm v1.12), `"toutes-fausses"` pour la proposition ajoutée par le site.
- **Résumés** : `cours/…/X-resume.pdf` est le résumé du cours `X.pdf` (même nom + `-resume`, dossier libre). Ils figurent dans l'index mais **le site ne les utilise pas** pour l'instant.

### Cours v7 et liens entre cours (10/12/2026)

- **Format v7 des cours** (`instructions-cours-v7_0.md`) : fichier 2 avec plan cliquable, signets, bandeaux de parties, encadré « ★ L'essentiel » (Base, reformulé pour ne jamais contenir un extrait à surligner) en tête de chaque chapitre et « → Liens » en fin, passages [Non abordé cette année] en gris clair ; résumé avec une page « Carte du cours » en tête. **Pilote** : `cardio-biochim-marqueurs` (fichier 2 reconstruit depuis la v5.1 avec le texte à l'identique : les 72 extraits des QCM sont retrouvés ; JSON passé en `meta.version` 7.0 ; PDF 41 Mo → 7,7 Mo). Outils du pilote (`extraire.py`, `construire.py`, `carte.py`, `ajouts.py`) gardés hors du dépôt.
- **`liens.py`** (local, `pip install pymupdf`) : ajoute aux PDF de `cours/` des liens « Go to remote » (chemin relatif + page) et un soulignement bleu (annotation de titre `QuizzMed-lien`), sans toucher au texte : renvois QCM, versions et `diag.py` inchangés. Relançable : il retire d'abord ses liens (tous les liens GoToR) et recalcule les pages. Faits pour un lecteur PDF sur l'ordinateur (Acrobat, Aperçu…), pas pour le navigateur. Sans argument : tous les PDF ; sinon les noms donnés.
- **`liens.json`** : `notions` (termes reliés automatiquement, 1re occurrence par page, mot entier, hors PDF cible et hors page 1 ; « cherche » = texte de la page visée, page de plan évitée, absent = page 1) et `encadres` (texte précis d'un PDF → cible : lignes « → Liens », titres de la carte du résumé). La conversation « cours » v7 fournit les entrées à ajouter.

> Mettre ce fichier à jour à chaque évolution notable (fonctions ajoutées, règles de filtrage, format des données).

### Fichiers d'instructions et tutoriel (`README.md`)

- `instructions-cours-v7_0.md` : consignes de la conversation « cours » (diapositives + notes → résumé et fichier 2). `instructions-QCM-v2_3.md` : consignes de la conversation « QCM » d'un cours (fichier 2 → JSON de cours). `instructions-annales-v2_0.md` : consignes de la conversation « annales » (livret → `<thème>-annales.json`, une fois par UE). Depuis la v2.0, leur journal est dans `changelog-qcm.md` et non plus en fin de fichier (la 2e commande ci-dessous n'affiche donc rien pour eux) ; le nom `instructions-QCM-v2_3.md` a des majuscules, que la 1re commande (`[a-z]+`) ne voit pas. La version figure dans le nom du fichier et dans le « Journal des versions » en fin de fichier (aussi en 1re ligne pour le cours). **Le nom du fichier doit suivre sa 1re ligne** : à chaque modification, renommer le fichier et mettre le README à jour (un fichier `v6_0` contenant une v6.1, puis un README citant `v6_0` absent, ont déjà été trouvés).
- `README.md` est le tutoriel pour ajouter un cours : deux conversations Claude, puis dépôt des fichiers. Il cite les fichiers d'instructions **par leur nom complet, version comprise** (tableau « Ce qu'il faut », étapes 1 et 2, messages types).
- Le README contient deux schémas Mermaid (blocs ```` ```mermaid ````, affichés par GitHub) qui citent eux aussi les noms des fichiers d'instructions.
- **Vérification par Claude, à chaque conversation sur le dépôt** (juste après le clone) : lancer les deux commandes ci-dessous. Si un nom ou une version ne correspond pas, corriger `README.md` (texte, messages types, schémas, et le rappel « son numéro (v6.3, v1.15) ») et le livrer avec les autres fichiers. Même chose après tout changement qui touche l'ajout d'un cours (dossiers, déploiement, format des données). Rien d'automatique : ni `diag.py` ni l'Action ne font ce contrôle, c'est voulu.

```bash
for n in $(grep -oE 'instructions-[a-z]+-v[0-9._]*[0-9]\.md' README.md | sort -u); do [ -f "$n" ] || echo "README cite $n, absent du dépôt"; done
for f in instructions-*.md; do echo "$f : journal $(grep -oE '^- v?[0-9]+\.[0-9]+ \(' "$f" | grep -oE '[0-9]+\.[0-9]+' | sort -V | tail -1)"; done
```

  La 1re commande ne doit rien afficher. La 2e doit donner, pour chaque fichier, la version de son nom (dernière entrée du journal).
  Après une modification des schémas, vérifier leur syntaxe avec le paquet npm `mermaid` (fonction `parse`, sous jsdom).

---

## Règles de travail

- Claude ne peut pas pousser sur GitHub : il modifie les fichiers et les rend complets, l'utilisateur les remplace dans le dépôt.
- Partir de la version à jour : cloner le dépôt (`git clone --depth 1`) ou, à défaut, lire `script.js` en entier avant de le modifier.
- Le code est volontairement compact (une fonction par ligne ou presque, commentaires en français). Garder ce style.
- Modifier par remplacements ciblés avec des `assert` (la chaîne doit apparaître une seule fois) plutôt que réécrire le fichier.
- Après chaque changement : vérifier la syntaxe (`node -e "new Function(require('fs').readFileSync('script.js','utf8'))"`), puis tester dans un navigateur simulé (**jsdom**) sur les vraies données du dépôt (voir « Méthode de test »).
- À chaque livraison, **incrémenter `?v=N`** dans `index.html` (`style.css?v=` et `script.js?v=`), actuellement **38**, pour casser le cache.
- Ne rien implémenter qui n'a pas été demandé. En cas de choix de comportement, l'annoncer avant ou le dire clairement après.
- Messages à l'écran en français. L'interface doit rester utilisable sur téléphone (cibles tactiles d'au moins 44 px, thème clair et sombre via variables CSS).

## Format des données (`data/*.json`)

Chaque cours est un fichier de `data/` (tous sont chargés, par ordre alphabétique de chemin) :

```json
{
  "meta": {
    "theme": "Appareil respiratoire",
    "section": "Physiologie",
    "titre": "...",
    "description": "...",
    "version": "4.1",
    "cours": { "fichier": "xxx.pdf" }
  },
  "chapitres": [
    {
      "meta": { "titre": "...", "cours": { } },
      "questions": [
        {
          "id": "...",
          "type": "qcm",
          "source": {
            "type": "annale",
            "references": [ { "sujet": "...", "discipline": "...", "annee": "2023-2024", "qcm": 2 } ]
          },
          "question": "...",
          "cours": { "page": 1, "surligner": "texte à surligner dans le PDF" },
          "bonnes":    [ { "reponse": "...", "explication": "...", "annale": true } ],
          "mauvaises": [ { "reponse": "...", "explication": "...", "annale": true } ]
        }
      ]
    }
  ]
}
```

- `type` vaut `qcm` (choix multiple, défaut si absent) `qcu` (choix unique, au moins une bonne réponse), `qrp` (nombre de réponses précisé, comme à l'EDN : champ `nb_bonnes`, entier de 2 à 4, placé après `type`, au plus le nombre de bonnes réponses ; `bonnes` peut en lister davantage), ou l'un des deux types à **réponse écrite** (depuis qcm v1.14) : `qroc` (une seule réponse attendue dans `bonnes`) et `liste` (au moins 2 réponses attendues, toutes à donner, séparées par des virgules). Pour ces deux types, `mauvaises` est absent (ignoré s'il est là) et chaque réponse attendue peut avoir `synonymes` (liste de textes, juste après `reponse`) : autres formes justes ; tout autre type (dont un futur `qrpl`, QRP longue à 10-25 propositions, pas voulu pour l'instant) est ignoré avec un avertissement, de même qu'une QRP au `nb_bonnes` absent ou invalide. Ces types sont décrits dans `instructions-qcm-v1_15.md` (« Types de questions »). Pas de notation partielle x/n pour les QRP (choix volontaire, tout ou rien comme les autres).
- `definition` (depuis qcm v1.15, facultatif, juste après `mode`) : `true` sur une `qroc` ou une `liste` qui donne une définition et demande le terme. Filtre « Définitions seulement ». Sur un autre type, ou avec une autre valeur que `true` / `false` : ignoré avec un avertissement. Les instructions demandent une `qroc` de définition pour chaque terme défini explicitement par le cours.
- `mode` (champ de la question, facultatif) dit à quoi sert la question : `revision` (une notion clé d'un chapitre) ou `annale` (style des annales, plusieurs chapitres mêlés). Il distingue les questions générées façon annale (`source` `generee`, `mode` `annale`) des questions de révision. Décrit dans `instructions-qcm-v1_15.md` (« Deux modes de questions », obligatoire depuis la v1.10, placé après `nb_bonnes`, avant `source`) ; les JSON plus anciens le reçoivent à leur prochaine mise à jour. Absent : `annale` pour une annale, `revision` sinon (donc les questions « Non précisée » aussi). Une annale est toujours en mode `annale` : `mode` `revision` sur une annale, ou une valeur inconnue, donne un avertissement et la valeur par défaut.
- `source.type` vaut `annale` ou `generee` (les variantes « généré », « générée » sont reconnues). `references` n'existe que pour les annales.
- `meta.cours` d'un chapitre est facultatif : il remplace celui du fichier.
- **`fichier` est un simple nom de PDF, sans dossier.** Le site retrouve son chemin grâce à `index.json`, où que le PDF soit rangé dans `cours/`. Deux PDF de même nom dans deux dossiers : erreur affichée, pas de lien vers le cours. Un `fichier` contenant `/` est utilisé tel quel.
- **`id` des questions** (depuis qcm v1.13, « Identifiants des questions et des propositions ») : propre à la question, comme dans Anki, indépendant du nom du cours, du thème, de la section et du chapitre (qu'on peut changer sans perdre le suivi). Nouvelles questions : `"q-"` + 8 caractères aléatoires, attribués par le script de contrôle de la conversation QCM (Claude écrit `"id": ""`, le script remplit et réécrit le JSON ; il remplit aussi les lettres vides des propositions). Les 1463 questions existantes gardent leurs `id` `<nom de base>-NNN` pour toujours, même si le cours est renommé. Unicité entre fichiers : non vérifiable par la conversation, assurée par le hasard (36⁸ possibilités) ; un doublon est signalé par le site (avertissement au chargement, regroupé par fichiers) et par `diag.py` (liste à la fin).
- **`id` des propositions** (depuis qcm v1.12) : premier champ de chaque élément de `bonnes` / `mauvaises`, lettre minuscule unique dans la question, jamais affichée, sert au suivi. Gardé si le sens ne change pas, nouveau sinon, jamais réutilisé ; pour une mise à jour, l'ancien JSON est joint. Les JSON existants n'en ont pas encore (ils le recevront à leur prochaine mise à jour) : le site prend alors le texte comme clé.
- Hiérarchie affichée : **thème > section > cours (un fichier JSON) > chapitre**. Les fichiers ayant le même `theme` (puis la même `section`) sont regroupés.
- État des données réelles (10/12/2026) : plus aucun champ `source` dans les JSON de cours (sauf `adapt-physio-annales.json`) ; les annales sont dans les 4 fichiers `<thème>-annales.json` (cardio, pharmaco, resp, rein).
- Le champ `annale` sur chaque réponse existe dans les données, mais **l'interface ne l'utilise pas**. Ce choix est volontaire : l'affichage sur chaque proposition a été refusé, le tag sur la question suffit.

### Format v2.0 (qcm v2.0, 08/12/2026) et transition

- **JSON de cours v2.0** : plus de `mode`, de `source` ni de tags `annale` sur les propositions ; nouveau champ `niveau` (`facile`, `modere`, `difficile`, accents tolérés ; autre valeur : avertissement, ignorée). Depuis qcm v2.1 (10/12/2026), ce sont les étages d'une pyramide, affichés **Base / Consolidation / Expert** (`NIVS` dans `script.js`, valeurs du JSON inchangées) : Base = fondations, Consolidation = mécanismes et distinctions, Expert = croisements et pièges ; règle « une notion, un seul étage » ; renvoi au cours réduit à `"cours": { "surligner": "…" }` (plus de `page`). Les anciens JSON (avec `mode`, `source`, `annale`, `cours.page`) restent lus comme avant, à l'identique (vérifié : mêmes compteurs sur les données du dépôt).
- Une question **sans `source`** a l'origine `cours` (libellé « Cours ») : pas de pastille d'origine, comptée « Cours » dans le bilan « Par origine ». Cela vaut aussi pour `cardio-physio-mecahemo.json` (sans `source`), autrefois « Non précisée ».
- **Fichier d'annales** `data/<thème>-annales.json` : `{ meta: {theme, sujet, titre, description}, annales: [ { annee, session?, questions } ] }` (voir `instructions-annales-v2_0.md`). Reconnu à sa **structure** (clé `annales` en liste), pas à son nom : `adapt-physio-annales.json`, encore à l'ancien format (`chapitres`), est lu comme un JSON de cours. Rattaché au thème par `meta.theme` (sans thème : avertissement, thème à part), dans une section « Annales » placée en dernier ; un chapitre par sujet (« 2024-2025 · session 1 »), questions dans l'ordre du livret.
  - Origine `annale`, une référence par question : `{ sujet: meta.sujet, annee, session, discipline, numero }`, affichée « Cardiologie 2024-2025 session 1 Sémiologie n° 5 ». Le filtre d'années et « favoriser » s'appliquent. Comme chaque année a sa copie, le nombre de fois où une question est tombée compte les copies d'un même énoncé dans le fichier (`q.times`, comparaison `wLoose` ; `nref(q)`).
  - `"corrigee": false` : jamais proposées ; listées sur la ligne du sujet (« À corriger, pas encore proposée : Sémiologie n° 5, … ») et comptées « n à corriger » sur les lignes au-dessus.
  - Aucun renvoi au cours (`cours` null) ; les chapitres d'annales (`c.ann` = titre du fichier) n'empêchent pas le bouton « 📖 Cours » d'un thème (`courseOf` les ignore).
  - Repris tel quel (`q.telQuel`) : toute question d'annale non `ouverte`. Ancien format : origine annale et tous les items `"annale": true`.
  - Informatifs, ignorés : `ajoutee` (proposition), `ouverte` (sauf pour `telQuel`), `discipline_deduite`, `verifie_web`, `a_verifier`.
- **Conversion des données** : l'appareil cardio-vasculaire (15 JSON de cours + `cardio-annales.json`) est au format v2.0 depuis le 08/12/2026 ; les autres thèmes restent à l'ancien format (lus quand même). Méthode : les annales des anciens JSON, souvent fusionnées sur plusieurs années, sont redécoupées en une copie par sujet en rapprochant chaque item du livret (lettre du livret = id de la proposition) ; 16 annales présentes dans 2 JSON de cours ne gardent qu'un id (le suivi de l'autre est reporté) ; seules les questions déjà corrigées sont dans le fichier d'annales (226 sur environ 330 du livret UE19), le reste est à extraire. `mes-stats.json` : clés « t:texte » remplacées par les lettres pour la cardio.
- **Refonte générale (10/12/2026, qcm v2.3)** : tous les JSON de cours sont au format v2.3 (seul `adapt-physio-annales.json`, UE libre sans PDF, reste à l'ancien format, volontairement). Étages revus (Base / Consolidation / Expert, « une notion, un seul étage »), qcm de Base transformés en qroc / listes / ouvertes quand ils s'y prêtaient, doublons fusionnés ou supprimés (dans un cours et entre cours d'un même thème : rappels de physiologie retirés des cours de pharmaco histamine et sérotonine, bases de l'ECG retirées de la syncope…). 1335 questions de cours (Base 324, Consolidation 904, Expert 107). Déjà faits avant et non retouchés : `cardio-mednuc-applications`, `cardio-biochim-marqueurs`, `cardio-physio-ecg` ; `sna-pharmaco-sympa` presque pas touché.
  - Nouveaux fichiers d'annales construits depuis les annales des anciens JSON, sans livret : `resp-annales.json` (UE13, 220 questions, 10 sujets) et `rein-annales.json` (UE17, 27 questions). Pas de session (inconnue) ; questions rangées par numéro. Les items `hors_cours` / `a_verifier` sont devenus `a_verifier` (230 items à vérifier dans `resp-annales.json`, aucun n'a été vérifié sur le web) ; les propositions ajoutées par Claude aux QCM d'histo-embryo (76) ont été retirées. Pour l'UE17, les 3 cours de biochimie numérotent chacun leurs annales 1-2-3 : disciplines distinguées en « Biochimie (fonction rénale) », « Biochimie (eau et électrolytes) », « Biochimie (surrénale et SRAA) ». L'annale de `sna-physio-ortho-para` était déjà dans `pharmaco-annales.json` (autre id) : supprimée du cours.
  - `rein-bioch-fonction.json` renommé `rein-biochimie-fonctionrenale.json` (nom du PDF). `meta.version` mis à la version du PDF après recalage des extraits : `cardio-anat-coeur` et `cardio-pharmaco-aht` 4.3 → 6.3, `rein-physio-renale` 6.0 → 6.2, rein biochimie 6.2 → 6.3, `cardio-pharmaco-ic` (absente) → 6.1. `cardio-physio-mecahemo` reste sans version (le PDF n'en porte pas) : seul JSON où `controle_cours.py` signale une erreur.
  - Propositions des anciens JSON (respi, rein, uro, SNA) : lettres attribuées dans l'ordre bonnes puis mauvaises ; le suivi local `t:texte` de ces cours n'est pas repris.
- **Suivi** : inchangé, les ids restent la clé ; les annales reprises des anciens JSON gardent leurs ids. Tant qu'une annale est à la fois dans un ancien JSON de cours et dans le fichier d'annales, le site signale l'id en double.

## Architecture de `script.js` (par ordre du fichier)

- **Chargement et normalisation** : `getJSON(chemin, facultatif)`, `pdfPath` (nom de PDF → chemin via l'index `pdfByName`, avertissements dans `pathWarns`), `ans`, `asCours` / `coursOf`, `parseSource` (normalise la clé d'origine : `annale`, `genere`, `inconnue` ou autre ; remplit l'ensemble des années et les libellés), `clean`, `parseFile` (chaque chapitre porte `fichier` = son PDF), `groupFiles`, `init` (charge `index.json`, obligatoire, puis les programmes et tous les JSON de `data/` ; signale les `id` de questions en double ; puis `loadStats`).
- **Filtres** : `passBy(q, skip)` applique les niveaux (`nivOn` : ensemble des niveaux cochés parmi `facile`, `modere`, `difficile`, plusieurs possibles, vide = tous ; clé `niv`, champ `q.niv` rempli par `parseNiv` ; des niveaux choisis écartent les questions sans niveau), les disciplines décochées (`discOff`, clé `disc`, `discOk` : ne touche que les questions d'annales, champ `q.disc`), « Définitions seulement » (`defOnly`, clé `def`, champ `q.def`), le type d'entraînement (`modeFilter` : `all`, `revision`, `annale` ; champ `q.mode` rempli par `parseMode`) et les années décochées (`yearsOff`). L'argument `skip` ignore un filtre, ce qui sert à compter les choix de chaque filtre. `pass`, `qlist(c)`, `qcount(cs)` et `filtersOn()` en dérivent.
  - **Règle des années** : elle ne s'applique qu'aux questions qui ont des références. Une annale reste si au moins une de ses références tombe dans une année cochée. Les questions sans référence (générées, non précisées) ne sont jamais touchées.
- **Programme** : `parseProg`, `progState` (calcule `ok` et `manque` pour chaque cours), `renderProg` (tableau Matière | Cours | État, un `tbody` par UE, matière en `rowspan`), `openProg` / `closeProg` (volet `#prog` à gauche, fond `#progbg`, fermeture par ×, clic sur le fond ou Échap), `showProgBtn` (bouton `#progbtn` sur l'accueil seulement, caché pendant le quiz et sans programme).
  - **Règle d'état** : ✓ « à jour » si `fichiers` n'est pas vide et que chaque PDF cité est rattaché à un chapitre chargé (donc présent dans `cours/` avec un QCM). Sinon ✗. Les versions ne comptent pas.
  - Colonnes « v. cours » (version du PDF, prise dans `index.json` › `versions`, map `pdfVer`) et « v. QCM » (`meta.version` du JSON, gardée sur chaque chapitre dans `version`), une sous-ligne par PDF quand un cours en a plusieurs. « — » absent, « v? » non indiquée, « ⚠ » si QCM ≠ cours (comparaison `vnum` / `veq` comme `diag.py`, 4.1 = 4.1.0 ; info-bulle « version majeure » si le 1er chiffre diffère). La version n'entre pas dans la règle ✓ / ✗.
- **Suivi façon Anki** (section placée avant l'accueil) : niveaux `LEVELS` J0 J1 J3 J7 J15 J30 (`DAYS` 0 1 3 7 15 30 jours ; J0 = jamais vue). `record(q)` à la validation : bonne réponse → niveau suivant (J0 → J3, comme J1), erreur → niveau précédent, J1 au plus bas ; `prochaine` = aujourd'hui + `DAYS[niveau]` ; **révisée en avance** (date pas encore atteinte) : une erreur compte, une réussite ne change ni niveau ni date (note « Révisée en avance : niveau J3 inchangé, retour prévu le 8 décembre », `frDate`) ; oublis (bonne non cochée) et pièges (mauvaise cochée) par proposition ; `saveStats` envoie l'entrée (erreur affichée dans `#statwarn`). `loadStats` dans `init`. `lvl`, `isDue` (jamais vue ou date atteinte), `isReview` (déjà vue et due). `srsPick` (tirage quand le suivi est actif) : questions dues triées par `RANK` (J1, puis J0, puis J3, J7…), puis les autres par date de retour ; `REEVAL` = 20 % du QCM (à partir de 4 questions) pris parmi les questions d'un niveau au-dessus de tout le reste, pour les réévaluer ; ordre final mélangé ; `favor` reste actif dans chaque niveau. Volet `#stat` à droite (`renderStats`, `openStats` / `closeStats`, fond `#statbg`, Échap) : Thème › section › cours › chapitre, colonnes Total, À revoir, J0…J30 (cachées sous 560 px, barre de couleurs `lvbar` gardée), thèmes, sections et cours repliés au départ et dépliables un par un (`openSt`, fonction `tog` de `renderStats`), compteurs selon les filtres actifs ; bordure gauche de chaque ligne à la couleur du **niveau moyen** de ses questions (`lvCounts().avg`, moyenne des indices arrondie en dessous). `showStatBtn` : bouton `#statbtn` « 📊 Suivi des révisions · N à revoir · M nouvelles », sur l'accueil et seulement si le suivi est actif. Bouton `#known` « ⏫ Je la connais » (`know`, à côté de « Passer », seulement si le suivi est actif et avant validation ; désactivé à J30) : sans répondre, la question monte d’un niveau (J0 → J3 comme une réussite, même révisée en avance), `prochaine` recalculée, `vue` / `ratee` / `props` inchangés ; puis question suivante. Champ `q.known` = [avant, après] : case de navigation `.sq.known` (contour turquoise), propositions verrouillées sans correction, note « ⏫ Marquée connue… », exclue de `nextTarget`, hors score (« Score : x / total moins les connues », « n question(s) marquée(s) connue(s), hors score »), comptée dans « montée(s) » du bilan de suivi. Pas d’annulation. Pendant le quiz : pastille de niveau dans `#qsrc`, « Niveau J1 → J3 : la question revient dans 3 jours » après validation ; bilan « Suivi : n montée(s), n redescendue(s) ». Couleurs `--l0`…`--l5` : J0 rouge, J1 orange, J3 jaune, J7 vert clair, J15 vert, J30 vert foncé (classes `.l0`…`.l5` → `--lc`).
- **Accueil** : `row`, `renderTree`, `chipGroups`, `renderPanel`, `renderSrc` (boutons de type d'entraînement `#moderow`, case « Définitions seulement » `#defrow` / `#defonly` / `#defcnt`, visible seulement si des questions sont marquées, cases d'années, visibilité du bloc `#annset`), `updateStart`, `courseOf` (le PDF d'un groupe, seulement s'il est unique et couvre tous ses chapitres ; sinon pas de bouton « 📖 Cours »).
- **Réponses écrites** (`qroc`, `liste`, section avant `parseSource`) : `WRITTEN` / `written(t)`, `wStrict` (minuscules, NFC, œ → oe, ponctuation finale, espaces, tirets et apostrophes retirés), `wLoose` (idem sans accents), `wSplit` (liste : découpe sur `,` `;` et retour à la ligne), `wMatch(items, opts)` (doublons de saisie ignorés ; chaque réponse attendue prend au plus une saisie, d'abord par `wStrict`, puis par `wLoose` → `acc` vrai = acceptée avec avertissement d'accents ; renvoie `items`, `hit`, `acc`, `extra`). `build` renvoie toutes les réponses attendues en `opts` (champ `forms` = réponse + synonymes), `n` = leur nombre. `show` : consigne `#qhint` selon le type, `showWritten` (champ `#win` classe `win`, Entrée valide, focus sauf sur téléphone ; après validation : une ligne `div.opt` par réponse attendue, « ✓ Trouvée » / « ✗ Oubliée » (« ✗ Réponse attendue » en qroc) + explication + avertissement `.wwarn` « tu as écrit … on écrit … », puis une ligne rouge par saisie en trop). `validate` : juste si tout est trouvé et rien en trop (tout ou rien, choix voulu) ; `q.sel` = trouvée ou non, donc le suivi compte les oublis par réponse attendue (jamais de piège). Bilan : « 3 / 4 trouvées, 1 en trop. » et « ⚠ Attention aux accents. ».
- **Tirage des propositions** (`build`) : en `qcm` sans aucune bonne réponse dans le fichier (QCM d'annale tout faux), 4 items au plus (au-delà, un item tiré au hasard n'est pas affiché) puis « Toutes les réponses précédentes sont fausses » ajoutée en dernier (vraie) : 5 propositions maximum dans tous les cas. Un item « toutes fausses » d'une annale n'est jamais gardé dans le JSON ; s'il était faux, il n'apparaît pas sur le site (choix accepté). Sinon, nombre de bonnes réponses tiré au hasard (entre 0 et le nombre de bonnes, il n'est plus réglable) ; s'il vaut 0, la dernière proposition devient cette phrase (vraie), sinon elle apparaît comme piège (fausse) avec la probabilité `NONE_PROB` = 1/15, à la place d'une mauvaise, **sauf** pour un QCM d'annale repris tel quel (`telQuel` : source annale et tous les items `"annale": true`), dont tous les items restent affichés. En `qcu` : toujours exactement une bonne réponse, jamais cette proposition. Le nombre de propositions est fixé à `PROPS` = 5 (toutes s'il y en a moins), il n'est plus réglable. En `qrp` : `nb_bonnes` bonnes réponses tirées au hasard parmi `bonnes`, complétées par des mauvaises, jamais cette proposition ; pastille « QRP » dans `#qsrc` (le nombre est déjà à la fin de l'énoncé, info-bulle seulement), et `qrpLimit(n)` grise les autres cases (classe `.full`) dès que N sont cochées. L'affichage reste en cases à cocher.
- **Annales** : `parseAnnales` (après `parseFile`), `clean(list, where, warns, def, ann)` (ann : `{sujet, annee, session}`). « Refaire un sujet » : bouton « 📝 Sujet » (classe `play crs`, à la place de « 📖 Cours ») sur chaque ligne de sujet, `launchSujet(c)` → `whole` = le sujet ; `start` prend alors `sujetQs(c)` (toutes les questions corrigées, dans l'ordre, seul le filtre des disciplines s'applique, ni tirage ni limite de nombre) et `build(q, true)` garde l'ordre du livret pour un QCM repris tel quel (tri par lettre d'id, « toutes fausses » en dernier). Titre « Sujet d'annales : <titre> · <sujet> ». « Refaire un QCM » refait le même sujet ; `launch` remet `whole` à null. Filtre « Disciplines » (`#dsbox`, `#dslist`, `#dsall`, `#dsnone`, dans `#annset`), boutons de niveau `#nivrow` à choix multiple (`btnGroup(box, list, on, cnt, pick)`, partagé avec `#moderow` qui reste à choix unique ; « Tous niveaux » vide la sélection, cocher les 3 revient à « Tous niveaux »), pastille de niveau `.badge.niv` dans `#qsrc`.
- **Lancement** : `launch`, `start` (tirage via `shuffle`, ou `wshuffle` pondéré 1 + 2 × nombre de références si `favor`), `build`, `quizLabel` et `filterLabel` (titre du quiz).
- **Quiz** : `renderNav`, `show`, `renderSource` (pastille d'origine et références), `validate`, `next`, `finish` (score, bilan « Par origine » dans `#bysrc`, questions ratées).
- **Volet cours (PDF)** : pdf.js chargé à la demande ; `openCourse` (pendant le quiz), `openCourseMenu` (depuis l'accueil, plein écran, indicateur `cmenu`, fermeture par × ou Échap), `placeCourse` (déplace `#course` entre `main` et `.qlayout`), `closeCourse`, `setBig`, `zoomBy`, `showPage`, surlignage via `matchSpans`. **Recherche du passage** (depuis v2.0) : `openCourse` appelle `showPage(null)`, qui cherche `surligner` dans tout le PDF (`findPage` : la `page` d'un ancien JSON d'abord, puis toutes les pages dans l'ordre ; même normalisation `matchSpans`) ; textes des pages en cache (`pageTexts`), résultat en cache (`termPage`, 0 = introuvable) ; introuvable : page indiquée par un ancien JSON, sinon page 1, sans message. Bouton « Voir dans le cours » sans numéro de page. `cv.hint`, `cv.found`.

## Fonctions déjà en place (ne pas les redemander)

- Pastille d'origine et références d'annales sur chaque question.
- Boutons « Tout / Réviser le cours / Entraînement annales » (champ `mode`, avec compteurs ; cachés si toutes les questions ont le même mode). Il n'y a plus de menu « Origine des questions » (redondant). Le filtre « Tombée au moins … fois » a été retiré le 08/12/2026 (inutilisé) : ne pas le remettre. Le réglage « Bonnes réponses au maximum » a aussi été retiré (5 propositions fixes).
- Filtres d'annales : cases à cocher par année avec « Toutes / Aucune ».
- Case « Favoriser les questions les plus souvent tombées » (tirage pondéré).
- Bilan par origine en fin de quiz (score annale / généré).
- Bouton « 📖 Cours » dès l'accueil, qui ouvre le PDF en plein écran.
- Message « Aucun QCM ne correspond à ces filtres » quand les filtres ne laissent rien.
- Volet « 📋 Programme des cours » (bouton sur l'accueil) : tableau des cours prévus par UE avec versions du cours et du QCM, ✓ / ✗ et le total « k / n à jour ».
- Suivi des réponses en local (`mes-stats.json` via `serve.py`) avec niveaux façon Anki, répétition espacée au tirage et volet « 📊 Suivi des révisions ». Pas encore affichés : les oublis / pièges par proposition (enregistrés mais pas montrés).
- Bouton « ⏫ Je la connais » pendant le quiz (suivi actif) : la question monte d’un niveau sans y répondre. Depuis le 10/12/2026, aussi **après réponse** (une fois) : la question monte d’un niveau depuis celui que la réponse lui a donné (ex. ratée J3 → J1, poussée J1 → J3), on reste sur la question, note « ⏫ Poussée au niveau suivant… », `q.pushed` = [avant, après] ; `vue`, `ratee`, `props` et le score gardent la réponse donnée ; le bilan de suivi compte le niveau final.
- Questions ouvertes `ouverte` (qcm v2.2) : réponse de tête ou écrite dans `#wopen` (non corrigée, gardée dans `q.typed`), bouton « Voir la réponse » (`#valid` change de libellé, `q.revealed`), puis points clés (`bonnes`) à cocher soi-même ; juste si tous cochés, point non coché = « oubliée » dans le suivi ; bilan « k / n points clés » (`isOpen`, `showOpen`, `textarea.wopen`). Ne pas confondre avec le champ `"ouverte": true` des fichiers d'annales (question d'annale sans propositions officielles complètes), sans rapport.
- Questions à réponse écrite `qroc` et `liste` (majuscules, espaces, tirets ignorés ; accents tolérés avec avertissement ; synonymes ; tout ou rien avec détail trouvées / oubliées / en trop). Pas de tolérance aux fautes de frappe ni aux articles (« le pancréas » est refusé) : choix fait le 05/12/2026.
- Case « Définitions seulement » (réponses écrites marquées `"definition": true`), avec compteur ; « définitions » dans le titre du quiz.
- Niveau des questions : pastille pendant le quiz, boutons « Tous niveaux / Base / Consolidation / Expert » à choix multiple (ex. base + consolidation) avec compteurs (cachés si aucune question n'a de niveau), niveau dans le titre du quiz.
- Fichiers d'annales : section « Annales » du thème, un chapitre par sujet, « 📝 Sujet » pour refaire un sujet en entier dans l'ordre, filtre par discipline, questions à corriger listées à part, pas de lien vers le cours.
- Renvoi au cours par recherche du passage dans tout le PDF.
- Les compteurs de tous les menus, de l'arbre, du bouton « Lancer le QCM » et des boutons « ▶ Lancer » tiennent compte des filtres actifs.

## Méthode de test (jsdom)

```bash
mkdir t && cd t
npm i jsdom
cp ../index.html ../script.js ../style.css .   # un par un, /bin/sh ne développe pas {a,b}
cp -r ../data ../cours ../programme ../genindex.py .
python3 genindex.py
```

`run.js` :

```js
const {JSDOM}=require("jsdom"),fs=require("fs");
const html=fs.readFileSync("index.html","utf8").replace(/<script src.*<\/script>/,"").replace(/<link.*>/,"");
const w=new JSDOM(html,{runScripts:"outside-only",pretendToBeVisual:true}).window;
w.fetch=async(n,o)=>n==="mes-stats"?{ok:false,status:404}:fs.existsSync(n)?{ok:true,json:async()=>JSON.parse(fs.readFileSync(n,"utf8"))}:{ok:false,status:404};   // un fichier absent doit renvoyer 404, pas planter ; « mes-stats » en 404 = site en ligne (pour tester le suivi, renvoyer {questions:{…}} au GET et accepter le POST : attention, le GET passe aussi un 2e argument {cache:"no-store"}, tester o.method)
w.matchMedia=()=>({matches:true});
w.eval(fs.readFileSync("script.js","utf8"));
const $=id=>w.document.getElementById(id);
setTimeout(()=>{
  $("selall").click();
  console.log($("selinfo").textContent);
  // simuler ensuite : #progbtn (puis lire #progbody tbody tr), #moderow button, #yrlist input (puis onchange), #yrnone, #start, #finish, .crs
  // et afficher #selinfo, les options des menus, #curtheme, #bysrc
},400);
```

## Pièges connus

- Pour tester la recherche du passage hors navigateur : `npm i pdfjs-dist@3.11.174`, puis `require("pdfjs-dist/legacy/build/pdf.js")` comme `window.pdfjsLib` ; neutraliser le rendu (`render:()=>({promise:Promise.resolve()})`), sinon pdf.js fait planter node dans jsdom. Une fonction du script se lit par `w.findPage`, une variable `let` seulement par une fonction exposée dans le même `eval` (`window.__cv=()=>cv`).

- Pour tester à travers le vrai `serve.py`, le lancer depuis un script Python (`subprocess.Popen`, puis `kill`) et faire `w.fetch=n=>fetch("http://localhost:PORT/"+n)`. Ne pas utiliser `pkill -f serve.py` dans bash : la commande se tue elle-même.

- Les IDs HTML utilisés par le script (`#moderow`, `#known`, `#annset`, `#statbtn`, `#stat`, `#statbg`, `#statbody`, `#stattip`, `#statclose`, `#statwarn`, `#yrlist`, `#yrall`, `#yrnone`, `#favor`, `#bysrc`, `#qsrc`, `#course`, etc.) doivent exister dans `index.html`, sinon `$()` renvoie `null` et le script plante.
- Dans la grille mobile de `.item`, la règle `.crs` (bouton cours) doit rester déclarée **après** `.play` dans le CSS, car les deux partagent la classe de base.
- Dans le JSON, échapper les guillemets doubles à l'intérieur des textes.
- `/bin/sh` ne développe pas `{a,b}` : copier les fichiers un par un.
- Pour lire une variable `let` du script dans jsdom (ex. `themes`), l'exposer : `w.eval(script+"\nwindow.__t=()=>themes;")`.
- Les noms des fichiers d'instructions n'ont pas la même forme (`cours-v7_0` et `QCM-v2_3` avec tiret bas, `programme-v1.2` avec point) : recopier le nom exact dans le README.
- Si le site en ligne ne voit pas un nouveau PDF ou cours : vérifier que l'Action « Déploiement » a réussi (onglet Actions).
