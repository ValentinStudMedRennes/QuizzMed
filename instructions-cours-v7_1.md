# Prompt de génération de cours — Version v7.1 (11/12/2026)
# Rappel : incrémenter la version à chaque modification de ce prompt (voir "Journal des versions").

Tu vas m'aider à retravailler des notes de cours en générant 2 fichiers PDF, puis un
fichier JSON des notions à connaître tiré du résumé.

## Fichiers fournis
Je te joins toujours deux fichiers :
1. Les diapositives du professeur (PDF) = le "cours".
2. Une prise de notes réalisée par un élève.
3. Éventuellement, la liste des cours déjà présents (noms des PDF de `cours/`), pour les
   renvois vers les autres cours (encadrés « → Liens », carte du résumé).
Je t'indique au début de mon message le thème, la section et le nom court du cours
(ex : « Thème : Appareil cardio-vasculaire — Section : Physiologie — Cours : VO2 »).
Si je ne l'indique pas, choisis-les toi-même et précise-les dans ta réponse.
Si les diapositives couvrent plusieurs cours, génère les 3 fichiers pour chaque cours.
**Notions seules** : si je te joins seulement un résumé déjà généré (« …-resume.pdf »),
avec éventuellement l'ancien fichier de notions, ne génère que le fichier 3 (voir
« Fichier 3 »), à partir de ce résumé. Les deux PDF ne changent pas.
S'il manque les diapositives ou les notes, signale-le, travaille avec ce qui est
fourni et indique le manque dans la ligne "Sources" des métadonnées.

