# Spécifications fonctionnelles : « Mini-aventure à choix »

> Ce document décrit **ce que fait** l'application, fonctionnalité par fonctionnalité. L'architecture technique est définie à part.
> Version du 3 décembre 2026.

## Sommaire

1. [Consignes du test](#1-consignes-du-test)
2. [Utilisateur et parcours](#2-utilisateur-et-parcours)
3. [Règles d'une aventure](#3-règles-dune-aventure)
4. Fonctionnalités
   - [F1 Saisie de l'idée](#f1-saisie-de-lidée)
   - [F2 Génération](#f2-génération)
   - [F3 Graphe](#f3-graphe)
   - [F4 Édition des textes](#f4-édition-des-textes)
   - [F5 Vérification des règles et de l'accessibilité](#f5-vérification-des-règles-et-de-laccessibilité)
   - [F6 Lecture](#f6-lecture)
   - [F7 Export Ink](#f7-export-ink)
   - [F8 Tests automatisés](#f8-tests-automatisés)
   - [F9 Avertissement avant de quitter](#f9-avertissement-avant-de-quitter)
5. [Hors périmètre général](#5-hors-périmètre-général)

---

## 1. Consignes du test

> Créer une mini-aventure à choix. Un auteur saisit une idée ; le système (via LLM) génère une aventure de 4 à 6 scènes, avec des choix et deux fins possibles. L'auteur peut la jouer dans une interface simple, modifier les textes et les choix, puis l'exporter. Vérifie que les choix et les fins sont accessibles.
>
> Les histoires utilisent le format Ink (.ink), en entrée et en sortie lorsque pertinent. Prévois un exemple pour tester ton parcours complet. Une interface web est privilégiée lorsque pertinente. Un fonctionnement local suffit.

| Consigne | Fonctionnalité |
|---|---|
| L'auteur saisit une idée | F1 |
| Un LLM génère 4 à 6 scènes, des choix, deux fins | F2, règles § 3 |
| L'auteur joue l'aventure | F6 |
| L'auteur modifie les textes et les choix | F4 |
| L'auteur exporte | F7 |
| Les choix et les fins sont accessibles | F5, F8 |
| Ink en entrée et en sortie « lorsque pertinent » | Sortie : F7. Entrée : non retenue (voir F7) |
| Un exemple pour tester le parcours complet | F8 |
| Interface web, fonctionnement local | Toute l'application |

Le graphe (F3) n'est pas demandé par la consigne : c'est un ajout pour rendre la structure de l'aventure visible.

---

## 2. Utilisateur et parcours

**Utilisateur unique : l'auteur.** Il écrit une idée en français ou en anglais, obtient une aventure, en voit la structure, la joue, corrige les textes et l'exporte en `.ink`. Il n'y a pas de joueur distinct : l'auteur joue lui-même son aventure.

**Parcours**
1. L'auteur ouvre l'application en local.
2. Il saisit une idée (F1) et clique sur **Générer** (F2).
3. Le titre de l'aventure et le graphe s'affichent (F3), avec un bandeau de vérification (F5).
4. Il modifie les textes (F4).
5. Il clique sur **Jouer** (F6), parcourt l'aventure, puis quitte la lecture.
6. Il corrige et rejoue autant de fois que nécessaire.
7. Il clique sur **Exporter** et récupère le fichier `.ink` (F7).

---

## 3. Règles d'une aventure

Ces règles sont imposées à la génération (F2), vérifiées en continu (F5) et par les tests (F8).

| Réf | Règle |
|---|---|
| R1 | 4 à 6 scènes au total, **les 2 fins comprises** (donc 2 à 4 scènes non finales) |
| R2 | Exactement 2 fins |
| R3 | Chaque scène non finale propose 2 ou 3 choix |
| R4 | Une scène qui propose **les deux fins** n'a que ces 2 choix, un vers chaque fin |
| R5 | Une scène qui propose **une seule fin** peut avoir 1 ou 2 autres choix vers des scènes non finales |
| R6 | Plusieurs scènes peuvent mener aux fins |
| R7 | Les choix d'une même scène mènent à des scènes différentes |
| R8 | Aucune boucle : un choix ne mène jamais à une scène déjà rencontrée sur le parcours |
| R9 | Une scène de départ est désignée ; toutes les scènes et les 2 fins sont atteignables depuis elle |
| R10 | Une fin n'a aucun choix ; une scène non finale en a toujours |
| R11 | L'aventure a un titre ; chaque scène a un titre et un texte ; chaque choix a un texte ; aucun n'est vide |
| R12 | Aucun texte ne contient de caractère spécial d'Ink (tableau ci-dessous) |
| R13 | L'aventure est rédigée dans la langue de l'idée (français ou anglais) |
| R14 | Chaque texte respecte sa longueur : titre de l'aventure 50 caractères, titre de scène 28 caractères sur 1 ligne, texte de scène 160 caractères sur 5 lignes au plus, texte de choix 45 caractères sur 1 ligne |

**Caractères interdits (R12)** : seuls ceux qui ont un sens en Ink à leur position.

| Position | Interdits |
|---|---|
| En début de ligne (après d'éventuels espaces) | `-` `*` `+` `=` `~` |
| N'importe où | `->` `<-` `<>` `//` `/*` `#` `{` `}` `\` |
| Dans un texte de choix | `[` `]` |

Un texte comme « 50/50 » ou « un tiret - au milieu » reste autorisé.

---

## 4. Fonctionnalités

### F1 Saisie de l'idée

L'auteur décrit en quelques lignes l'histoire qu'il veut obtenir.

**Acté**
- Champ multiligne.
- Idée en français ou en anglais.
- Longueur : non vide, 1 000 caractères au maximum.

**Ne fait pas**
- Pas d'import de fichier (ni `.ink`, ni texte) : l'auteur saisit uniquement une idée.
- Pas de paramètres supplémentaires (ton, genre, nombre de scènes) : tout est déduit de l'idée et des règles.

**Critères d'acceptation**
- Le champ accepte plusieurs lignes.
- Champ vide ou rempli d'espaces : **Générer** inactif.
- Plus de 1 000 caractères : message sous le champ, **Générer** inactif.

**Cas d'erreur**

| Cas | Comportement |
|---|---|
| Idée vide ou trop longue | Générer inactif, message sous le champ |

---

### F2 Génération

Un LLM transforme l'idée en aventure respectant les règles du § 3.

**Acté**
- Une requête par clic sur **Générer** ; pendant l'attente, indicateur visible et bouton inactif.
- L'aventure générée comprend un titre global, des scènes (titre, texte), des choix (texte, scène cible), une scène de départ et 2 fins.
- Elle est rédigée dans la langue de l'idée.
- Elle n'est affichée que si elle respecte R1 à R11 et R13.
- Si elle ne les respecte pas : message invitant à reformuler l'idée ; l'idée reste dans le champ.
- Si le LLM écrit un caractère interdit (R12) : l'aventure est **affichée**, le champ fautif est signalé, Jouer et Exporter restent inactifs jusqu'à correction (F4, F5).
- **Affinage** : quand une aventure est affichée, le bouton principal devient **Affiner l'aventure**. L'auteur précise ou modifie son idée, et l'aventure actuelle est **retravaillée** au lieu d'être remplacée : la structure (scènes, choix, cibles), le titre et les textes sont conservés, seul ce que la nouvelle idée demande change. La même idée redonne une aventure quasi identique, et le graphe garde sa disposition tant que la structure ne change pas.
- La structure ne change que si la nouvelle idée le demande explicitement (ex. « ajoute une scène dans la grotte ») ; elle respecte toujours R1 à R11.
- **Nouvelle aventure** : un second bouton génère une aventure entièrement nouvelle à partir de l'idée, sans tenir compte de l'aventure actuelle.
- Si des textes ont été modifiés (F4), une confirmation est demandée avant **Nouvelle aventure** ; **Affiner** part de l'aventure modifiée et conserve les modifications que la nouvelle idée ne contredit pas.

**Ne fait pas**
- Pas de nouvel essai automatique quand la réponse ne respecte pas les règles.
- Pas de régénération d'une seule scène.
- Pas d'aventure d'exemple chargeable dans l'interface : sans clé API, aucune aventure ne peut être affichée.

**Critères d'acceptation**
- Une aventure affichée respecte toujours R1 à R11 et R13 (vérifié automatiquement).
- Une idée en anglais donne une aventure en anglais, une idée en français une aventure en français.
- Pendant la génération : indicateur visible, bouton inactif, une seule requête envoyée même en cas de double clic.
- Réponse hors règles : message affiché, aucune aventure affichée, idée conservée, aucune seconde requête.
- Affiner avec la même idée : titre, scènes, choix et disposition du graphe identiques, textes quasi identiques.
- Affiner après l'ajout d'un détail : la structure et les textes non concernés par le détail restent les mêmes.
- Nouvelle aventure : une aventure entièrement nouvelle remplace l'actuelle.
- Nouvelle aventure après modification des textes : confirmation demandée ; un refus ne change rien.
- Chaque cas d'erreur ci-dessous affiche un message distinct.

**Cas d'erreur**

| Cas | Comportement |
|---|---|
| Clé API absente ou invalide | Message invitant à configurer `OPENAI_API_KEY` dans `.env.local` |
| Réseau, délai dépassé, service indisponible | Message, nouvelle tentative possible, idée conservée |
| Quota épuisé, limite de débit | Message distinct |
| Refus du modèle | Message invitant à reformuler |
| Réponse ne respectant pas R1 à R11 ou R13 | Message invitant à réécrire l'idée |
| Caractère interdit produit par le LLM | Aventure affichée, champ signalé |
| Double clic | Une seule requête à la fois |
| Nouvelle aventure alors que des textes ont été modifiés | Confirmation |
| Affinage hors règles | Message invitant à reformuler ; l'aventure actuelle reste affichée |

---

### F3 Graphe

Le graphe montre la structure de l'aventure : scènes, choix et fins.

**Acté**
- Une carte par scène, avec son titre et son texte.
- Une flèche par choix, de la scène d'origine vers la scène cible.
- Le texte du choix est écrit **sur la flèche, à mi-longueur**, pour le distinguer de la scène.
- La scène de départ et les 2 fins sont visuellement distinctes.
- Disposition calculée automatiquement.
- Zoom et déplacement de la vue entière autorisés.
- Les textes affichés sont éditables (F4).
- **Le graphe occupe toute la page**, pour que ses textes soient lisibles sans trop zoomer. Le titre de l'application, la consigne, le champ d'idée, les boutons de génération et les messages sont dans un **panneau latéral** posé sur le graphe, à gauche, sur toute la hauteur.
- Un bouton unique **Masquer le panneau** / **Afficher le panneau**, en haut à droite du panneau, le rabat sur la gauche ou le déploie à sa largeur par défaut ; son libellé suit l'état du panneau. Panneau rabattu, il reste une bande étroite contre le bord gauche, avec ce bouton à côté.
- L'auteur étire ou rétrécit le panneau en faisant glisser son bord droit, y compris depuis la bande du panneau rabattu. La largeur ne dépasse jamais la largeur par défaut (celle de l'ouverture de la page). Relâché trop étroit pour être lu, le panneau se rabat.
- Sans graphe, le panneau est toujours visible et ce bouton est inactif (grisé).

**Ne fait pas**
- Pas de déplacement des cartes ni des flèches.
- Pas d'ajout, de suppression ni de changement de cible d'une scène ou d'un choix.
- Le graphe n'est pas visible pendant la lecture (F6).

**Critères d'acceptation**
- Le nombre de cartes égale le nombre de scènes ; le nombre de flèches égale le nombre de choix.
- Chaque texte de choix est affiché sur sa flèche.
- Départ et fins sont reconnaissables sans lire les textes.
- Aucune carte ni flèche ne peut être déplacée ; zoomer et déplacer la vue ne modifie pas la disposition.
- Le graphe remplit la fenêtre sans faire défiler la page ; le panneau d'idée est par-dessus.
- Masquer le panneau le rabat sur la gauche et découvre le graphe ; Afficher le panneau le déploie à sa largeur par défaut avec l'idée intacte ; le libellé du bouton change à chaque clic.
- Tirer la bande du panneau rabattu le déploie ; faire glisser son bord droit change sa largeur sans jamais dépasser la largeur par défaut ; le relâcher trop étroit le rabat ; le graphe ne bouge pas.
- Sans aventure, le panneau ne peut pas être rabattu, ni par le bouton, ni en le faisant glisser.
- Avant la première aventure, le panneau est visible et le bouton est inactif.

---

### F4 Édition des textes

L'auteur corrige le contenu de l'aventure, sans toucher à sa structure.

**Acté**
- Champs multilignes séparés pour : le titre de l'aventure, le titre de chaque scène, le texte de chaque scène, le texte de chaque choix.
- Un texte vide ou contenant un caractère interdit est signalé sur son champ, avec le caractère et sa position.
- Tant qu'une erreur existe, **Jouer** et **Exporter** sont inactifs ; la correction les réactive.
- Chaque modification est reprise par la lecture (F6) et l'export (F7).

**Ne fait pas**
- Pas de modification de la structure : ni ajout, ni suppression, ni changement de cible. La structure respecte donc toujours R1 à R10.
- Pas d'annulation / rétablissement.
- Pas de sauvegarde : les modifications sont perdues si la page est fermée (voir F9).

**Critères d'acceptation**
- Chaque titre et chaque texte est modifiable sur plusieurs lignes, dans son propre champ.
- Taper ou sélectionner du texte ne déplace pas la vue.
- Vider un texte, ou y saisir un caractère interdit, affiche une erreur et désactive Jouer et Exporter ; corriger le texte les réactive.
- Un texte modifié apparaît tel quel à la lecture suivante et dans le fichier exporté.

**Cas d'erreur**

| Cas | Comportement |
|---|---|
| Texte vide | Champ signalé, Jouer et Exporter inactifs |
| Caractère interdit | Champ signalé (caractère et position), Jouer et Exporter inactifs |

---

### F5 Vérification des règles et de l'accessibilité

L'auteur voit à tout moment si son aventure respecte les règles et si tous les choix et toutes les fins sont accessibles.

**Acté**
- Un bandeau, mis à jour à chaque modification, affiche le nombre de scènes, le nombre de fins et l'état des règles R1 à R12.
- Un problème est signalé sur la carte ou le champ concerné.
- Sont vérifiés : chaque scène et chaque fin est atteignable depuis le départ ; chaque choix mène à une scène existante ; toute scène non finale a des choix ; aucun choix ne mène à une scène déjà rencontrée sur le parcours ; aucun texte vide ou interdit.
- La même vérification est faite par les tests automatisés (F8).

**Ne fait pas**
- Ne corrige rien automatiquement : elle signale, l'auteur corrige.

**Critères d'acceptation**
- Pour une aventure conforme, le bandeau indique que toutes les règles sont respectées.
- Vider un texte ou y saisir un caractère interdit fait passer le bandeau en erreur, et la correction le rétablit, sans autre action de l'auteur.

---

### F6 Lecture

L'auteur joue son aventure comme un joueur, sans voir la structure.

**Acté**
- **Jouer** ouvre un panneau qui **recouvre entièrement le graphe**.
- Seuls le titre, le texte et les choix de la scène courante sont visibles.
- La lecture démarre toujours sur la scène de départ, avec les textes actuels de l'éditeur.
- Cliquer sur un choix affiche la scène ciblée.
- **Précédent** remonte d'une scène à chaque clic, jusqu'au départ.
- **Recommencer** ramène à la scène de départ.
- Sur la scène de départ, Précédent et Recommencer sont absents ou inactifs.
- Sur une fin : texte de fin, aucun choix.
- **Quitter** ramène au mode édition.

**Ne fait pas**
- N'affiche pas le graphe ni la position dans le graphe.
- Ne permet pas de modifier les textes.
- Ne mémorise pas la partie : chaque lecture repart du départ.
- Indisponible tant qu'un texte est vide ou contient un caractère interdit.

**Critères d'acceptation**
- Jouer est inactif tant qu'une erreur de texte existe.
- Le graphe n'est pas visible pendant la lecture.
- Un clic sur chaque choix mène à la scène ciblée.
- Après plusieurs choix, des clics successifs sur Précédent ramènent scène par scène jusqu'au départ.
- Recommencer ramène au départ depuis n'importe quelle scène.
- Les 2 fins peuvent être atteintes à la main.
- Quitter ramène au mode édition, graphe et textes inchangés.

---

### F7 Export Ink

L'auteur récupère son aventure sous forme de fichier `.ink`.

**Acté**
- **Exporter** demande un nom de fichier ; le titre de l'aventure est proposé par défaut.
- L'extension `.ink` est ajoutée si elle manque.
- Le fichier est téléchargé dans le dossier de téléchargement du navigateur, de la même façon dans tous les navigateurs.
- Avant le téléchargement, le fichier est compilé et les règles sont vérifiées ; en cas d'échec, aucun fichier n'est produit et les erreurs sont listées.
- Structure du fichier : chaque scène est une section nommée (*knot*), chaque choix redirige vers sa scène cible, chaque fin se termine par `-> END`.
- Le titre de l'aventure, les titres et textes des scènes et les textes des choix s'y retrouvent à l'identique.

**Ne fait pas**
- Pas de fenêtre « Enregistrer sous » pour choisir l'emplacement.
- Pas d'export dans un autre format (pas de JSON compilé, pas de texte brut).
- Pas d'aperçu du code `.ink` avant l'export.
- Pas d'import de `.ink` : relire un fichier Ink quelconque (variables, conditions, sections imbriquées) dans un graphe éditable dépasse le temps imparti ; le sujet part d'une idée en texte libre.
- Indisponible tant qu'un texte est vide ou contient un caractère interdit.

**Critères d'acceptation**
- Exporter est inactif dans les mêmes conditions que Jouer.
- Le fichier téléchargé porte le nom saisi, avec l'extension `.ink`.
- Il compile sans erreur et s'ouvre dans Inky.
- Chaque scène, choix et fin de l'éditeur s'y retrouve avec son texte exact.
- En cas d'échec de la vérification, aucun fichier n'est téléchargé et les erreurs sont listées.

**Cas d'erreur**

| Cas | Comportement |
|---|---|
| Nom de fichier vide ou contenant `\ / : * ? " < > \|` | Message, pas de téléchargement |
| Échec de compilation ou règle non respectée | Pas de fichier, erreurs listées |

---

### F8 Tests automatisés

Les tests garantissent, à chaque modification du code, que l'export reste correct. Ils servent aussi d'exemple pour tester le parcours complet, comme le demande la consigne.

**Acté**
- Une aventure d'exemple figée, conforme à toutes les règles, sert de jeu de test.
- Les tests vérifient sur le `.ink` exporté :
  - il compile ;
  - en jouant chaque choix possible depuis le départ, chaque chemin se termine sur l'une des 2 fins sans repasser par une scène déjà vue ;
  - chaque scène et chaque fin est visitée au moins une fois ;
  - les règles R1 à R12 sont respectées.
- Ils tournent avec `npm test`, en local et dans l'intégration continue.

**Ne fait pas**
- Aucun appel réel au LLM, aucune consommation de crédits API.
- Pas de tests automatisés de l'interface : elle est testée à la main.
- L'aventure d'exemple n'est pas accessible depuis l'interface.

**Critères d'acceptation**
- `npm test` passe sans clé API ni accès réseau.
- Les tests échouent si l'export ne compile pas, si une branche ne mène pas à une fin, si une scène ou une fin est inaccessible, ou si une règle R1 à R12 n'est pas respectée.

---

### F9 Avertissement avant de quitter

L'aventure n'étant pas sauvegardée, l'auteur est prévenu avant de la perdre.

**Acté**
- Si une aventure est affichée, le navigateur demande confirmation avant de recharger ou fermer la page.

**Ne fait pas**
- Pas de sauvegarde de l'aventure, ni dans le navigateur ni sur disque (en dehors de l'export).

**Critères d'acceptation**
- Avec une aventure affichée, recharger ou fermer la page déclenche la confirmation du navigateur.
- Sans aventure affichée, aucune confirmation.

---

## 5. Hors périmètre général

- Comptes utilisateurs, plusieurs aventures, base de données.
- Déploiement en ligne : fonctionnement local uniquement.
- Joueur distinct de l'auteur.
