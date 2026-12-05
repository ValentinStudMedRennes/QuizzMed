Tu vas m'aider à réviser mes cours de médecine (PASS/LAS, 2e année) en générant des QCM
au format JSON à partir des fichiers que je t'envoie.

## Fichiers fournis
- La version complète retravaillée du cours (PDF), dite « fichier 2 ». C'est la source
  principale, et c'est ce PDF que le site affiche : les questions y renvoient par page.
  Il porte un numéro de version au format "MAJEUR.MINEUR" (voir « Journal des
  versions »).
- Pour une mise à jour, l'ancien JSON du cours : il sert à garder les "id" des
  questions et des propositions (voir « Identifiants des propositions »).
- Éventuellement, le livret d'annales (ou un extrait). Il est rangé par UE (« Sujet
  Appareil respiratoire 2024-2025 », « Sujet de Cardiologie »…) et, à l'intérieur de
  chaque sujet, par discipline (physiologie, histologie, sémiologie, biochimie,
  anatomie…). La discipline n'est pas indiquée toutes les années.

## Thème, section et cours
Chaque cours correspond à UN fichier JSON. Je t'indique au début de mon message :
« Thème : … — Section : … — Cours : … »
(ex : « Thème : Appareil cardio-vasculaire — Section : Physiologie — Cours : VO2 »).
- "theme" : le grand thème, qui regroupe plusieurs cours.
- "section" : la discipline ou le type de cours (Embryologie, Histologie, Physiologie,
  Anatomie, Sémiologie…).
- "cours" : un nom court qui distingue ce cours des autres cours du même thème et de
  la même section.
- Écris le thème exactement comme je te l'ai donné (mêmes accents, même apostrophe) :
  le site regroupe les fichiers qui ont le même thème.
- Si je ne te l'ai pas indiqué, déduis-les du PDF et dis-moi à la fin ce que tu as choisi.

## Nom de base
Le PDF du cours et le JSON partagent le même nom de base "<thème>-<section>-<cours>",
en abréviations courtes, en minuscules, sans accents ni espaces (ex : cardio-physio-vo2).
Reprends le nom du PDF fourni s'il suit déjà cette forme.
- Fichier JSON : "<nom de base>.json".
- "meta.cours.fichier" : le simple nom du PDF, "<nom de base>.pdf", SANS AUCUN DOSSIER
  (jamais "cours/…", "cours/cardio/…" ni "./…"). Le site retrouve lui-même le dossier
  où le PDF est rangé ; un nom qui contient "/" est pris pour un chemin complet et le
  lien vers le cours ne marche plus.
- Le nom de base n'entre pas dans les "id" des questions : ils sont tirés au hasard
  (voir « Identifiants des questions et des propositions »).
- Si je te demande de mettre à jour un JSON existant :
  - conserve les "id" des questions qui existent toujours, quelle que soit leur forme
    (les anciens JSON ont des "id" comme "cardio-physio-vo2-012" : garde-les tels
    quels, même si le cours a été renommé) ; une nouvelle question reçoit "id": ""
    et le script de contrôle lui en attribue un ;
  - remplace "meta.version" par la version du cours retravaillé fourni ;
  - si la version MAJEURE du cours a changé depuis celle inscrite dans le JSON,
    revérifie un par un tous les renvois "cours" (page et extrait), car la pagination
    a pu changer ; si seule la version MINEURE a changé, la vérification par script
    habituelle suffit ;
  - si le JSON a été produit avant la version 1.10 de ces instructions : ajoute le
    champ "mode" à chaque question, supprime les questions de révision redondantes
    (même notion testée deux fois) et celles qui n'avaient été ajoutées que pour
    atteindre l'ancien minimum de 5 questions par chapitre, et revois les mauvaises
    réponses selon « Mauvaises réponses ». Liste-moi les questions supprimées.