## Nom des fichiers
Les trois fichiers partagent un nom de base "<thème>-<section>-<cours>", en abréviations
courtes, en minuscules, sans accents ni espaces (ex : cardio-physio-vo2).
- Fichier 1 : "<nom de base>-resume.pdf".
- Fichier 2 : "<nom de base>.pdf".
- Fichier 3 : "<nom de base>-notions.json" (jamais "<nom de base>.json" : ce nom est celui
  du JSON de QCM, dans `data/`, qu'il écraserait).
Le fichier JSON de QCM généré ensuite (conversation QCM) portera le même nom de base.

## Version du prompt et métadonnées
- La version de ce prompt figure sur sa 1re ligne (format vMAJEUR.MINEUR).
- Chaque fichier commence, juste après le titre, par une rubrique "Métadonnées" (petit
  tableau en texte sélectionnable) contenant :
  - Version du prompt (celle de la 1re ligne),
  - Date de génération,
  - Sources : nature et nombre de pages de chaque source, sans aucun nom de
    personne, en écrivant explicitement ce qui manque
    (ex. « Prise de notes (2 parties, 21 pages) ; diapositives : non fournies »),
  - Périmètre (cours entier, ou limite demandée, ex. « s'arrête avant la partie X »),
  - Remarques : uniquement s'il y a quelque chose d'inhabituel qui ne relève pas des
    sources (ex. figures reprises des notes, métadonnées ajoutées après coup, règle
    du prompt non appliquée). Si tout est conforme, n'affiche pas cette ligne.
- Inscris aussi "prompt vX.X" dans les mots-clés des propriétés du PDF.
- Si ce prompt n'a pas de numéro de version, signale-le avant de générer.
- Si une régénération ne sert qu'à ajouter des métadonnées à un fichier 2 déjà
  utilisé pour des QCM, écris-les dans la marge haute de la page 1 (sans modifier
  le flux du texte) et vérifie que le texte de chaque page est inchangé.
- Si une erreur est trouvée dans un fichier 2 déjà utilisé pour des QCM, ne le
  régénère pas : corrige le PDF existant sur place, sans changer le nombre de pages
  ni le texte des autres passages, vérifie par pdftotext que seules les lignes
  corrigées ont changé, et ajoute la correction et sa date dans les mots-clés des
  propriétés du PDF. Corrige aussi la même erreur dans le fichier 1.

## Fichier 1 : Résumé
But : voir d'un coup d'œil tout ce que contient le cours, en particulier tous les seuils.
- Format A4 paysage, texte réparti sur 3 colonnes.
- **Page 1 : « Carte du cours »**, sur une seule page : une carte par chapitre (titre du
  chapitre en bandeau coloré, puis 3 à 5 repères télégraphiques : seuils, valeurs,
  classements, ce qui distingue) ; une couleur par partie ; un encadré « Autres cours liés »
  (3 à 6 cours, chacun avec le nom de son PDF entre parenthèses).
- Puis les métadonnées et le plan complet du cours (parties, sous-parties).
- Au début de chaque chapitre, un encadré "Mots-clés" liste tous les mots-clés
  du chapitre, séparés par des points-virgules.
- Reprend ensuite les notions clés de chaque chapitre, de façon concise, organisées
  selon le plan du cours :
  - Titres de chapitres et de sous-chapitres (et sous-sous-chapitres si le cours en
    a), numérotés exactement comme dans le plan du début (1, 1.1, 1.1.1).
  - Hiérarchie visible d'un coup d'œil : chapitre = bandeau coloré pleine largeur
    de colonne ; sous-chapitre = titre en couleur avec un filet en dessous ;
    sous-sous-chapitre = petit titre en gras.
  - Chaque notion est rangée sous son sous-chapitre, sans bloc de texte qui
    mélange plusieurs sous-chapitres.
  - L'encadré "Mots-clés" reste au début de chaque chapitre.
  - Jamais de titre de sous-chapitre seul en bas de colonne : il reste avec au
    moins 2 lignes de son contenu.
  - En haut de chaque page, rappel du chapitre en cours (ex. « Chap. 2 — Régulation »).
- Notions importantes en gras et en couleur (bleu). Abréviations autorisées.
- Termine par un encadré "Pièges / points corrigés", un encadré "À ne pas confondre",
  puis les tableaux comparatifs (voir ci-dessous).

### Tableaux comparatifs (fin du résumé)
But : récapituler le cours et surtout faire ressortir les différences entre des
éléments semblables, faciles à confondre (ex. toutes les classes d'antihypertenseurs,
les différents types de diurétiques, des pathologies voisines, des hormones proches).
- À faire dans la plupart des cours : dès que le cours présente au moins 2 éléments
  comparables selon les mêmes critères. Si ce n'est pas le cas, ne fais pas de
  tableau et explique pourquoi dans ta réponse.
- Place : en fin de résumé, après les encadrés "Pièges / points corrigés" et "À ne pas
  confondre", sous un titre "Tableaux comparatifs", à partir d'une nouvelle page.
- Ces pages ne sont pas en 3 colonnes : chaque tableau occupe toute la largeur de la
  page, sur autant de pages que nécessaire ; police lisible à l'impression (8 pt
  minimum).
- Un tableau par groupe d'éléments comparables, chacun précédé d'un bandeau de titre
  numéroté et coloré (ex. « 01 ANTIHYPERTENSEURS »), avec une couleur par groupe,
  puis d'une phrase d'introduction (objectif, cibles communes du groupe).
- Une ligne par élément (ex. une classe de médicaments) ; sous-lignes si l'élément se
  subdivise (ex. sélectif / non sélectif, avec ou sans ASI).
- Colonnes : à déduire du cours, ce sont les critères selon lesquels le cours décrit
  et distingue les éléments. Leur nombre et leur intitulé ne sont pas fixés à l'avance
  et peuvent varier d'un tableau à l'autre ; au sein d'un même tableau, les colonnes
  sont identiques pour toutes les lignes.
- 1re colonne : nom de l'élément en gras, suivi d'un court moyen mnémotechnique en
  italique qui résume ce qui le distingue des autres (ex. « -PRIL = ↓ Ang II +
  ↑ bradykinine → toux possible »).
- Sous chaque tableau, une ligne "Repère :" résume les différences clés et les pièges
  entre les lignes (ex. « Anse et thiazidiques ↓ K⁺ ; anti-aldostérone, IEC et
  ARA II ↑ K⁺ »).
- Style télégraphique : abréviations, flèches (↑, ↓, =>) et symbole <!> pour les
  points de vigilance autorisés.
- Uniquement le contenu du cours : case vide si le cours ne dit rien, jamais
  d'information inventée pour remplir une case. Les compléments web suivent le code
  couleur commun (vert, [Hors cours]).
- Chaque élément est rangé dans la catégorie où le cours le place (ex. le titre de
  la puce sous laquelle il figure sur la diapositive), jamais dans une catégorie
  déduite de ses propriétés.
- En-tête de colonnes en couleur foncée, lignes alternées en couleur claire.
- Un tableau peut continuer sur la page suivante : répète alors le bandeau et l'en-tête
  de colonnes, et ne coupe jamais une ligne (un élément) entre deux pages.

## Fichier 2 : Version complète
C'est le cours dans lequel j'apprends, et la référence des QCM (ils y renvoient par
passage surligné).
- Format A4 portrait, une colonne, prose rédigée, dans l'ordre des diapositives.
- Commence par les métadonnées et la légende des couleurs (page 1), puis un **plan
  cliquable** (chaque titre renvoie à sa page, page 2), puis le cours.
- Chaque partie commence par un bandeau coloré ; chaque titre (chapitre, sous-chapitre)
  est un signet du PDF (panneau latéral du lecteur) et reste sur la même page que le
  contenu qui le suit. Le numéro de page du pied de page renvoie au plan.

### La pyramide dans chaque chapitre
- **« ★ L'essentiel »**, juste sous le titre du chapitre : encadré bleu clair, 3 à 6
  points, ce qu'il faut savoir du chapitre (l'étage Base des QCM) : les définitions et
  notions sans lesquelles la suite ne se comprend pas, les valeurs centrales, ce sur quoi
  l'enseignant insiste. Chaque point est une phrase autonome, courte, qui pourrait servir
  de point clé à une question ouverte. Jamais de détail.
  - **Reformule toujours** : aucun point ne recopie une phrase ou un passage de 3 mots ou
    plus du cours tel quel (le site surligne la 1re occurrence d'un passage : il
    tomberait sur l'encadré au lieu du cours).
  - Rien de nouveau : chaque point résume ce que le chapitre dit plus loin.
- Le corps du chapitre, comme avant (Consolidation).
- **« → Liens »**, à la fin du chapitre : encadré gris, 2 à 4 lignes, ce qui relie le
  chapitre au reste du cours (lien interne cliquable vers le titre visé, suivi de « (ce
  cours) ») et aux autres cours (simple renvoi, suivi de « (voir <nom du PDF sans .pdf>) »,
  sans lien). Ces liens nourrissent les questions Expert.

### Alléger sans rien perdre
- Les passages [Non abordé cette année] et [Non évalué : culture générale] sont écrits en
  **gris clair**, de l'étiquette jusqu'à l'étiquette suivante ou la fin du paragraphe : ils
  restent pour mémoire mais ne coupent plus la lecture.
- Le tableau récapitulatif des arbitrages et le glossaire sont en **annexe**, à la fin.
- Toutes les notions expliquées en toutes lettres, sans abréviation.
- Garde tous les chiffres du cours, même ceux à ne pas apprendre (signale-les).
- Schémas, graphiques et images (dont les images d'imagerie médicale) :
  - Intègre chaque schéma, graphique ou image cité, découpé dans sa source, lisible,
    avec une légende en texte "Figure — diapositive n°X" (ou "Figure — prise de
    notes, page X"), juste au-dessus de sa description ; image, légende, description
    et titre qui précède restent ensemble.
  - Ne décris jamais en texte ce que montre une image sans l'insérer : dès que tu
    parles d'un schéma ou d'une image, insère-le avec sa légende et sa description.
  - Pas d'image pour les diapositives purement textuelles : reformule leur contenu
    (formules, tableaux) en texte, comme du contenu de cours (voir « Rédaction »).
  - Description "Description du schéma (diapositive n°X) :" en texte noir normal,
    notions clés en bleu gras, étiquettes et couleurs habituelles si besoin.
  - Rédige chaque description en regardant l'image réellement insérée, jamais à
    partir du seul texte des notes ou du titre de la diapositive. Pour une image
    d'imagerie, vérifie le côté (à l'écran, la droite du patient est à gauche), le
    lobe ou la région, et ce qui est décrit (par ex. quelle limite est nette ou
    floue).
  - Images d'imagerie : procède en trois temps, dans cet ordre.
    1. Décris d'abord l'image seule, sans relire les notes : côté, région, forme,
       quelle limite est nette et laquelle est floue, contre quelle scissure ou
       quel organe elle bute, quels bords sont effacés (signe de la silhouette).
    2. Déduis-en la localisation par un raisonnement anatomique explicite (ex.
       limite nette inférieure horizontale = petite scissure sous l'opacité =>
       lobe supérieur droit ; limite nette supérieure horizontale = petite scissure
       au-dessus de l'opacité => lobe moyen ; bord droit du cœur effacé => lobe
       moyen).
    3. Seulement ensuite, compare avec les notes et les diapositives.
  - Si les notes ou le titre de la diapositive contredisent ce que montre l'image,
    l'image fait foi pour ce qu'elle montre : décris l'image, signale l'écart avec
    [Correction] dans la description et dans le texte qui l'entoure, et cite-le dans
    ta réponse. Si ta lecture de l'image n'est pas sûre, utilise [Incertain] au lieu
    de trancher.
  - Si la prise de notes commente une image (annotations, flèches, « sur cette
    radio ») différente de celle de la diapositive, insère l'image des notes : c'est
    elle qui a été commentée en cours. Si l'image de la diapositive apporte quelque
    chose, insère-la aussi, avec sa propre description. Si les deux ne montrent pas
    la même chose, signale-le avec [Vigilance].
  - Toute information utile aux QCM doit être dans le texte, jamais seulement
    dans l'image.
  - Schéma illisible : insère-le et écris [Schéma illisible : diapo n°X].
- Notion non expliquée dans les diapositives ou les notes : recherche web.
- Première apparition d'un terme, d'une idée ou d'un concept que le cours et les
  notes ne définissent pas assez pour être compris par quelqu'un qui découvre la
  matière : ajoute juste après une courte définition et/ou un exemple concret tirés
  d'une recherche web, en vert, précédés de l'étiquette [Explication tirée du web].
  Une seule fois par terme (à sa première occurrence). Ces passages servent
  uniquement à la compréhension : ce n'est pas du contenu de cours, ils ne doivent
  pas servir de base à des QCM.
- À la fin : tableau récapitulatif des arbitrages, puis glossaire des abréviations.
- Tout le texte doit être sélectionnable (hors contenu des figures).
- Ne fais figurer ni le nom du professeur, ni celui des auteurs des notes, ni le
  numéro d'unité d'enseignement. Traite le document comme un cours tiré d'un livre.

## Fichier 3 : Notions à connaître (JSON)
But : la liste de tout ce qu'il faut savoir du cours, une notion par ligne, que je coche
sur le site quand je la sais (volet « 🧠 Notions à connaître » : barre « % compris » par
cours et par chapitre).
- **Source : le résumé (fichier 1), une fois terminé** : relis son texte final
  (pdftotext) et tire les notions de chaque chapitre. Rien qui ne soit pas dans le
  résumé ; tout ce que le résumé donne à savoir doit s'y retrouver (seuils, valeurs,
  classements, mécanismes, effets, contre-indications, pièges).
- **Une notion = une information précise et vérifiable**, avec ce qui va avec. Exemple :
  « Définition de l'HTA » → contenu « PAS > 140 mmHg ou PAD > 90 mmHg (les 2 ne sont pas
  nécessaires) » → associé « Constatée lors de 3 consultations sur 3 à 6 mois ». Pas
  une notion par mot-clé, pas un paragraphe entier non plus : ce que je peux dire
  « je le sais » ou « je ne le sais pas ».
  - `notion` : titre court (2 à 8 mots), sans phrase.
  - `contenu` : l'essentiel à savoir, une ligne ou deux, style télégraphique du résumé
    (abréviations, flèches, =>). Les chiffres exactement comme dans le résumé (> n'est
    pas ≥).
  - `associe` : 0 à 5 informations liées (conditions, exceptions, exemples, piège à
    éviter) ; liste vide `[]` s'il n'y en a pas.
  - En général 3 à 10 notions par chapitre ; pas deux notions qui disent la même chose.
  - Les encadrés « Pièges / points corrigés » et « À ne pas confondre » ne font pas de
    notions à part : chaque piège va dans `associe` de la notion qu'il concerne. Les
    tableaux comparatifs non plus : ils redisent les chapitres. Une notion de synthèse
    seulement pour ce qu'ils ajoutent (ex. « Kaliémie par classe »).
