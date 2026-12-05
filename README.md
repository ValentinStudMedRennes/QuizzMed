# QuizzMed : créer un cours et son QCM avec Claude

Nov 5, 2026 · @Valentin

## Vue d'ensemble

Un cours complet se fabrique en deux conversations séparées avec Claude, puis un dépôt de trois fichiers sur GitHub et une ligne à compléter dans le programme de l'UE. L'exemple suivi tout du long est le cours de physiologie « VO2 ».

```mermaid
flowchart TB
  subgraph C1["Conversation 1 · le cours"]
    I1["instructions-cours-v6_3.md"] --> CL1(["Claude"])
    D["Diapositives du professeur"] --> CL1
    N["Prise de notes d’un élève"] --> CL1
    CL1 --> R["cardio-physio-vo2-resume.pdf<br/>résumé"]
    CL1 --> F2["cardio-physio-vo2.pdf<br/>fichier 2, la référence du site"]
  end
  subgraph C2["Conversation 2 · le QCM"]
    F2b["cardio-physio-vo2.pdf<br/>le fichier 2, pas le résumé"] --> CL2(["Claude"])
    I2["instructions-qcm-v1_13.md"] --> CL2
    A["Livret d’annales (facultatif)"] --> CL2
    CL2 --> J["cardio-physio-vo2.json"]
  end
  F2 -. "téléchargé puis joint à la conversation 2" .-> F2b
  classDef cle stroke:#2f6fd6,stroke-width:3px
  class F2,F2b cle
```

Le seul fichier qui passe d'une conversation à l'autre est la version complète du cours (le « fichier 2 ») : le QCM y renvoie par numéro de page et par passage surligné.

## Ce qu'il faut avant de commencer

Trois fichiers d'instructions se trouvent à la racine du [dépôt QuizzMed](https://github.com/ValentinStudMedRennes/QuizzMed) ; le reste, c'est vous qui l'apportez.

| Fichier | Où le trouver | Sert à |
| --- | --- | --- |
| `instructions-cours-v6_3.md` | Racine du dépôt | Consignes de la conversation 1 (fabriquer le cours) |
| `instructions-qcm-v1_13.md` | Racine du dépôt | Consignes de la conversation 2 (fabriquer le QCM) |
| `instructions-programme-v1.2.md` | Racine du dépôt | Consignes pour le programme de l'UE (étape 4, seulement si vous passez par Claude) |
| Diapositives du professeur (PDF) | Chez vous | Source du cours |
| Prise de notes d'un élève (PDF) | Chez vous | Source du cours |
| Livret d'annales (PDF, facultatif) | Chez vous | Questions d'annales reprises dans le QCM |

Pour récupérer un fichier d'instructions : l'ouvrir sur GitHub, puis cliquer sur l'icône « Download raw file » en haut à droite du fichier. Prenez toujours la version actuelle du dépôt : son numéro (v6.3, v1.13) finit inscrit dans le cours et le QCM.

Côté Claude, l'option de création de fichiers doit être activée dans les paramètres : Claude doit rendre des PDF et un JSON téléchargeables.

## Étape 1 : la conversation « cours »

Cette conversation transforme les diapositives et les notes en deux PDF propres, dont un sert de référence au site.

1. Ouvrez une **nouvelle conversation** avec Claude, une par cours.
2. Joignez trois fichiers : `instructions-cours-v6_3.md`, les diapositives et la prise de notes.
3. Envoyez un message de ce type (la première ligne est importante, elle fixe le nom et le classement du cours) :

```
Thème : Appareil cardio-vasculaire — Section : Physiologie — Cours : VO2
Suis les instructions du fichier instructions-cours-v6_3.md avec les diapositives et la prise de notes jointes.
```

4. Claude rend deux PDF qui partagent le même nom de base :
   - `cardio-physio-vo2-resume.pdf` : le résumé, en A4 paysage sur 3 colonnes ;
   - `cardio-physio-vo2.pdf` : la version complète, dite « fichier 2 ». C'est elle que le site affiche et dont le QCM sera tiré.
5. Lisez le bilan de sa réponse : désaccords tranchés, points \[Incertain\], schémas illisibles. Demandez les corrections **dans cette même conversation**, avant de passer à l'étape 2.

Téléchargez les deux PDF : le fichier 2 est la seule chose à emporter dans la conversation suivante.

## Étape 2 : la conversation « QCM »

Cette conversation tire du fichier 2 un fichier JSON de questions, que le site sait lire.

1. Ouvrez une **autre nouvelle conversation** : ne continuez pas celle du cours.
2. Joignez `instructions-qcm-v1_13.md`, le **fichier 2** (`cardio-physio-vo2.pdf`, jamais le résumé) et, si vous l'avez, le livret d'annales.
   Pour **mettre à jour** un QCM existant, joignez aussi l'ancien JSON : Claude y reprend les identifiants des questions et des propositions, pour que votre suivi des réponses ne reparte pas de zéro.
3. Envoyez un message de ce type, avec **exactement** la même ligne Thème qu'à l'étape 1 :

```
Thème : Appareil cardio-vasculaire — Section : Physiologie — Cours : VO2
Suis les instructions du fichier instructions-qcm-v1_13.md avec le cours retravaillé joint (et le livret d'annales).
```

4. Claude rend `cardio-physio-vo2.json` et un bilan : sortie du script de contrôle, nombre de questions par chapitre, annales intégrées, items « à vérifier », annales non reprises.
5. Vérifiez que la sortie du contrôle finit par **« CONTRÔLE OK »**. Elle montre aussi `meta.version` (identique à la version du fichier 2) et `meta.cours.fichier` (le seul nom du PDF, sans dossier). Sinon, demandez la correction dans la même conversation : sans version, le site affiche « v? » ; avec un dossier dans le nom, le bouton « 📖 Cours » ne trouve pas le PDF.
6. Notez les annales non reprises : elles appartiennent à un autre cours et serviront dans sa propre conversation QCM.