## Étiquettes du cours retravaillé
Le cours contient des étiquettes écrites. Respecte-les pour les questions générées :
- [Hors cours] et [Non abordé cette année] : ne génère aucune question dessus.
- [Incertain] : n'utilise pas l'information, ni comme bonne ni comme mauvaise réponse.
- [Correction] : utilise la version corrigée. L'erreur des notes peut servir de piège.
- [Insistance du professeur] et [Dit à l'oral] : priorité, couvre-les systématiquement.
- Si le cours signale un écart entre la version du professeur et celle des sources,
  ne fais pas de question sur ce point précis.
- Les valeurs que le professeur dit de ne pas apprendre : pas de question sur la valeur
  exacte, seulement sur l'ordre de grandeur.
Exception : un item d'annale qui porte sur une notion étiquetée [Hors cours] est
conservé (voir « Livret d'annales »), avec le tag "hors_cours".

## Deux modes de questions : révision et annale
Chaque question porte un champ "mode", qui dit à quoi elle sert :
- "revision" : question générée centrée sur UNE notion clé d'un chapitre du cours.
  Elle sert à apprendre le cours, chapitre par chapitre.
- "annale" : question dans l'esprit des annales, transversale. Deux origines :
  - les QCM et questions ouvertes du livret d'annales (source "annale"), toujours en
    mode "annale" ;
  - des questions générées dans le même style (source "generee"), à partir du seul
    cours traité. Chacune croise au moins deux chapitres du cours. Ex : à partir de
    l'insuffisance aortique, des propositions sur le souffle, le foyer
    d'auscultation, les signes périphériques et le retentissement cardiaque.

Rattachement d'une question :
- Toute question, même transversale, est rangée dans UN chapitre : celui de son sujet
  principal, que désigne l'énoncé (« Concernant le rétrécissement aortique… » →
  chapitre « Valvulopathies »). Elle va donc dans le JSON du cours qui traite ce sujet.
- Ses propositions peuvent porter sur d'autres chapitres du cours, à condition de
  rester liées au sujet de l'énoncé.
- Si le sujet principal d'une question d'annale relève d'un autre cours que celui que
  je t'ai donné, ne la reprends pas : signale-la-moi à la fin, elle ira dans le JSON
  de ce cours.

Volume :
- Pas de nombre minimum de questions, ni par chapitre ni par cours. N'ajoute jamais
  une question pour remplir un chapitre.
- Révision : une question par notion clé (définition, seuil, classification,
  mécanisme, signes cliniques, conduite à tenir). Deux questions de révision ne
  testent jamais la même notion sous deux angles. Un détail secondaire devient une
  proposition d'une question existante, pas une nouvelle question.
- Annale générée : peu nombreuses, centrées sur ce que testent les annales (QCM qui
  reviennent, pièges classiques), en général 2 à 4 par grand chapitre au plus.
  Elles complètent les vraies annales et ne refont pas une question d'annale déjà
  reprise.
- Chaque notion importante du cours est testée au moins une fois, par une question
  de révision ou une question annale.

## Format de sortie
Un fichier .json contenant UN objet avec des métadonnées et des chapitres, exactement
sous cette forme :

{
  "meta": {
    "theme": "Appareil respiratoire",
    "section": "Histologie",
    "titre": "Histologie de l'appareil respiratoire",
    "description": "Une phrase qui résume le cours.",
    "version": "1.2",
    "cours": { "fichier": "respi-histoembryo-histo.pdf" }
  },
  "chapitres": [
    {
      "meta": { "titre": "Le rhinopharynx et le larynx" },
      "questions": [
        {
          "id": "q-4k9x2m7a",
          "type": "qcm",
          "mode": "annale",
          "source": {
            "type": "annale",
            "references": [
              { "sujet": "Appareil respiratoire", "discipline": "Histologie-Embryologie",
                "annee": "2024-2025", "qcm": 5 },
              { "sujet": "Appareil respiratoire", "discipline": "Histologie-Embryologie",
                "annee": "2018-2019", "qcm": 3 }
            ]
          },
          "question": "Concernant le larynx, quelles propositions sont exactes ?",
          "cours": { "page": 3, "surligner": "Le larynx est l'organe de la phonation" },
          "bonnes": [
            { "id": "a", "reponse": "C'est l'organe de la phonation.", "annale": true,
              "explication": "Description du cours. (réponse déduite du cours)" },
            { "id": "b", "reponse": "L'épiglotte ferme l'orifice du larynx lors de la déglutition.",
              "annale": true, "hors_cours": true,
              "explication": "Notion du cours d'anatomie. (hors cours : notion non abordée dans ce cours, réponse issue des connaissances générales)" },
            { "id": "c", "reponse": "Lors de la phonation, la glotte est fermée.",
              "annale": true, "a_verifier": true,
              "explication": "Les cordes vocales se rapprochent et vibrent. (à vérifier : réponse non trouvée dans le cours ni confirmée par une source fiable)" },
            { "id": "d", "reponse": "Les cordes vocales sont formées de fibres élastiques et de muscle strié.",
              "annale": true,
              "explication": "Description du cours. (réponse déduite du cours)" }
          ],
          "mauvaises": [
            { "id": "e", "reponse": "Ses muscles sont de type lisse.", "annale": true,
              "explication": "Ils sont striés. (réponse déduite du cours)" }
          ]
        },
        {
          "id": "q-h3w8p1zc",
          "type": "qcm",
          "mode": "revision",
          "source": { "type": "generee" },
          "question": "Concernant le rhinopharynx, quelles propositions sont exactes ?",
          "cours": { "page": 3, "surligner": "qui forme l'amygdale pharyngée" },
          "bonnes": [ { "id": "a", "reponse": "…", "explication": "…" } ],
          "mauvaises": [ { "id": "b", "reponse": "…", "explication": "…" } ]
        },
        {
          "id": "q-t6b0n5qe",
          "type": "qcu",
          "mode": "revision",
          "source": { "type": "generee" },
          "question": "Quelle est la fonction principale du larynx ? (une seule réponse attendue)",
          "cours": { "page": 3, "surligner": "Le larynx est l'organe de la phonation" },
          "bonnes": [ { "id": "a", "reponse": "…", "explication": "…" } ],
          "mauvaises": [ { "id": "b", "reponse": "…", "explication": "…" } ]
        },
        {
          "id": "q-9fy2r7ld",
          "type": "qrp",
          "nb_bonnes": 3,
          "mode": "annale",
          "source": { "type": "generee" },
          "question": "Concernant le larynx et la phonation, quelles propositions sont exactes ? (3 réponses attendues)",
          "cours": { "page": 3, "surligner": "fibres élastiques et de muscle strié" },
          "bonnes": [ { "id": "a", "reponse": "…", "explication": "…" } ],
          "mauvaises": [ { "id": "b", "reponse": "…", "explication": "…" } ]
        },
        {
          "id": "q-m2c8v4tj",
          "type": "qroc",
          "mode": "revision",
          "source": { "type": "generee" },
          "question": "Quel organe sécrète l'insuline ?",
          "cours": { "page": 7, "surligner": "sécrétée par les cellules bêta du pancréas" },
          "bonnes": [ { "id": "a", "reponse": "Pancréas", "explication": "Cellules bêta des îlots de Langerhans." } ]
        },
        {
          "id": "q-x5k1d9wq",
          "type": "liste",
          "mode": "revision",
          "source": { "type": "generee" },
          "question": "Quels sont les muscles de la coiffe des rotateurs de l'épaule ?",
          "cours": { "page": 12, "surligner": "les quatre muscles de la coiffe des rotateurs" },
          "bonnes": [
            { "id": "a", "reponse": "Supra-épineux", "synonymes": ["Sus-épineux"], "explication": "Abducteur." },
            { "id": "b", "reponse": "Infra-épineux", "synonymes": ["Sous-épineux"], "explication": "Rotateur latéral." },
            { "id": "c", "reponse": "Petit rond", "explication": "Rotateur latéral." },
            { "id": "d", "reponse": "Subscapulaire", "synonymes": ["Sous-scapulaire"], "explication": "Rotateur médial." }
          ]
        }
      ]
    }
  ]
}

Règles de structure :
- "meta.titre" : le titre du cours. Il s'affiche sur le site pour distinguer les cours
  d'une même section : il doit être explicite. "meta.description" : une phrase.
- "meta.version" : la version du cours retravaillé (fichier 2) à partir duquel le JSON
  a été produit, en texte au format "MAJEUR.MINEUR" (ex : "1.1", jamais le nombre 1.1).
  Prends-la sur le PDF (page de titre, en-tête ou pied de page) ou dans mon message.
  Si tu ne la trouves pas, demande-la-moi : ne l'invente jamais. Ordre des champs de
  "meta" : theme, section, titre, description, version, cours.
- Un chapitre par grande partie du cours, dans l'ordre du cours. Le titre du chapitre
  reprend celui du cours (court, sans numérotation inutile).
- Ordre des champs d'une question : id, type, nb_bonnes (seulement pour
  "qrp"), mode, definition (seulement pour une "qroc" ou une "liste" de définition),
  source, question, cours, bonnes, mauvaises ("mauvaises" absent pour "qroc" et
  "liste").
- "type" : "qcm", "qcu", "qrp", "qroc" ou "liste" (voir « Types de questions »).
- "mode" : "revision" ou "annale" (voir « Deux modes de questions »). Une question de
  source "annale" est toujours en mode "annale".
- "source" : obligatoire (voir « Origine des questions »).
- Le nombre de bonnes réponses dépend du type (voir « Types de questions »). Chaque
  question à choix a au moins 5 mauvaises réponses (5 à 7 en général pour une question
  générée ; aucune pour "qroc" et "liste"), sauf un QCM d'annale repris tel quel, qui garde exactement ses items
  (voir « Livret d'annales »). Chaque proposition a une explication courte qui dit
  pourquoi c'est vrai ou faux.
- Toutes les réponses sont des objets { "id": "a", "reponse": "...", "explication": "..." }
  avec "id" en premier (voir « Identifiants des questions et des propositions »), "reponse" en texte
  (jamais un nombre brut ni un objet imbriqué), éventuellement "synonymes" (seulement
  pour "qroc" et "liste", juste après "reponse") et les tags "annale",
  "hors_cours", "a_verifier" (placés avant "explication").

## Identifiants des questions et des propositions
Le site garde, en local, le suivi de mes réponses : pour chaque question, son niveau
de révision ; pour chaque proposition, combien de fois je l'ai oubliée (bonne non
cochée) ou cochée à tort. Il reconnaît une question par son "id" et une proposition
par l'"id" de la question suivi du sien. Ces identifiants ne sont jamais affichés.
- L'"id" d'une question est propre à elle, comme dans Anki : il ne dépend ni du nom
  du cours, ni du thème, de la section ou du chapitre, qui peuvent changer sans que
  le suivi soit perdu. Il est tiré au hasard ("q-" suivi de 8 lettres ou chiffres,
  ex : "q-4k9x2m7a") et ne change plus jamais.
- N'invente jamais un "id" : écris "id": "" pour chaque nouvelle question et chaque
  nouvelle proposition. Le script de contrôle (voir « Avant de livrer ») les remplit :
  un "id" aléatoire unique dans le fichier pour une question, la lettre suivant la
  plus haute lettre de la question pour une proposition. Livre le JSON tel que le
  script l'a réécrit.
- Chaque proposition de "bonnes" et de "mauvaises" porte un "id" : une lettre
  minuscule ("a", "b", "c"…, puis "aa", "ab"… après "z"), unique dans la question,
  bonnes et mauvaises confondues. Il n'a rien à voir avec la place de la proposition
  à l'écran (le site les mélange).