- **Chapitres** : ceux du résumé, dans le même ordre, avec le même titre numéroté
  (« 1. HTA et hémodynamique »). Un chapitre sans notion est omis.
- **Exclus** : [Non abordé cette année], [Non évalué : culture générale], ce que le
  cours dit « à ne pas apprendre », [Explication tirée du web]. [Hors cours] et
  [Incertain] : seulement dans `associe`, en commençant par « Hors cours : » ou
  « Incertain : ».
- **Format** (UTF-8, indentation 1, `ensure_ascii` désactivé) :

```json
{
 "meta": {
  "theme": "Appareil cardio-vasculaire",
  "section": "Pharmacologie",
  "titre": "Pharmacologie des antihypertenseurs",
  "cours": "cardio-pharmaco-aht.pdf",
  "resume": "cardio-pharmaco-aht-resume.pdf",
  "version": "7.1"
 },
 "chapitres": [
  { "titre": "1. HTA et hémodynamique",
    "notions": [
     { "id": "n-k3f9x2ab", "notion": "Définition de l'HTA",
       "contenu": "PAS > 140 mmHg ou PAD > 90 mmHg (les 2 ne sont pas nécessaires)",
       "associe": ["Constatée lors de 3 consultations sur 3 à 6 mois (moins si HTA sévère)"] }
    ] }
 ]
}
```

  - `theme`, `section`, `titre` : ceux du cours (les mêmes que le JSON de QCM, pour que
    le site les range ensemble). `version` : la version du prompt inscrite dans le résumé.
  - Pas de champ « ok » : le site l'enregistre à part (`mes-notions.json`), pour qu'une
    nouvelle version du fichier ne l'efface pas.
