# Journal des versions des instructions QCM

Règle de numérotation du cours retravaillé (fichier 2) : MAJEUR (+1.0) quand une règle
change sa structure (ajout de figures, nouvelle section) ; MINEUR (+0.1) pour les
ajustements de forme ou de contenu et les reformulations. Le JSON d'un cours reprend la
version de son fichier 2 dans `meta.version`.

## 2.3 (10/12/2026) : cours v7
`instructions-QCM-v2_2.md` devient `instructions-QCM-v2_3.md`.
- Cours v7 : les encadrés « ★ L'essentiel » définissent la Base (un point = une question de
  Base) ; les encadrés « → Liens » inspirent l'Expert.
- Les extraits à surligner se prennent dans le corps du cours, jamais dans les encadrés,
  la carte ou le plan.

## 2.2 (10/12/2026) : questions ouvertes
`instructions-QCM-v2_1.md` devient `instructions-QCM-v2_2.md`.
- Nouveau type `ouverte` : je réponds de tête (zone de texte facultative, non corrigée),
  le site affiche les points clés (« bonnes », 2 à 7) et je coche ceux que j'avais ; juste
  si tous sont cochés, un point non coché compte comme « oublié » dans le suivi. Site :
  `isOpen`, `showOpen`, `?v=37` ; `controle_cours.py` accepte le type.
- « Le type suit l'étage » : la Base en rappel (ouvertes, qroc, listes), la Consolidation
  et l'Expert en discrimination (qcm, qcu, qrp).
- Mise à jour d'un JSON v2.0 ou v2.1 : transformer les qcm de Base qui s'y prêtent.

## 2.1 (10/12/2026) : les trois étages (Base, Consolidation, Expert)
`instructions-QCM-v2_0.md` devient `instructions-QCM-v2_1.md`.
- Les niveaux deviennent les étages d'une pyramide : Base (`facile`, les fondations),
  Consolidation (`modere`), Expert (`difficile`). Valeurs du JSON inchangées, libellés du
  site renommés (`script.js`, `?v=36`).
- Règle « Une notion, un seul étage » : pas de notion retestée à un étage supérieur ;
  « Ce qui ne mérite aucun étage » : détails secondaires réduits à une proposition ou
  supprimés.
- Répartition indicative : environ un tiers de Base.
- Annales : s'inspirer de leur forme pour l'Expert, jamais de leurs questions.
- Mise à jour d'un JSON v2.0 : revoir les étages, fusionner, supprimer ; compte rendu par
  étage.

## 2.0 (08/12/2026) : séparation cours / annales
Deux jeux d'instructions remplacent `instructions-qcm-v1_15.md` :
`instructions-cours-v2_0.md` et `instructions-annales-v2_0.md`.
- **Annales** : un fichier par UE (`<thème>-annales.json`), rangé par sujet (année,
  session), une copie par année. Trois étapes : extraction (`"corrigee": false`, champ
  `items`) ; correction juste après, par la correction officielle sinon par le web
  (`"verifie_web": true`, qui remplace `"hors_cours"`) ; confirmation par le cours au fil
  des cours, le cours faisant foi.
  Champs `discipline`, `discipline_deduite`, `numero`, `ouverte`. Pas de renvoi au cours.
  Tag `"ajoutee"` pour les mauvaises réponses ajoutées à une question ouverte ; plus de tag
  `"annale"`. Les annales corrigées des anciens JSON sont reprises avec leurs ids.
- **Cours** : champ `"niveau"` (`facile`, `modere`, `difficile`), qui remplace `"mode"` ;
  plus de champ `"source"` ni de tags d'annale. Renvoi au cours réduit à
  `{ "surligner": … }` : plus de numéro de page, le site cherche l'extrait dans le PDF.
  Anti-doublon entre cours du même thème (autres JSON ou index produit par `index.py`).
  Les qroc de définition sont réservées aux termes clés.
- Scripts : `controle_cours.py`, `controle_annales.py`, `index.py`.
- Le journal sort des instructions.

## Versions 1.x (résumé)
- 1.0 : version initiale (format JSON, étiquettes, annales, renvois au cours).
- 1.1–1.2 (03/11/2026) : journal des versions, `meta.version` = version du fichier 2.
- 1.3–1.4 (03–05/11/2026) : `meta.cours.fichier` = simple nom du PDF ; script de contrôle
  obligatoire.
- 1.5–1.9 (08/11/2026) : types `qcm`, `qcu`, `qrp` (`nb_bonnes`) ; QCM d'annale repris tel
  quel ; conversion des questions ouvertes ; proposition « Toutes les réponses précédentes
  sont fausses » ajoutée par le site.
- 1.10–1.11 (28/11/2026) : champ `mode` (révision / annale) ; pas de minimum par chapitre ;
  mauvaises réponses par transposition à l'intérieur du cours.
- 1.12–1.13 (05/12/2026) : ids des propositions ; ids de questions aléatoires (`q-` + 8
  caractères) remplis par le script.
- 1.14–1.15 (05/12/2026) : types `qroc` et `liste`, `synonymes`, `"definition": true`.