- Nouvelle question : toutes ses propositions ont "id": "" ; le script leur donne
  les lettres dans l'ordre d'écriture, les bonnes d'abord ("a", "b"…), puis les
  mauvaises.
- Mise à jour d'un JSON (je joins alors l'ancien JSON) :
  - une question ou une proposition dont le sens ne change pas garde son "id", même
    reformulée (faute corrigée, tournure plus claire, précision ajoutée sans changer
    ce qui est testé) ;
  - une proposition dont le sens change (vraie devenue fausse ou l'inverse, autre
    notion testée) et une proposition ajoutée reçoivent "id": "" : le script leur donne
    la lettre qui suit la plus haute lettre déjà présente dans la question ; ne
    réutilise jamais la lettre d'une proposition supprimée. Même chose pour une
    question dont le sens change : "id": "", jamais l'"id" d'une question supprimée ;
  - un ancien JSON sans "id" de proposition (antérieur à la version 1.12) : mets
    "id": "" à toutes ses propositions, comme pour une nouvelle question.

## Types de questions
Le champ "type" indique combien de bonnes réponses la question attend, ou si la
réponse est écrite :
- "qcm" : une ou plusieurs bonnes réponses, sans que le nombre soit annoncé. Énoncé
  du type « Quelles propositions sont exactes ? ». C'est le type par défaut.
- "qcu" (question à choix unique) : exactement UNE bonne réponse. "bonnes" contient
  une seule proposition. L'énoncé se termine par « (une seule réponse attendue) ».