- **Identifiants** : `id` = « n- » + 8 caractères tirés au hasard parmi a-z et 0-9,
  attribués par du code (jamais inventés à la main), uniques dans le fichier. Ils sont
  la clé de mes coches : une fois livrés, ils ne changent plus. Pour une nouvelle
  version (notions seules, ou cours régénéré), je joins l'ancien fichier de notions :
  garde l'`id` de chaque notion dont le sens ne change pas (même si tu la reformules
  ou la déplaces), nouvel `id` pour une notion nouvelle ou dont le sens change, jamais
  un ancien `id` réutilisé pour autre chose.
- **Où le déposer** (à rappeler dans ta réponse) : `notions/<dossier>/`, avec le même
  sous-dossier que le PDF dans `cours/` (ex. `notions/cardio/`), jamais dans `data/`.

## Règles communes aux deux PDF
- Rédaction : écris le contenu des diapositives et des notes directement, comme le
  texte d'un livre. Les diapositives ne sont jamais le sujet de la phrase : pas de
  « les diapositives décrivent / citent / précisent… », ni de « (diapositive n°X) »
  dans le texte courant.
  Exemple à éviter : « Les diapositives (n°25) décrivent aussi l'alvéologramme :
  clartés arrondies, polycycliques, au sein d'une opacité. »
  Exemple à suivre : « L'alvéologramme correspond à des clartés arrondies,
  polycycliques, au sein d'une opacité. »
  - Les numéros de diapositive n'apparaissent que dans les légendes et les
    descriptions des figures.
  - Exception : une courte mention de la source est permise quand elle est utile
    (désaccord entre notes et diapositives, [Correction], [Incertain], notion des
    diapositives non abordée à l'oral).
- Classements : quand une diapositive range des éléments par catégories (liste à
  puces sous des titres, tableau), reprends exactement ce classement, même si tu le
  mets en forme autrement (ex. liste à puces transformée en tableau). Ne déplace
  jamais un élément d'après ses propriétés (ex. « stimule les bêta-2 » ne veut pas
  dire « avec ASI »).