## Étape 3 : déposer les fichiers sur le dépôt

Trois fichiers à déposer, puis tout se fait seul : le site est à jour quelques minutes après l'envoi.

```mermaid
flowchart TB
  subgraph V["Rendus par Claude"]
    R["cardio-physio-vo2-resume.pdf"]
    P["cardio-physio-vo2.pdf"]
    J["cardio-physio-vo2.json"]
  end
  subgraph G["Dépôt QuizzMed (branche main)"]
    C["cours/cardio/<br/>PDF complet et résumé, sous-dossier libre"]
    DA["data/<br/>un JSON par cours"]
  end
  R -- push --> C
  P -- push --> C
  J -- push --> DA
  PR["programme/ueNN-….json<br/>nom du PDF dans « fichiers » (étape 4)"] -- push --> G
  G -- "à chaque push sur main" --> AC["Action « Déploiement » (automatique)<br/>genindex.py régénère index.json,<br/>puis GitHub Pages publie le site"]
  AC --> S["Site en ligne<br/>le cours apparaît dans l’arbre,<br/>avec son QCM et le bouton Cours,<br/>et passe à ✓ dans le Programme"]
  classDef cle stroke:#2f6fd6,stroke-width:3px
  class S cle
```

Le dossier sous `cours/` est libre : le site retrouve le PDF par son seul nom.

1. Les deux PDF dans un sous-dossier de `cours/` (ex. `cours/cardio/`).
2. Le JSON dans `data/`.
3. Envoyer sur la branche `main` : `git push`, ou sur GitHub « Add file › Upload files » dans le bon dossier.
4. Vérifier dans l'onglet Actions que « Déploiement » a réussi (coche verte).

Il faut les droits d'écriture sur le dépôt ; sinon, transmettez les trois fichiers à son propriétaire. Pour tester en local avant d'envoyer : `python3 serve.py`, puis ouvrir http://localhost:8000 (rien d'autre à lancer : la liste des cours se met à jour en rechargeant la page ; `pip install pypdf` pour voir les versions).

## Étape 4 : cocher le cours dans le programme

Le volet « 📋 Programme des cours » du site liste les cours prévus au planning de chaque UE, avec ✓ (à jour) ou ✗. Il ne devine pas quel PDF correspond à quel cours du planning : tant que vous ne l'indiquez pas, le nouveau cours reste ✗, même si son QCM est en ligne.

1. Ouvrez le fichier de l'UE dans `programme/` (ex. `programme/ue19-cardiovasculaire.json`).
2. Trouvez l'entrée du cours (ex. « Physiologie ») et mettez le nom du PDF complet dans `fichiers` :

```json
"fichiers": ["cardio-physio-vo2.pdf"],
```

3. Envoyez la modification sur `main`, comme à l'étape 3.

Le nom est celui du fichier 2, recopié exactement, sans dossier et jamais le `-resume.pdf`. Un cours du planning peut citer plusieurs PDF (`["cardio-physio-mecahemo.pdf", "cardio-physio-vo2.pdf"]`). Le plus simple est de modifier la ligne directement sur GitHub (icône crayon sur le fichier). Vous pouvez aussi demander à Claude, dans une nouvelle conversation, en joignant `instructions-programme-v1.2.md` :

```
Suis le § 5 du fichier instructions-programme-v1.2.md : rattache le nouveau cours cardio-physio-vo2.pdf au programme de l'UE19.
```

Si l'UE n'a pas encore de fichier dans `programme/`, il se crée une fois pour toutes à partir du planning PDF de l'UE, avec le même fichier d'instructions.

## Pièges à éviter

| Erreur | Ce qui se passe | À faire |
| --- | --- | --- |
| Ligne Thème différente entre les deux conversations | Le cours apparaît sous un thème à part sur le site | Copier-coller la même ligne |
| Régénérer le fichier 2 après avoir fait le QCM | Les renvois de page et les passages surlignés deviennent faux | Refaire aussi le QCM : joindre l'ancien JSON et demander une mise à jour |
| Donner le résumé à la conversation QCM | Les renvois pointent vers le mauvais PDF | Toujours joindre le fichier 2 |
| Deux PDF du même nom dans deux dossiers | Le site affiche une erreur et aucun lien vers le cours | Un nom de base unique par cours |
| Tout faire dans une seule conversation | Contexte trop long, consignes mélangées | Une conversation par étape et par cours |
| Pas de « CONTRÔLE OK » dans la réponse de la conversation QCM | « v? » dans le volet Programme, ou bouton Cours en erreur | Demander à Claude de lancer le contrôle et de corriger |
| Oublier l'étape 4 | Le cours reste ✗ dans le volet Programme | Mettre le nom du PDF dans `fichiers` du programme de l'UE |
| Fichiers modifiés sur l'ordinateur mais pas envoyés | Le site en ligne ne voit pas le cours | Vérifier sur GitHub que les fichiers sont dans `cours/` et `data/` sur `main` |

Suivi des réponses (en local seulement) : avec `python3 serve.py`, chaque réponse validée est enregistrée dans `mes-stats.json`, à la racine du dépôt (jamais envoyé sur GitHub). Le site s'en sert pour le bouton « 📊 Suivi des révisions » et pour choisir les questions du QCM (répétition espacée). Sur le site en ligne, rien n'est enregistré.

Pour contrôler l'ensemble, `python3 diag.py` (en local, après `pip install pypdf`) liste chaque cours avec ses versions et signale QCM manquant, PDF en double ou versions qui ne concordent plus.