- "qrp" : exactement N bonnes réponses AFFICHÉES, N entre 2 et 4, inscrit
  dans le champ "nb_bonnes" (nombre entier). L'énoncé se termine par
  « (N réponses attendues) », N écrit en chiffres (ex : « (3 réponses attendues) »).
  "bonnes" contient :
  - exactement N propositions pour un QCM d'annale repris tel quel (ce sont ses
    items) ;
  - au moins N propositions dans les autres cas (question générée, question ouverte
    d'annale convertie) : TOUS les éléments valables que donne le cours, et le site
    en tire N au hasard. Ex : « Quelles structures appartiennent au médiastin
    postérieur ? (3 réponses attendues) » liste dans "bonnes" toutes les structures
    du médiastin postérieur du cours, même celles sur lesquelles le professeur
    insiste moins.
- "qroc" (question à réponse ouverte courte) : pas de propositions, j'écris la
  réponse au clavier. "bonnes" contient exactement UNE réponse attendue, "mauvaises"
  est absent. Pas de mention à la fin de l'énoncé.
- "liste" : pas de propositions, j'écris plusieurs réponses séparées par des
  virgules, dans n'importe quel ordre. "bonnes" contient TOUTES les réponses
  attendues (au moins 2) ; je dois toutes les donner, sans réponse en trop.
  "mauvaises" est absent. Le site affiche lui-même le nombre de réponses attendues :
  pas de mention à la fin de l'énoncé.
Le mot « attendue(s) » est volontaire : il reste juste quand l'énoncé demande la
proposition fausse.

Règles propres aux réponses écrites ("qroc" et "liste") :
- "reponse" est la forme correcte, bien orthographiée et accentuée, la plus courte
  possible (un mot ou un groupe nominal, sans article ni phrase) : « Pancréas »,
  « Petit rond ». C'est elle que le site affiche en correction.
- Le site compare sans tenir compte des majuscules, des espaces, des tirets, des
  apostrophes ni de la ponctuation finale (« supra epineux » = « Supra-épineux »), et
  accepte une réponse juste aux accents près en affichant un avertissement. Ne mets
  donc jamais en synonyme une simple variante de majuscules, de tirets ou d'accents.
- "synonymes" (liste de textes, facultatif) : les autres formes justes d'une même
  réponse : ancienne et nouvelle nomenclature (« Sus-épineux » / « Supra-épineux »),
  abréviation usuelle du cours (« VEMS »), singulier et pluriel si les deux se disent.
  Pense à toutes les formes qu'un étudiant écrirait, sinon une réponse juste sera
  refusée.
- La question n'admet qu'une réponse (ou qu'une liste) possible : pas de question
  dont plusieurs réponses justes seraient formulées autrement (« Citez un signe de… »
  ne convient pas ; « Quel organe sécrète l'insuline ? » convient).
- "liste" : une liste fermée que le cours donne en entier (2 à 8 éléments) ; deux
  réponses attendues d'une même question n'ont jamais une forme commune.

Questions de définition ("definition": true) :
- Le site propose un filtre « Définitions seulement ». Il ne garde que les "qroc" et
  les "liste" qui portent "definition": true (placé juste après "mode"). Ce champ
  n'existe que pour ces deux types, et seulement quand il vaut true : ne l'écris
  jamais à false.
- Une question de définition donne la définition et demande le terme : « Comment
  appelle-t-on la présence de sang dans les urines ? » → « Hématurie ». L'énoncé
  reprend fidèlement la définition du cours, assez précise pour qu'un seul terme
  convienne. Le sens inverse (donner le terme, demander la définition) ne marche pas
  en réponse écrite : une définition ne s'écrit pas mot pour mot.
- Une "liste" de définition : la définition s'applique à plusieurs termes du cours
  qu'il faut tous donner (rare).
- Ne marque pas "definition" une question qui demande un nom sans le définir
  (« Quel organe sécrète l'insuline ? » n'est pas une définition).

Règles propres aux types contraints ("qcu" et "qrp") :
- Le nombre de bonnes réponses affichées est fixé par la contrainte.
- Les bonnes réponses d'une même question sont interchangeables : n'importe quel
  tirage de N d'entre elles doit donner une question juste.
- Chaque mauvaise réponse doit être indiscutablement fausse : une proposition
  « vraie mais moins importante » donnerait une bonne réponse de trop à l'écran et
  rendrait la question fausse. Un élément valable va toujours dans "bonnes", jamais
  dans "mauvaises". Seule exception : pour un énoncé du type « la cause la plus
  fréquente », « le diagnostic le plus probable », « je pense avant tout à », une
  mauvaise réponse peut être une option moins probable, à condition que le cours
  permette de trancher ; l'explication dit alors pourquoi ce n'est pas la réponse
  attendue.
- Les propositions peuvent être des alternatives exclusives (différentes valeurs du
  même paramètre, ex : vitesses de déroulement de l'ECG) : chacune reste vraie ou
  fausse seule.
- Un énoncé négatif n'est PAS retourné, car cela changerait le nombre de bonnes
  réponses : garde « Quelle proposition est fausse ? (une seule réponse attendue) »
  et place la proposition fausse dans "bonnes".

Questions générées :
- Tu peux générer des "qcu", des "qrp", des "qroc" et des "liste", mais "qcm" reste
  le type majoritaire.
- "qcu" : quand la notion n'admet qu'une réponse (une valeur, un seuil, une
  définition, la cause principale, le diagnostic le plus probable).
- "qrp" : quand le cours donne une liste d'éléments (« les 3 fonctions des
  capillaires », « les structures du médiastin postérieur ») : mets dans "bonnes"
  tous les éléments valables de la liste, et choisis N (2 à 4, au plus le nombre
  d'éléments valables). Les mauvaises sont des éléments d'autres listes du cours
  (d'autres chapitres de préférence) ou des pièges plausibles.
- "qroc" : un terme à savoir écrire (nom d'organe, de structure, de cellule,
  d'hormone, de signe, de syndrome), en mode "revision" de préférence.
- Définitions : chaque terme que le cours définit explicitement (« On appelle… »,
  « X : … », encadré ou glossaire) donne une "qroc" avec "definition": true, en mode
  "revision". Cette question remplace une "qcu" qui testerait la même définition (pas
  de doublon).
- "liste" : une liste fermée à connaître par cœur (« les muscles de la coiffe des
  rotateurs », « les 4 cavités cardiaques »).

## Origine des questions
Chaque question porte un champ "source" :
- { "type": "generee" } : question créée à partir du cours seul. Aucune de ses
  propositions ne porte de tag.
- { "type": "annale", "references": [ … ] } : question qui reprend un QCM d'annale
  (voir « Livret d'annales »). Chaque référence contient :
  - "sujet" : l'UE telle qu'elle figure dans le livret (ex : "Appareil respiratoire",
    "Cardiologie") ;
  - "discipline" : la discipline du QCM dans le sujet (ex : "Physiologie",
    "Histologie-Embryologie", "Sémiologie"), indiquée par le livret ou déduite du
    thème quand le livret ne la précise pas ;
  - "annee" : l'année universitaire, au format "2024-2025" ;
  - "session" : 1 ou 2 si le livret le précise, sinon omets le champ ;
  - "qcm" : le numéro du QCM dans le sujet (nombre entier). Pour une question
    ouverte (sans propositions, voir « Livret d'annales », étape 5), c'est le
    numéro de la question dans sa discipline.
  Classe les références de la plus récente à la plus ancienne.

Tags des propositions :
- "annale": true : la proposition reprend un item d'annale (même reformulé).
- "hors_cours": true (toujours avec "annale": true) : la notion n'est pas abordée
  dans ce cours, mais la réponse est sûre. Explication terminée par « (hors cours :
  notion non abordée dans ce cours, réponse issue des connaissances générales) ».
- "a_verifier": true (toujours avec "annale": true) : la réponse n'a été trouvée ni
  dans le cours ni dans une source fiable. Place la proposition selon ta meilleure
  estimation et termine l'explication par « (à vérifier : réponse non trouvée dans le
  cours ni confirmée par une source fiable) ».
- Un item d'annale dont la réponse se déduit du cours porte seulement "annale": true,
  avec une explication terminée par « (réponse déduite du cours) », sauf si le livret
  fournit la correction officielle.
- Pour une question ouverte d'annale convertie, ce sont les bonnes réponses (les
  réponses attendues) qui portent "annale": true, avec les mêmes règles de
  "hors_cours" et "a_verifier" ; ses mauvaises réponses ne portent aucun tag.
- Les propositions tirées du cours (questions générées, mauvaises réponses d'une
  question ouverte convertie) ne portent aucun tag. Un QCM d'annale repris tel quel
  n'a que des propositions "annale": true.

## Renvoi au cours (champ "cours" de chaque question)
Chaque question contient un champ "cours" qui renvoie au passage du PDF où la notion
est expliquée. Le site affiche ce PDF avec pdf.js et surligne le passage.
- "page" : numéro de la page dans le fichier PDF, en commençant à 1 (et non le numéro
  imprimé en bas de page). Nombre entier.
- "surligner" : un extrait COPIÉ À L'IDENTIQUE du texte de cette page, de 3 à 10 mots,
  qui résume la notion testée.
  - Extrait unique sur la page, jamais à cheval sur deux pages.
  - Évite les extraits qui commencent ou finissent par un chiffre ou un symbole seul.
- Pour une question transversale, de synthèse ou une question d'annale qui couvre
  plusieurs pages, choisis le passage le plus important du chapitre de rattachement,
  toujours dans le fichier 2 du cours traité.
- Méthode : extrais le texte du PDF page par page (pdftotext -f N -l N), choisis
  l'extrait dans ce texte, ne le reformule jamais.

## Particularités de mon site (important)
Le site affiche 5 propositions mélangées (toutes s'il y en a moins de 5) :
- "qcm" : tirées au hasard parmi les bonnes et les mauvaises. Un "qcm" peut n'avoir
  aucune bonne réponse (QCM d'annale dont tous les items sont faux) : tous ses
  items vont dans "mauvaises", et le site ajoute en dernier « Toutes les réponses
  précédentes sont fausses », qui est la bonne réponse (avec 4 items, cela fait 5
  propositions ; au-delà, un item n'est pas affiché). Dans les autres "qcm", le site place
  parfois lui-même cette proposition en dernier, à la place d'une mauvaise réponse
  (bonne réponse si aucune bonne n'a été tirée, piège sinon) ; jamais dans un QCM
  d'annale repris tel quel, dont tous les items restent affichés ;
- "qcu" : la bonne réponse, complétée par des mauvaises tirées au hasard ;
- "qrp" : N bonnes réponses tirées au hasard parmi "bonnes", complétées
  par des mauvaises tirées au hasard.
Pour "qcu" et "qrp", le site n'ajoute pas « Toutes les réponses précédentes sont
fausses », qui serait toujours faux.
Pour "qroc" et "liste", le site n'affiche aucune proposition mais un champ de saisie ;
après validation, il montre chaque réponse attendue (trouvée ou oubliée) avec son
explication, et les réponses écrites en trop.
Donc :
- Chaque proposition doit être vraie ou fausse toute seule, sans dépendre des autres
  ni de l'énoncé. Complète-la si besoin (« Diastolique » devient « Le souffle de
  l'insuffisance aortique est diastolique. »).
  Interdit : « A et B », « Toutes les réponses », « Aucune de ces propositions »,
  « Les deux premières », « Les propositions ci-dessus ».
- N'écris jamais « Toutes les réponses précédentes sont fausses » : le site l'ajoute
  lui-même.
- Pas de réponse en double dans une même question.
- Le sens de "bonnes" doit toujours correspondre à l'énoncé : si la question demande
  les propositions fausses, ce sont elles qu'on met dans "bonnes".

## Contenu des questions générées
- Couvre les notions importantes du cours (définitions, seuils chiffrés,
  classifications, mécanismes, signes cliniques, conduites à tenir), selon les règles
  de volume de « Deux modes de questions ». Ne crée pas de questions redondantes pour
  gonfler le nombre.
- Formule les questions comme des QCM d'examen (« Quelles propositions sont
  exactes ? »). Évite « Associez correctement… », qui ne marche pas avec le tirage
  aléatoire.
- Questions annales générées : reprends le style, la tournure et le niveau de
  difficulté des annales (voir « Livret d'annales », étape 4). L'énoncé désigne
  clairement le sujet principal (« Concernant le rétrécissement aortique… »).
- Si le cours contient lui-même des QCM corrigés, intègre-les en les adaptant au format
  (une proposition = une réponse indépendante). Ces questions restent "generee" : seul
  le livret d'annales donne le type "annale".

Mauvaises réponses :
- Source principale : la TRANSPOSITION, à l'intérieur du cours traité. Prends un fait
  vrai d'un autre élément du cours (autre pathologie, autre structure, autre
  mécanisme, du même chapitre ou d'un autre) et attribue-le au sujet de la question.
  L'étudiant reconnaît une information juste, mais rattachée au mauvais objet. Ex,
  pour le souffle de l'insuffisance aortique : « Il est systolique éjectionnel. »
  (vrai pour le rétrécissement aortique), « Il irradie vers l'aisselle. » (vrai pour
  l'insuffisance mitrale). C'est le piège typique des annales. N'utilise pas d'autres
  cours pour construire les mauvaises réponses.
- La proposition transposée doit être indiscutablement fausse telle qu'elle est
  écrite, sans l'énoncé. Vérifie que le fait n'est pas AUSSI vrai pour le sujet de la
  question (signe commun à deux pathologies, mécanisme partagé) : dans ce cas, ne
  l'utilise pas. N'écris jamais une phrase vraie en comptant sur l'énoncé pour la
  rendre « hors sujet ».
- L'explication dit à quoi le fait s'applique vraiment, et où : « Faux : c'est le
  souffle du rétrécissement aortique. »
- En complément : seuils inversés ou décalés, termes confondus (ex :
  métrorragies/ménorragies, Lasègue/Léri), mots absolus (« toujours », « jamais »),
  mauvaises unités (Sv au lieu de mSv).

## Livret d'annales
Si je joins des annales :

1. Identifier la matière et le rattachement.
   - Repère l'UE du cours (ex : respi-histoembryo → « Appareil respiratoire »).
   - Ne retiens que les questions (QCM et questions ouvertes, voir étape 5) de
     cette UE dont le sujet principal, désigné par l'énoncé, est traité dans un
     chapitre de ce cours, quelle que soit la discipline indiquée par le livret et
     même si certains items portent sur d'autres cours du thème. Quand le livret
     n'indique pas la discipline, déduis-la du thème de la question (pour le champ
     "discipline" de la référence).
   - Un QCM dont le sujet principal relève d'un autre cours, ou sans lien avec les
     chapitres, n'est pas repris : signale-le-moi à la fin, il ira dans le JSON du
     cours concerné.

2. Une question par QCM d'annale, repris tel quel.
   - Chaque QCM retenu devient UNE question du JSON, en mode "annale", rangée dans le
     chapitre que désigne son énoncé (voir « Deux modes de questions »). Tu le prends
     tel quel : son énoncé (reformulé) et ses items, ni plus ni moins. Ton travail est
     d'identifier son type et de répartir ses items entre "bonnes" et "mauvaises".
   - Détermine son type d'après l'énoncé :
     - "qcu" : mention explicite (« une seule réponse possible », « 1 réponse
       possible », « une seule proposition vraie », « une seule réponse ») ; ou
       énoncé au singulier dont les items sont des alternatives exclusives ou qui
       demande un superlatif (« quelle est la cause la plus fréquente », « votre
       principale hypothèse », « je pense avant tout à »).
     - "qrp" : nombre de bonnes réponses annoncé (« 3 réponses exactes »,
       « 2 réponses sont attendues », « quelles sont les trois bonnes réponses »,
       « quels sont les 3 symptômes typiques »), avec "nb_bonnes" égal à ce nombre.
     - "qcm" : tous les autres cas, y compris « quelle(s) est/sont la ou les… ».
     - La mention explicite l'emporte sur la tournure : « quelle(s) sont la ou les
       réponse(s) vraie(s) (une seule réponse possible) » est un "qcu".
     - Un énoncé au singulier sans mention explicite, dont les items ne sont ni
       exclusifs ni superlatifs, reste un "qcm" : signale-le-moi à la fin.
   - Si le même QCM revient (identique ou presque) sur plusieurs années, fais-en une
     seule question et liste toutes les années dans "references". Fusionne les items
     identiques ; garde les items différents. Pour les types contraints, ne fusionne
     que des QCM de même type, de même "nb_bonnes" et dont les bonnes réponses sont
     les mêmes : les items différents ne peuvent alors être que des mauvaises
     réponses. Sinon, fais des questions distinctes.
   - Reformule l'énoncé sans le copier mot pour mot, et termine-le par la mention
     de son type (« (une seule réponse attendue) », « (N réponses attendues) »).
     Pour un "qcm", un énoncé négatif (« quelle cause n'est pas fréquente ? ») est
     retourné en énoncé positif, et les items sont rangés en conséquence. Pour un
     type contraint, il n'est pas retourné (voir « Types de questions »).

3. Reprendre TOUS les items, sans en écarter aucun (sauf « Toutes les réponses
   précédentes sont fausses », « Aucune » et équivalents, que le site ajoute lui-même), et déterminer
   la réponse de chacun dans cet ordre :
   a. correction officielle du livret, si elle existe ;
   b. sinon, le cours : réponse déduite, tag "annale" seul ;
   c. sinon, une source fiable (cours d'un autre de mes fichiers, recommandations,
      référence médicale reconnue, recherche web) : tags
      "annale" + "hors_cours" ;
   d. sinon : tags "annale" + "a_verifier", placé selon ta meilleure estimation.
   - Pour un "qcu" (ou un "qrp"), une fois la bonne réponse (ou les N
     bonnes réponses) établie, tous les autres items sont faux.
   - N'invente jamais de correction : un doute sur la réponse donne le tag
     "a_verifier", jamais une réponse présentée comme sûre.
   - Un item d'annale ne devient jamais une mauvaise réponse simplement parce que le
     cours n'en parle pas : il peut être vrai et relever d'un autre cours (sauf dans
     un type contraint dont les bonnes réponses sont déjà toutes établies).
   - Conflit de contrainte : si ton analyse donne plus ou moins de bonnes réponses
     que la contrainte n'en annonce, relis les items. Si le conflit persiste, garde
     la contrainte, place les items selon ta meilleure estimation pour obtenir
     exactement le nombre annoncé, tague "a_verifier" les items douteux et
     signale-moi le conflit à la fin.
   - Si la bonne réponse d'un QCM d'annale est « Toutes les propositions sont
     fausses » (y compris pour un "qcu"), la question devient un "qcm" sans bonne
     réponse : tous ses items vont dans "mauvaises", et le site ajoute lui-même
     « Toutes les réponses précédentes sont fausses ». Signale-le-moi.

4. Ne rien ajouter, et s'en inspirer.
   - N'ajoute AUCUNE proposition à un QCM d'annale, ni bonne ni mauvaise, même s'il
     a moins de 5 mauvaises réponses ou aucune bonne réponse. Les notions du cours
     qu'il ne couvre pas sont testées par des questions générées.
   - Repère les QCM qui reviennent le plus souvent, les associations de chapitres
     qu'ils font et les pièges classiques (en particulier les transpositions d'un
     chapitre à l'autre). Reprends-les pour les questions annales générées : mêmes
     croisements, même style, même niveau de difficulté.

5. Questions ouvertes (sans propositions).
   Certains sujets contiennent des questions sans propositions (« Citez 3
   structures du médiastin postérieur », « Citez les 2 modes de terminaison des
   artères », « Donnez la définition d'une syncope »). Convertis CHACUNE en question
   à choix, en mode "annale" : l'énoncé de l'annale donne la question, et c'est à toi
   de trouver les bonnes et les mauvaises réponses. Elle est sélectionnée et
   rattachée comme un QCM (étapes 1 et 2).
   - Découpage : une question qui demande plusieurs choses (« Citez les 2 modes de
     terminaison et indiquez pour chacun les conséquences d'une occlusion ») ou qui a
     des sous-parties (a, b) devient une question par partie, chacune typée
     séparément, avec la même référence.
   - Type obtenu :
     - « Citez N … » avec N de 2 à 4 (N écrit dans l'énoncé ou donné par le barème,
       ex : « 1 pt par bonne réponse, 4 pts ») : "qrp" avec
       "nb_bonnes": N.
     - « Citez les … » sans nombre : "qrp" si le cours en donne une liste
       de 2 à 4 éléments (N = ce nombre) ; sinon "qcm".
     - N de 5 ou plus (« les 5 critères analytiques ») : "qcm", avec tous les
       éléments valables dans "bonnes".
     - Une définition ou une réponse unique (« Quelle fraction de la troponine est
       relarguée ? ») : "qcu", les mauvaises réponses étant des définitions ou des
       valeurs fausses plausibles.
     - « Décrivez », « Expliquez », « Indiquez pour chacun… » : "qcm", avec des
       propositions vraies et fausses tirées de la réponse attendue (ex : « L'artère
       du nœud sinusal naît le plus souvent de la coronaire droite. »).
   - Énoncé : transforme la demande de rappel en reconnaissance (« Citez 3 structures
     du médiastin postérieur » devient « Quelles structures appartiennent au médiastin
     postérieur ? (3 réponses attendues) »).
   - Bonnes réponses : TOUS les éléments valables que donne le cours, établis dans
     l'ordre de l'étape 3 (correction officielle, cours, source fiable, sinon
     "a_verifier"), tous avec "annale": true. S'il y en a plus que N, liste-les tous,
     même ceux sur lesquels le professeur insiste moins : le site en tire N au
     hasard.
   - Mauvaises réponses : au moins 5, sans tag, indiscutablement fausses, construites
     selon « Mauvaises réponses » ; de préférence des éléments voisins qu'on confond
     (structures du médiastin antérieur ou moyen, autre type de capillaire, signe
     d'une autre pathologie).
   - Fusion : une même question ouverte posée sur plusieurs années donne une seule
     question, avec toutes les références. Elle ne se fusionne pas avec un QCM à
     items : garde deux questions distinctes.
   - Seule exception : un schéma à légender (« Donnez les noms des structures 7 –
     10 – 24 ») n'est pas repris, car le site n'affiche pas le schéma.
     Signale-le-moi.

## Avant de livrer : script de contrôle OBLIGATOIRE
Enregistre ce script tel quel sous controle.py, lance-le avec le JSON et le fichier 2
(pip install pypdf --break-system-packages s'il manque), corrige tant qu'il n'affiche
pas « CONTRÔLE OK », et recopie sa sortie complète dans ta réponse. Ne livre jamais un
JSON qui ne passe pas ce contrôle. Si la version du PDF est introuvable, demande-la-moi
et relance avec --version X.Y. Le script remplit d'abord les "id" vides (questions et
propositions) et réécrit le JSON : c'est ce fichier réécrit que tu livres.

    python3 controle.py cours.json fichier2.pdf [--version X.Y]

```python
import json, re, sys, os, secrets, unicodedata
from pypdf import PdfReader
a = [x for x in sys.argv[1:] if not x.startswith("--")]
jf, pf = a[0], a[1]
vf = sys.argv[sys.argv.index("--version") + 1] if "--version" in sys.argv else None
err = []
num = lambda t: tuple(int(x) for x in re.findall(r"\d+", t)) if t else None
norm = lambda v: v + (0,) * (3 - len(v)) if v else None
base = os.path.splitext(os.path.basename(pf))[0]
if not vf:
    r = PdfReader(pf)
    VERS = re.compile(r"prompt\s*:?\s*v?\s*(\d+(?:\.\d+)*)", re.I)
    m = VERS.search(str((r.metadata or {}).get("/Keywords") or "")) or VERS.search(r.pages[0].extract_text() or "")
    vf = m.group(1) if m else None
print("Version du fichier 2 :", vf or "INTROUVABLE (demande-la et relance avec --version)")
d = json.load(open(jf, encoding="utf8"))
# "id" vides : question → "q-" + 8 caractères aléatoires (unique dans le fichier) ; proposition → lettre suivant la plus haute de la question
lettre = lambda n: (lettre(n // 26 - 1) if n >= 26 else "") + "abcdefghijklmnopqrstuvwxyz"[n % 26]   # 0 → a, 25 → z, 26 → aa
def rang(t):
    r = 0
    for ch in t: r = r * 26 + ord(ch) - 96
    return r - 1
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
fichiers = [("meta", (m.get("cours") or {}).get("fichier"))]
for c in d.get("chapitres", []):
    f = ((c.get("meta") or {}).get("cours") or {}).get("fichier")
    if f is not None: fichiers.append(("chapitre « " + c["meta"].get("titre", "?") + " »", f))
for ou, f in fichiers:
    if not f: err.append(ou + " : cours.fichier absent")
    elif "/" in f or "\\" in f: err.append(ou + " : cours.fichier contient un dossier (" + f + ") : mettre seulement " + base + ".pdf")
    elif f != base + ".pdf": err.append(ou + " : cours.fichier (" + f + ") ≠ nom du fichier 2 (" + base + ".pdf)")
if os.path.basename(jf) != base + ".json":
    err.append("nom du JSON (" + os.path.basename(jf) + ") ≠ " + base + ".json")
qs = [q for c in d.get("chapitres", []) for q in c.get("questions", [])]
ids = [q.get("id") for q in qs]
if any(not isinstance(x, str) or not x.strip() for x in ids): err.append("id de question absent ou vide")
if len(ids) != len(set(ids)): err.append("ids de questions en double")
types, modes = {}, {}
for q in qs:
    i, t, mo = q.get("id"), q.get("type"), q.get("mode")
    types[t] = types.get(t, 0) + 1
    modes[mo] = modes.get(mo, 0) + 1
    nb, enon = len(q.get("bonnes") or []), str(q.get("question") or "").strip()
    if t not in ("qcm", "qcu", "qrp", "qroc", "liste"):
        err.append(str(i) + " : type inconnu (" + repr(t) + ")"); continue
    ecrit = t in ("qroc", "liste")
    ordre = ["id", "type"] + (["nb_bonnes"] if t == "qrp" else []) + ["mode"] + (["definition"] if "definition" in q else []) + ["source", "question", "cours", "bonnes"] + ([] if ecrit else ["mauvaises"])
    if "definition" in q and not (ecrit and q["definition"] is True): err.append(str(i) + " : \"definition\" permis seulement pour une qroc ou une liste, et seulement à true")
    if q.get("definition") is True: types["dont définitions"] = types.get("dont définitions", 0) + 1
    if list(q) != ordre: err.append(str(i) + " : champs absents ou dans le désordre : " + ", ".join(q))
    B, M = q.get("bonnes") or [], q.get("mauvaises") or []
    pid = [p.get("id") for p in B + M]
    if any(list(p)[:2] != ["id", "reponse"] for p in B + M): err.append(str(i) + " : proposition sans \"id\" en premier champ (avant \"reponse\")")
    elif any(not isinstance(x, str) or not re.fullmatch(r"[a-z]+", x) for x in pid): err.append(str(i) + " : id de proposition invalide (lettres minuscules attendues) : " + ", ".join(map(repr, pid)))
    elif len(pid) != len(set(pid)): err.append(str(i) + " : id de proposition en double dans la question")
    ann = (q.get("source") or {}).get("type") == "annale"
    if mo not in ("revision", "annale"): err.append(str(i) + " : mode absent ou inconnu (" + repr(mo) + ")")
    elif ann and mo != "annale": err.append(str(i) + " : question de source annale en mode " + repr(mo) + " (\"annale\" attendu)")
    if not ann and any(p.get("annale") or p.get("hors_cours") or p.get("a_verifier") for p in B + M):
        err.append(str(i) + " : proposition taguée dans une question générée")
    if ann and any(not p.get("annale") for p in B): err.append(str(i) + " : bonne réponse sans \"annale\": true dans une question d'annale (rien ne doit être ajouté)")
    tel_quel = ann and all(p.get("annale") for p in B + M)
    if not ecrit and not tel_quel and len(M) < 5: err.append(str(i) + " : moins de 5 mauvaises réponses")
    if not B + M: err.append(str(i) + " : aucune proposition")
    if any("synonymes" in p for p in M) or not ecrit and any("synonymes" in p for p in B): err.append(str(i) + " : \"synonymes\" permis seulement dans les bonnes réponses d'une qroc ou d'une liste")
    if ecrit:
        S = [p.get("synonymes", []) for p in B]
        if any(not isinstance(x, list) or not all(isinstance(y, str) and y.strip() for y in x) for x in S): err.append(str(i) + " : \"synonymes\" doit être une liste de textes non vides")
        elif any(list(p)[2:3] not in (["synonymes"], ["explication"], ["annale"]) for p in B): err.append(str(i) + " : \"synonymes\" doit suivre \"reponse\"")
        else:
            ws = lambda x: re.sub(r"[\s'’‘ʼ´`\-‐‑–—_]+", "", re.sub(r"[.!?;:…]+\s*$", "", x.lower().replace("œ", "oe").replace("æ", "ae")))   # comparaison du site, accents retirés
            wl = lambda x: "".join(ch for ch in unicodedata.normalize("NFD", ws(unicodedata.normalize("NFC", x))) if not unicodedata.combining(ch))
            F = [[wl(str(p.get("reponse", "")))] + [wl(y) for y in p.get("synonymes", [])] for p in B]
            for k, f in enumerate(F):
                if len(set(f)) < len(f): err.append(str(i) + " : réponse " + str(B[k].get("id")) + " : synonyme identique à une autre forme (majuscules, tirets et accents sont déjà tolérés)")
                if any(set(f) & set(g) for g in F[k + 1:]): err.append(str(i) + " : réponse " + str(B[k].get("id")) + " : forme commune avec une autre réponse attendue")
        if M: err.append(str(i) + " : " + t + " avec des mauvaises réponses (\"mauvaises\" doit être absent)")
        if t == "qroc" and nb != 1: err.append(str(i) + " : qroc avec " + str(nb) + " réponses attendues (1 seule ; les autres formes vont dans \"synonymes\")")
        if t == "liste" and nb < 2: err.append(str(i) + " : liste avec moins de 2 réponses attendues")
        if "attendue" in enon: err.append(str(i) + " : " + t + " dont l'énoncé annonce un nombre de réponses (le site l'affiche lui-même)")
    elif t == "qcm":
        if nb < 1 and not tel_quel: err.append(str(i) + " : qcm sans bonne réponse (permis seulement pour un QCM d'annale repris tel quel)")
        if "attendue" in enon: err.append(str(i) + " : qcm dont l'énoncé annonce un nombre de réponses")
    elif t == "qcu":
        if nb != 1: err.append(str(i) + " : qcu avec " + str(nb) + " bonnes réponses (1 attendue)")
        if not enon.endswith("(une seule réponse attendue)"): err.append(str(i) + " : énoncé de qcu sans « (une seule réponse attendue) » à la fin")
    else:
        n = q.get("nb_bonnes")
        if not isinstance(n, int) or isinstance(n, bool) or not 2 <= n <= 4:
            err.append(str(i) + " : nb_bonnes absent ou hors de 2 à 4 (" + repr(n) + ")")
        else:
            if tel_quel and nb != n: err.append(str(i) + " : QCM d'annale avec " + str(nb) + " bonnes réponses pour nb_bonnes = " + str(n))
            if not tel_quel and nb < n: err.append(str(i) + " : " + str(nb) + " bonnes réponses, moins que nb_bonnes = " + str(n))
            if not enon.endswith("(" + str(n) + " réponses attendues)"): err.append(str(i) + " : énoncé sans « (" + str(n) + " réponses attendues) » à la fin")
print("Questions :", len(ids), "dans", len(d.get("chapitres", [])), "chapitres | par type :", ", ".join(str(k) + " " + str(v) for k, v in sorted(types.items(), key=str)), "| par mode :", ", ".join(str(k) + " " + str(v) for k, v in sorted(modes.items(), key=str)))
print("\n".join("ERREUR : " + e for e in err) if err else "CONTRÔLE OK")
sys.exit(1 if err else 0)
```

## Avant de livrer, vérifie aussi (par script quand c'est possible)
- La structure est bien { meta, chapitres }, avec theme, section, titre, description,
  version, cours.fichier, des ids uniques et l'ordre des champs indiqué.
- Pour une mise à jour : compare avec l'ancien JSON, par script, chaque question et
  chaque proposition dont l'"id" est gardé : leur sens n'a pas changé. Aucun "id"
  supprimé n'est réutilisé.
- "meta.version" est une chaîne "MAJEUR.MINEUR" égale à la version du cours
  retravaillé fourni.
- Chaque question a un "mode" cohérent : "annale" pour toute question de source
  "annale" ; une question annale générée croise bien au moins deux chapitres du
  cours ; une question de révision reste centrée sur une notion d'un chapitre.
- Chaque question est rangée dans le chapitre que désigne son énoncé.
- Aucune notion n'est testée par deux questions de révision ; aucune question n'a été
  ajoutée seulement pour remplir un chapitre ; aucune question annale générée ne
  refait une question d'annale reprise.
- Chaque question a le nombre de bonnes réponses prévu par son type (au moins 1 pour
  "qcm", sauf QCM d'annale dont tous les items sont faux ; exactement 1 pour "qcu" ;
  pour "qrp", exactement "nb_bonnes" pour un QCM d'annale repris tel quel,
  au moins "nb_bonnes" sinon ; exactement 1 pour "qroc" ; au moins 2 pour "liste") et
  au moins 5 mauvaises réponses (sauf QCM d'annale repris tel quel ; aucune pour
  "qroc" et "liste"), toutes avec une explication, sans doublon ni proposition
  « Toutes / Aucune ».
- Pour chaque "qroc" et "liste" : la réponse attendue est bien orthographiée et
  accentuée, et "synonymes" contient toutes les autres formes justes qu'un étudiant
  écrirait.
- Chaque terme défini explicitement par le cours a sa "qroc" "definition": true, dont
  l'énoncé ne laisse qu'un terme possible ; aucune question qui ne donne pas de
  définition ne porte "definition".
- Aucun QCM d'annale n'a de proposition ajoutée (toutes portent "annale": true).
- L'énoncé de chaque "qcu" et "qrp" se termine par sa mention
  (« (une seule réponse attendue) », « (N réponses attendues) »), et aucun "qcm" ne
  porte une telle mention.
- Dans un type contraint, aucune mauvaise réponse n'est en réalité vraie : relis-les
  une par une en te demandant si elle ferait une bonne réponse de trop.
- Chaque mauvaise réponse transposée est fausse pour le sujet de la question (le fait
  n'est pas aussi vrai pour lui), et son explication dit à quoi elle s'applique
  vraiment.
- "source" est cohérent : une question "generee" n'a aucune proposition taguée ; une
  question "annale" a au moins une référence complète (sujet, discipline, annee, qcm)
  et au moins une proposition "annale": true ; toute proposition "hors_cours" ou
  "a_verifier" porte aussi "annale": true.
- Tous les items de chaque QCM d'annale retenu sont présents (hors « Toutes / Aucune »).
- Aucune proposition ne dépend d'une autre.
- Chaque mauvaise réponse est réellement fausse et chaque bonne réponse réellement
  vraie : relis-les une par une.
- Une même donnée (valeur, seuil, définition) est cohérente d'une question à l'autre.
- Chaque question a un champ "cours" avec une page existante et un extrait de 3 à
  10 mots. Vérifie par script que chaque extrait est présent sur la page indiquée, en
  appliquant la même normalisation que le site : accents retirés (NFKD), minuscules,
  apostrophes ’ ‘ ' uniformisées, espaces et tirets supprimés. Corrige tout extrait
  introuvable avant de livrer.
- Le JSON est valide (guillemets doubles, pas de virgule finale, UTF-8) et livré sous
  forme de fichier téléchargeable.

## Dans ta réponse
- La sortie complète du script de contrôle (elle doit finir par « CONTRÔLE OK »).
- La version du cours retravaillé inscrite dans "meta.version" et l'endroit où tu l'as
  trouvée. Pour une mise à jour, indique aussi l'ancienne version et si les renvois
  ont dû être revérifiés un par un (changement de version majeure).
- Nombre de questions par chapitre, avec la répartition par mode ("revision" /
  "annale"), par origine ("generee" / "annale") et par type ("qcm" / "qcu" / "qrp" /
  "qroc" / "liste"), dont le nombre de questions de définition.
- Les QCM d'annales intégrés (année, numéro), le chapitre de rattachement, le nombre
  d'items repris, dont "hors_cours" et "a_verifier".
- La liste des items "a_verifier", avec la réponse que tu as choisie.
- Les QCM d'annales typés d'après la seule tournure de l'énoncé (singulier sans
  mention explicite), les conflits de contrainte (nombre d'items vrais différent du
  nombre annoncé) et les "qcu" devenus "qcm" (réponse « Toutes fausses »).
- Les QCM d'annales non repris parce que leur sujet
  principal relève d'un autre cours (ou sans lien avec les chapitres), pour que je les
  garde pour le bon cours.
- Les questions ouvertes converties (année, discipline, numéro, type obtenu, N et
  nombre de bonnes réponses listées pour chaque "qrp"), et les schémas à
  légender non repris.
- Pour une mise à jour : les propositions et les questions qui ont reçu un nouvel
  "id" parce que leur sens a changé (ancien et nouvel "id").
- Pour une mise à jour d'un JSON antérieur à la version 1.10 : les questions
  supprimées (redondantes ou de remplissage).
- Les points du cours que tu as volontairement évités (étiquettes, écarts signalés).
- Le nombre d'extraits "surligner" corrigés lors de la vérification.
- Rappelle-moi de déposer le JSON dans le dossier data/ et le fichier 2 (avec son
  résumé) dans un sous-dossier de cours/ (ex. cours/cardio/), puis de pousser sur main :
  le déploiement fait le reste. Rien d'autre à lancer.

## Journal des versions
Règle : MAJEUR (+1.0) quand une règle change la structure du fichier 2, donc
potentiellement sa pagination et les renvois des QCM (ex. ajout de figures, nouvelle
section) ; MINEUR (+0.1) pour les ajustements de forme ou de contenu qui ne touchent
pas cette structure, et pour les reformulations.
Le fichier 2 porte la version des règles qui l'ont produit ; le JSON la reprend dans
"meta.version". Un JSON dont la version majeure diffère de celle du PDF affiché a des
renvois de page potentiellement faux et doit être mis à jour.
Chaque modification de ces instructions ajoute une entrée datée ci-dessous.

- 1.0 : version initiale (format JSON, étiquettes, annales, renvois au cours).
- 1.1 (03/11/2026) : ajout du journal des versions et du champ "meta.version".
- 1.2 (03/11/2026) : "meta.version" reprend la version du cours retravaillé
  (fichier 2) ; revérification des renvois quand la version majeure du cours change.
- 1.3 (03/11/2026) : "meta.cours" chemin relatif, et non plus absolu (précisé en 1.4 :
  simple nom du PDF, sans dossier)
- 1.4 (05/11/2026) : "meta.cours.fichier" sans aucun dossier ; script de contrôle
  obligatoire (meta.version égale à la version du fichier 2, nom du PDF, ids) dont la
  sortie figure dans la réponse ; rappel final mis à jour (plus de generer_themes.py).
- 1.5 (08/11/2026) : types de questions "qcm", "qcu" et "qcm_contraint" (champ
  "nb_bonnes") ; pour les types contraints, seules des mauvaises réponses peuvent
  être ajoutées ; détermination du type des QCM d'annales et gestion des conflits de
  contrainte ; contrôle des types et du nombre de réponses par le script. Ne touche
  pas la structure du fichier 2 : les JSON existants restent valides (type "qcm").
- 1.6 (08/11/2026) : conversion des questions rédactionnelles des annales (« Citez
  3… ») en "qcm_contraint", "qcu" ou "qcm" ; références marquées
  "redactionnelle": true.
- 1.7 (08/11/2026) : un QCM d'annale est repris tel quel, sans aucune proposition
  ajoutée (plus de minimum de 5 mauvaises pour lui ; "qcm" sans bonne réponse
  possible). Les questions ouvertes sont converties en questions à choix sans
  marquage particulier (fin de "redactionnelle" et "partie"). "qcm_contraint" :
  hors QCM d'annale, "bonnes" liste tous les éléments valables et le site en tire
  "nb_bonnes" au hasard ; s'applique aussi aux questions générées.
- 1.8 (08/11/2026) : le type "qcm_contraint" est renommé "qrp" (même règles, même
  champ "nb_bonnes").
- 1.9 (08/11/2026) : la proposition ajoutée par le site est nommée partout « Toutes
  les réponses précédentes sont fausses » ; description à jour de ce que fait le site
  (5 propositions fixes, proposition ajoutée en dernier dans un "qcm" sans bonne
  réponse, jamais de piège dans un QCM d'annale repris tel quel). Ne touche pas la
  structure du fichier 2.
- 1.10 (28/11/2026) : deux modes de questions, champ "mode" ("revision" : une
  question par notion clé d'un chapitre ; "annale" : vraies annales et questions
  générées transversales dans leur esprit, croisant chapitres et cours du thème).
  Toute question est rattachée au chapitre que désigne son énoncé ; les annales sont
  retenues d'après leur sujet principal et non plus d'après leur discipline.
  Suppression du minimum de 5 questions par chapitre et des questions de remplissage.
  Mauvaises réponses construites d'abord par transposition (fait vrai d'un autre
  chapitre ou cours attribué au sujet de la question). Fichiers 2 des autres cours du
  thème acceptés en entrée. Script : contrôle du champ "mode" et des tags des
  questions générées. Ne touche pas la structure du fichier 2 ; les JSON existants
  doivent recevoir le champ "mode" lors de leur prochaine mise à jour.
- 1.11 (28/11/2026) : tout reste dans le cours traité. Les mauvaises réponses par
  transposition et les questions annales générées n'utilisent que ce cours (autres
  pathologies, structures ou chapitres) ; les fichiers 2 des autres cours ne sont
  plus demandés en entrée. Les vraies annales gardent tous leurs items, y compris
  ceux qui relèvent d'un autre cours (tag "hors_cours"). Ne touche pas la structure
  du fichier 2.
- 1.12 (05/12/2026) : chaque proposition porte un "id" (lettre minuscule unique dans
  la question, premier champ) pour le suivi des réponses par le site. Un "id" de
  question ou de proposition est gardé si le sens ne change pas, nouveau sinon, jamais
  réutilisé ; l'ancien JSON est joint pour une mise à jour. Script : contrôle des "id"
  de propositions. Ne touche pas la structure du fichier 2 ; les JSON existants
  reçoivent ces "id" lors de leur prochaine mise à jour.
- 1.13 (05/12/2026) : l'"id" d'une question ne dépend plus du nom de base : tiré au
  hasard ("q-" + 8 caractères) et jamais modifié, comme dans Anki ; les anciens "id"
  ("<nom de base>-NNN") sont gardés tels quels. Claude écrit "id": "" pour toute
  nouvelle question ou proposition, et le script de contrôle les remplit puis réécrit
  le JSON. Le script ne vérifie plus le préfixe des "id". Ne touche pas la structure
  du fichier 2.
- 1.14 (05/12/2026) : deux types à réponse écrite, sans propositions : "qroc" (une
  réponse attendue) et "liste" (toutes les réponses attendues, séparées par des
  virgules). Pas de "mauvaises" ; champ "synonymes" facultatif pour les autres formes
  justes. Le site ignore majuscules, espaces, tirets, apostrophes et ponctuation
  finale, et accepte une réponse juste aux accents près avec un avertissement.
  Script : contrôle de ces types et des synonymes. Ne touche pas la structure du
  fichier 2.
- 1.15 (05/12/2026) : champ "definition": true (après "mode") pour les "qroc" et
  "liste" qui donnent une définition et demandent le terme ; le site les filtre avec
  « Définitions seulement ». Chaque terme défini par le cours donne une telle "qroc".
  Script : contrôle de ce champ. Ne touche pas la structure du fichier 2.