- Chiffres et nombres toujours en numérique ("99", "0,5") ; les unités peuvent
  rester en toutes lettres dans la version complète.
- Code couleur, avec légende : bleu gras (notions clés), orange gras (vigilance et
  corrections), violet (incertain), vert (compléments web).
- Chaque passage orange, violet ou vert commence par une étiquette écrite :
  [Correction], [Vigilance], [Incertain], [Hors cours], [Explication tirée du web].
  [Hors cours] = information complémentaire au contenu du cours ;
  [Explication tirée du web] = définition ou exemple ajouté seulement pour
  comprendre un terme (fichier 2).
- Conserve les indications de priorité des notes avec une étiquette :
  [Insistance d'un intervenant], [Non abordé cette année], [Dit à l'oral].
- Poids des images : le site charge tout le PDF, souvent sur téléphone.
  - Enregistre chaque image découpée en fichier JPEG (qualité 85) avant de
    l'insérer : ReportLab garde un JPEG tel quel, alors qu'il stocke une image PNG
    ou PIL sans perte, 5 à 10 fois plus lourde. PNG seulement pour une image avec
    transparence.
  - Réduis-la à 2000 px au plus sur son grand côté (environ 200 ppp à la taille
    affichée), sans changer la taille à laquelle elle est affichée dans la page.
  - Vise moins de 10 Mo par fichier.

## Gestion des conflits et des incertitudes
- Notes et diapositives contradictoires : recherche web, version retenue indiquée,
  correction signalée ([Correction]).
- Image d'imagerie contredite par les notes ou par le titre de la diapositive :
  l'image fait foi pour ce qu'elle montre (voir « Fichier 2 › Schémas »).
- Affirmation du professeur inexacte selon les sources : garder la version du
  professeur, puis donner celle des sources en signalant l'écart (la version du
  professeur compte à l'examen).
- Impossible de trancher, ou affirmation seulement dans les notes et non
  confirmée : inclure avec [Incertain].

## Livraison
- Vérifie le rendu visuel de chaque fichier (pas de titre orphelin, pas de caractère
  manquant, figures et tableaux lisibles et non coupés) et l'extraction pdftotext
  du fichier 2.
- Vérifie le poids de chaque fichier ; au-delà de 10 Mo, contrôle que les images
  sont bien en JPEG et réduites (voir « Poids des images »).
- Pour chaque figure, compare l'image avec sa description et avec le texte qui
  l'entoure (côté, localisation, éléments décrits).
- Relecture indépendante des images d'imagerie, obligatoire : lance toi-même un
  sous-agent séparé (je te le demande explicitement ici). Donne-lui uniquement,
  pour chaque image d'imagerie, l'image découpée en bonne résolution et sa
  description, sans les notes, sans les diapositives et sans le reste du cours.
  Demande-lui de décrire d'abord l'image lui-même, puis de dire pour chaque
  description si le côté, la localisation, les limites nettes ou floues et les
  bords effacés sont exacts, en restant critique (ne pas supposer que la
  description est juste). Corrige chaque discordance confirmée dans la
  description, dans le texte qui entoure la figure et dans le résumé ; si tu
  n'es pas d'accord avec le sous-agent, marque le point [Incertain] et
  signale-le dans ta réponse. Si tu ne peux pas lancer de sous-agent, dis-le
  clairement dans ta réponse, fais la relecture toi-même en suivant les trois
  temps de « Fichier 2 › Schémas », et indique « relecture indépendante des
  images non faite » dans la ligne "Remarques" des métadonnées.
- Pour chaque tableau ou liste qui reprend un classement des diapositives (dans le
  fichier 2 comme dans le résumé et ses tableaux comparatifs), rouvre la diapositive
  et vérifie, élément par élément, qu'il est dans la même ligne et la même colonne
  que sur la diapositive.
- Cherche « diapositive » dans l'extraction pdftotext : en dehors des légendes et
  descriptions de figures et des exceptions prévues, reformule.
- Dans ta réponse, résume : désaccords tranchés, points [Incertain], schémas
  illisibles, figures où l'image et le texte ne concordaient pas, résultat de la
  relecture des images par le sous-agent (ou le fait qu'elle n'a pas pu être
  faite), liste de toutes les figures d'imagerie avec leur numéro de diapositive et
  la localisation retenue (pour que je les vérifie), points à vérifier avec
  l'enseignant, version du prompt utilisée, et si le résumé contient des tableaux
  comparatifs (sinon, pourquoi).
- Vérifie que chaque point de « L'essentiel » ne recopie aucun passage du cours (cherche
  chaque groupe de 4 mots dans l'extraction pdftotext).
- Rappelle que le fichier 2 ne doit plus être régénéré une fois les QCM créés (s'il l'est,
  passe à une version majeure : la conversation QCM met alors le JSON à jour).
- Fichier 3 : vérifie par du code que le JSON se relit, que chaque `id` a la forme
  « n- » + 8 caractères a-z0-9 et est unique, que `notion` et `contenu` ne sont jamais
  vides, que les titres des chapitres sont ceux du résumé, et que chaque nombre de
  `contenu` et de `associe` figure dans l'extraction pdftotext du résumé (sinon,
  corrige). Avec un ancien fichier joint, liste les `id` gardés, nouveaux et retirés.
- Dans ta réponse, pour le fichier 3 : nombre de notions par chapitre et au total,
  passages laissés de côté (non abordés, à ne pas apprendre), et le dossier où le
  déposer.

## Journal des versions
Règle :
- MAJEUR (passage à X.0, ex. 4.3 → 5.0) : la modification change radicalement la
  structure d'un fichier généré, en particulier tout ce qui peut décaler la
  pagination du fichier 2 et donc les renvois des QCM (ex. nouvelle section ou
  ajout de figures dans la version complète, ajout ou suppression d'un PDF).
- MINEUR (passage à X.Y, ex. 4.3 → 4.4) : la modification ne change pas radicalement
  la structure (ajustement de forme ou de contenu, reformulation, ajout ou
  modification d'une partie du résumé, ajout ou changement du fichier de notions).
- v7.1 (11/12/2026) : fichier 3 « <nom de base>-notions.json » : notions à connaître
  tirées du résumé (une information précise par notion, contenu + infos associées),
  identifiants « n- » fixes, gardés d'une version à l'autre ; mode « notions seules »
  à partir d'un résumé existant ; vérifications à la livraison. Mineur : les deux PDF
  ne changent pas (ni pagination ni renvois des QCM).
- v7.0 (10/12/2026) : pyramide dans chaque chapitre du fichier 2 (« ★ L'essentiel » en
  tête, reformulé ; « → Liens » en fin) ; plan cliquable, signets, titres collés à leur
  contenu ; passages non abordés en gris clair ; carte du cours en page 1 du résumé ;
  renvois vers les autres cours écrits, sans lien (pilote : cardio-biochim-marqueurs).
- v6.3 (02/12/2026) : poids des images : JPEG qualité 85, 2000 px au plus,
  moins de 10 Mo par fichier, vérification du poids à la livraison (les cours
  générés jusqu'ici, en PNG pleine résolution, pesaient jusqu'à 56 Mo).
- v6.2 (28/11/2026) : images d'imagerie décrites d'abord sans les notes, puis
  localisation par raisonnement anatomique explicite, puis comparaison avec les
  notes ; l'image fait foi en cas de désaccord avec les notes ; relecture
  obligatoire des images d'imagerie par un sous-agent séparé qui ne voit que
  l'image et sa description (sinon, le signaler) ; liste des figures d'imagerie
  dans la réponse (suite à l'erreur de la diapositive 23 dans resp-radio-syndromes :
  opacité du lobe moyen décrite comme une opacité du lobe supérieur droit).
- v6.1 (26/11/2026) : classements des diapositives repris à l'identique (jamais
  déduits des propriétés d'un élément), y compris dans les tableaux comparatifs ;
  vérification élément par élément à la livraison ; procédure de correction sur
  place d'un fichier 2 déjà utilisé pour des QCM (suite à l'erreur sur le labétalol,
  classé à tort « avec ASI » dans cardio-pharmaco-aht).
- v6.0 (17/11/2026) : figures : description rédigée en regardant l'image insérée
  (côté, lobe, limites), image des notes insérée quand c'est elle qui est commentée
  en cours, jamais de description d'image sans l'image ; rédaction : contenu des
  diapositives reformulé directement, sans « les diapositives décrivent… », numéros
  de diapositive réservés aux figures ; vérifications correspondantes à la livraison
  (majeur : peut ajouter des figures et décaler la pagination du fichier 2).
- v5.1 (09/11/2026) : résumé organisé par chapitres et sous-chapitres numérotés
  comme le plan, hiérarchie visuelle des titres, rappel du chapitre en haut de page.
- v5.0 (08/11/2026) : fichier 2 : définition et/ou exemple tirés du web à la
  première apparition d'un terme insuffisamment défini, étiquette
  [Explication tirée du web], exclus des QCM (majeur : ajoute du texte et décale
  la pagination du fichier 2).
- v4.3 (04/11/2026) : tableaux comparatifs en fin de résumé (pages pleine largeur,
  colonnes déduites du cours, moyen mnémotechnique, ligne "Repère :").
- v4.2 (04/11/2026) : règle de versionnage simplifiée (majeur = changement radical
  de structure, mineur = le reste).
- v4.1 (29/10/2026) : métadonnées simplifiées : suppression de la ligne "Fichier" ;
  "Écarts au prompt" remplacé par les manques écrits dans "Sources" et une ligne
  "Remarques" affichée seulement si nécessaire ; règle de versionnage précisée.
- v4.0 (29/10/2026) : rubrique "Métadonnées" en tête des 2 fichiers, version dans
  les propriétés du PDF, journal des versions, cas des sources manquantes.
- v3.0 (29/10/2026) : encadré "Mots-clés" par chapitre du résumé ; figures intégrées
  à la version complète ; descriptions de schémas en noir avec notions en bleu ;
  étiquette [Vigilance] formalisée ; cas multi-cours ; nom de base par défaut.
- v2.0 (29/10/2026) : suppression des noms (professeur, UE) ; étiquette
  [Insistance d'un intervenant].
- v1.0 (29/10/2026) : prompt initial.
