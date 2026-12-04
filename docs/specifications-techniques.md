# Spécifications techniques : « Mini-aventure à choix »

> Ce document définit **comment** l'application est construite. Il complète les [spécifications fonctionnelles](specifications-fonctionnelles.md).
> Cette première partie fixe le **socle commun** à toutes les fonctionnalités. Le détail de chaque fonctionnalité (F1 à F9) sera ajouté au fur et à mesure, une fonctionnalité à la fois.
> Versions de référence : Next.js 16.5, React 19.3, TypeScript 5.9, Node.js 24.

## Sommaire

1. [Principes](#1-principes)
2. [Architecture en couches](#2-architecture-en-couches)
3. [Arborescence du projet](#3-arborescence-du-projet)
4. [Conventions de nommage et de code](#4-conventions-de-nommage-et-de-code)
5. [Modèle de données](#5-modèle-de-données)
6. [Composants principaux et fonctionnalités concernées](#6-composants-principaux-et-fonctionnalités-concernées)
7. [Format Ink produit](#7-format-ink-produit)
8. [Gestion des erreurs](#8-gestion-des-erreurs)
9. [Sécurité de la clé API](#9-sécurité-de-la-clé-api)
10. [Tests](#10-tests)
11. [Dépendances](#11-dépendances)
12. [Processus de développement d'une fonctionnalité](#12-processus-de-développement-dune-fonctionnalité)
13. [Ordre de développement](#13-ordre-de-développement)
14. [Décisions techniques](#14-décisions-techniques)
15. [Conception par fonctionnalité](#15-conception-par-fonctionnalité)

---

## 1. Principes

### 1.1 Orienté objet et SOLID dans un projet React

React et Next.js écrivent l'interface avec des **fonctions** (composants et *hooks*), pas avec des classes : c'est la convention du framework, et les composants en classe sont dépréciés. L'approche objet s'applique donc à **toute la logique métier**, placée hors de l'interface :

| Rôle | Forme | Équivalent C# |
|---|---|---|
| **Données** (aventure, scène, choix) | Objets simples typés, en lecture seule | `record` / DTO |
| **Comportement** (valider, générer, convertir en Ink, compiler) | **Classes** et **interfaces** | Services |
| **Interface** | Composants fonctionnels React | Vues |
| **État de l'interface** | *Hooks* React | ViewModel |

Les données restent des objets simples pour deux raisons :
- une **Server Action** (fonction serveur appelée depuis le navigateur) ne peut renvoyer que des données sérialisables, pas des instances de classe ;
- React détecte un changement d'état en comparant les références : on remplace l'objet au lieu de le modifier, ce qui est naturel avec des objets en lecture seule.

### 1.2 Application de SOLID

| Principe | Application dans le projet |
|---|---|
| **S** Responsabilité unique | Une classe = une tâche : `InkWriter` écrit le texte Ink, `InkCompiler` le compile, `FileDownloader` télécharge. Chaque règle R1 à R13 est une classe distincte |
| **O** Ouvert/fermé | Ajouter une règle = ajouter une classe `ValidationRule`, sans modifier `AdventureValidator` |
| **L** Substitution de Liskov | `OpenAiAdventureGenerator` et `FakeAdventureGenerator` sont interchangeables partout où un `AdventureGenerator` est attendu |
| **I** Ségrégation des interfaces | Petites interfaces ciblées (`AdventureGenerator`, `ValidationRule`, `TextRule`) plutôt qu'une interface « fourre-tout » |
| **D** Inversion des dépendances | Le code métier dépend d'interfaces ; les implémentations concrètes (OpenAI, inkjs, navigateur) sont injectées par le constructeur. Les tests injectent des implémentations factices |

L'injection se fait à la main, par le constructeur, dans un petit fichier d'assemblage par côté (serveur, navigateur). Pas de conteneur d'injection de dépendances : il serait disproportionné ici.

---

## 2. Architecture en couches

```
┌──────────────────────────────────────────────────────────────┐
│ Interface (navigateur)              app/page.tsx, components/ │
│   Composants React : saisie, graphe, édition, lecture, export │
├──────────────────────────────────────────────────────────────┤
│ État de l'interface                                   hooks/  │
│   useAdventureEditor, useStoryPlayer, useLeaveGuard           │
├──────────────────────────────────────────────────────────────┤
│ Point d'entrée serveur                          app/actions/  │
│   generateAdventure (Server Action)                           │
├──────────────────────────────────────────────────────────────┤
│ Domaine (logique pure, testable sans navigateur ni réseau)    │
│   lib/adventure : modèle, schéma, règles, validation          │
│   lib/ink       : écriture, compilation, exploration          │
├──────────────────────────────────────────────────────────────┤
│ Infrastructure (dépendances externes, derrière interfaces)    │
│   lib/generation : OpenAI      lib/browser : téléchargement   │
└──────────────────────────────────────────────────────────────┘
```

**Flux principal**
1. Le navigateur appelle la Server Action `generateAdventure(idea)`.
2. Côté serveur : validation de l'idée → appel à OpenAI → validation de l'aventure (R1 à R11, R13) → renvoi d'un résultat (succès ou erreur typée).
3. Côté navigateur : l'aventure devient l'état de l'éditeur. Graphe, bandeau de vérification, lecture et export lisent tous cet état.
4. La lecture et l'export passent par le **même texte Ink compilé** : ce que l'auteur joue est exactement ce qu'il exporte.

Une seule page, une seule Server Action, aucune route d'API.

---

## 3. Arborescence du projet

Organisation « code hors de `app/` » décrite par la documentation Next.js : `app/` ne contient que le routage et les points d'entrée.

```
app/
  layout.tsx                 Mise en page racine (existant)
  page.tsx                   Page unique (composant serveur qui affiche AdventureStudio)
  globals.css
  actions/
    generate-adventure.ts    Server Action ('use server')
components/
  AdventureStudio.tsx        Composant client racine ('use client') : assemble le reste
  idea/IdeaForm.tsx
  graph/AdventureGraphView.tsx, SceneNode.tsx, ChoiceEdge.tsx
  validation/ValidationBanner.tsx
  player/StoryPlayer.tsx
  export/ExportDialog.tsx
  *.module.css               Styles par composant (CSS Modules)
hooks/
  useAdventureEditor.ts      État de l'aventure en cours d'édition
  useStoryPlayer.ts          État de la lecture
  useLeaveGuard.ts           Avertissement avant de quitter
lib/
  idea/                      IdeaValidator (F1)
  adventure/                 Modèle, schéma Zod, règles, validateur
  generation/                AdventureGenerator, implémentation OpenAI, gestion des erreurs
  ink/                       InkWriter, InkCompiler, StoryExplorer, règles de texte Ink
  browser/                   FileDownloader
  server/composition.ts      Assemblage des services côté serveur
tests/
  fixtures/sample-adventure.ts   Aventure d'exemple figée (F8)
  fakes/FakeAdventureGenerator.ts
docs/
  specifications-fonctionnelles.md
  specifications-techniques.md
```

Les tests unitaires sont **à côté du fichier testé** (`InkWriter.ts` → `InkWriter.test.ts`). Le dossier `tests/` ne contient que ce qui est partagé entre plusieurs tests.

---

## 4. Conventions de nommage et de code

**Tous les identifiants sont en anglais.** Les textes affichés à l'auteur sont en français.

| Élément | Convention | Exemple |
|---|---|---|
| Classe | `PascalCase`, un nom | `AdventureValidator` |
| Interface | `PascalCase`, **sans préfixe `I`** (convention TypeScript, contrairement à C#) | `AdventureGenerator` |
| Type de données | `PascalCase` | `Scene`, `GenerationResult` |
| Méthode, fonction, variable | `camelCase`, verbe pour les actions | `validate()`, `startSceneId` |
| Constante globale | `UPPER_SNAKE_CASE` | `MAX_IDEA_LENGTH` |
| Composant React | `PascalCase`, fichier du même nom en `.tsx` | `SceneNode.tsx` |
| *Hook* React | `useXxx`, fichier du même nom | `useStoryPlayer.ts` |
| Fichier contenant une classe | Nom de la classe | `InkWriter.ts` |
| Fichier de routage ou d'action Next.js | `kebab-case` (convention Next.js) | `generate-adventure.ts` |
| Test | `<fichier>.test.ts` | `InkWriter.test.ts` |
| Styles | `<Composant>.module.css` | `SceneNode.module.css` |

**Règles de code**
- TypeScript en mode strict (déjà configuré) ; pas de `any`.
- Champs de classe `private readonly` quand c'est possible ; dépendances reçues par le constructeur.
- Données en lecture seule (`readonly`) ; on crée une nouvelle aventure au lieu de modifier l'existante.
- Alias d'import `@/` (déjà configuré) : `import { Scene } from '@/lib/adventure/Scene'`.
- Commentaires de documentation (`/** ... */`) sur les classes et méthodes publiques.
- Pas de valeur « magique » : les limites (1 000 caractères, 4 à 6 scènes…) sont des constantes nommées.

---

## 5. Modèle de données

```ts
interface Adventure {
  readonly title: string;
  readonly startSceneId: string;
  readonly scenes: readonly Scene[];
}

interface Scene {
  readonly id: string;          // identifiant stable, ex. "scene-1"
  readonly title: string;
  readonly text: string;
  readonly isEnding: boolean;
  readonly choices: readonly Choice[];   // vide pour une fin
}

interface Choice {
  readonly id: string;
  readonly text: string;
  readonly targetSceneId: string;
}
```

- Ces types sont **déduits d'un schéma Zod** (`AdventureSchema`), unique source de vérité. Le même schéma sert à décrire la réponse attendue à OpenAI (sorties structurées) et à vérifier cette réponse à l'exécution.
- Le schéma vérifie la **forme** (champs présents, types). Les **règles métier** (R1 à R13) sont vérifiées ensuite par `AdventureValidator` : un schéma JSON ne sait pas exprimer « exactement 2 fins » ou « aucune boucle ».
- La structure (scènes, choix, cibles) ne change jamais après la génération ; seuls les textes changent (F4).

---

## 6. Composants principaux et fonctionnalités concernées

Le détail (méthodes, signatures, tests) sera écrit fonctionnalité par fonctionnalité.

| Composant | Rôle | Fonctionnalités |
|---|---|---|
| `IdeaValidator` | Vérifie qu'une idée est non vide et ≤ 1 000 caractères. Utilisé côté navigateur (bouton) **et** serveur (une Server Action est un point d'entrée public) | F1, F2 |
| `AdventureSchema` | Schéma Zod de l'aventure | F2 |
| `ValidationRule` (interface) + une classe par règle | `check(adventure): ValidationIssue[]` | F2, F5 |
| `AdventureValidator` | Applique une liste de règles et regroupe les problèmes | F2, F5, F8 |
| `AdventureGraph` | Parcours du graphe : scènes atteignables, détection de boucle, chemins | F5, F8 |
| `TextRule` (interface) + `InkSafeTextRule`, `NonEmptyTextRule` | Vérification d'un texte isolé (R11, R12), avec position du caractère fautif | F4, F5 |
| `AdventureGenerator` (interface) | `generate(idea): Promise<Adventure>` | F2 |
| `OpenAiAdventureGenerator` | Appel OpenAI avec sortie structurée | F2 |
| `GenerationErrorMapper` | Traduit les erreurs OpenAI en codes d'erreur métier | F2 |
| `generateAdventure` | Server Action : valide, génère, valide, renvoie un `GenerationResult` | F2 |
| `adventureReducer` + `useAdventureEditor` | État de l'édition : charger une aventure, modifier un texte | F3, F4, F5 |
| `AdventureGraphLayout` | Convertit l'aventure en nœuds et flèches positionnés (dagre) | F3 |
| `InkWriter` | Convertit une aventure en texte Ink | F6, F7 |
| `InkCompiler` | Compile un texte Ink (inkjs) et renvoie l'histoire ou les erreurs | F6, F7, F8 |
| `StoryExplorer` | Joue automatiquement toutes les branches d'une histoire compilée | F8 |
| `useStoryPlayer` | Lecture pas à pas : choix, précédent, recommencer | F6 |
| `ExportFileName` | Nom de fichier : valeur par défaut, extension, caractères refusés | F7 |
| `FileDownloader` | Déclenche le téléchargement d'un fichier dans le navigateur | F7 |
| `useLeaveGuard` | Avertissement du navigateur avant de quitter | F9 |

---

## 7. Format Ink produit

Exemple pour une aventure de 4 scènes :

```ink
# title: The Lost Key
-> scene_1

=== scene_1 ===
# scene_title: The Locked Door
You stand in front of an old door.
* [Force the lock] -> scene_2
* [Walk away] -> ending_1

=== scene_2 ===
# scene_title: The Dark Hall
The door creaks open onto a dark hall.
* [Light a torch] -> ending_2
* [Go back outside] -> ending_1

=== ending_1 ===
# scene_title: Home Again
You go home, the mystery unsolved.
-> END

=== ending_2 ===
# scene_title: The Treasure
The torch reveals a chest full of gold.
-> END
```

- Le titre de l'aventure et ceux des scènes sont des **étiquettes** (*tags*) Ink : ils ne s'affichent pas comme du texte de l'histoire, mais la lecture (F6) peut les afficher séparément.
- Les noms de sections (`scene_1`, `ending_1`) sont **générés à l'export** à partir de l'ordre des scènes, indépendamment des textes : un titre modifié ne peut pas casser le fichier.
- Le texte du choix est entre crochets : il n'est pas répété dans le texte de la scène suivante.
- Ce format n'utilise que des éléments de base d'Ink et s'ouvre dans Inky.

---

## 8. Gestion des erreurs

- **Erreurs attendues** (idée invalide, clé absente, quota, refus, aventure hors règles) : renvoyées comme des **valeurs**, pas comme des exceptions. C'est la recommandation de Next.js pour les Server Actions, qui masquent les messages des exceptions en production.

```ts
type GenerationResult =
  | { readonly ok: true; readonly adventure: Adventure }
  | { readonly ok: false; readonly error: GenerationErrorCode };

type GenerationErrorCode =
  | 'INVALID_IDEA' | 'MISSING_API_KEY' | 'INVALID_API_KEY'
  | 'NETWORK_ERROR' | 'RATE_LIMITED' | 'QUOTA_EXCEEDED'
  | 'REFUSED' | 'INVALID_ADVENTURE' | 'UNKNOWN_ERROR';
```

- Le **message affiché** est choisi côté navigateur à partir du code (`GenerationErrorMessages`) : les textes de l'interface restent au même endroit, et aucun détail technique du serveur n'est exposé.
- Même principe pour la compilation Ink : `InkCompiler.compile()` renvoie `{ ok: true, story }` ou `{ ok: false, errors }` au lieu de laisser passer l'exception d'inkjs.
- **Erreurs inattendues** (bogue) : exception, journalisée côté serveur ; l'auteur voit un message générique (`UNKNOWN_ERROR`).

---

## 9. Sécurité de la clé API

- La clé est lue uniquement côté serveur, dans `process.env.OPENAI_API_KEY` (sans préfixe `NEXT_PUBLIC_`).
- Les fichiers qui touchent à OpenAI commencent par `import 'server-only'` : si un composant du navigateur les importait par erreur, **la compilation échouerait**.
- La clé est lue au moment de la requête, jamais au chargement d'un module : `npm run build` et la CI fonctionnent sans clé.
- La Server Action revalide l'idée : comme toute Server Action, c'est un point d'entrée public.

---

## 10. Tests

| Type | Cible | Exemple |
|---|---|---|
| **Unitaires** | Classes du domaine, fonctions pures | `InkSafeTextRule` refuse `->` et accepte « 50/50 » ; `IdeaValidator` refuse 1 001 caractères ; `adventureReducer` modifie un seul texte |
| **Intégration** | Plusieurs classes ensemble, sans réseau | `generateAdventure` avec `FakeAdventureGenerator` ; `InkWriter` + `InkCompiler` + `StoryExplorer` sur l'aventure d'exemple |
| **Non-régression** | Toute la suite, en local avant chaque push, puis sur le résultat de la fusion de chaque Pull Request | `npm run verify` en local, `npm test` dans la CI |

- Environnement d'exécution `node` (valeur par défaut de Vitest) : aucun test ne passe par le navigateur ni par l'interface, conformément à F8.
- **Aucun appel réel à OpenAI** : les tests utilisent `FakeAdventureGenerator`. Le client OpenAI lui-même est remplacé par un double de test pour vérifier la traduction des erreurs.
- Fichier `vitest.config.mts` avec l'option `resolve.tsconfigPaths` de Vite pour que l'alias `@/` fonctionne dans les tests.
- Structure d'un test : **Arrange / Act / Assert**, un comportement par test, nom en anglais qui décrit le comportement : `it('rejects a choice text containing brackets')`.
- `--passWithNoTests` est retiré du script `test` dès le premier test (déjà prévu dans la documentation de la CI).

---

## 11. Dépendances

**Déjà installées** : `next`, `react`, `typescript`, `@xyflow/react`, `@dagrejs/dagre`, `zod`, `inkjs`, `openai`, `vitest`, `eslint`.

**À ajouter**

| Paquet | Type | Rôle | Fonctionnalité |
|---|---|---|---|
| `prettier` | développement | Mise en forme du code (D4) | F1 |

Non nécessaire : `vite-tsconfig-paths`, car Vite 8 (installé avec Vitest 5) gère les alias de `tsconfig.json` avec l'option `resolve.tsconfigPaths`. Non nécessaires non plus : `jsdom`, `@testing-library/react` et `@vitejs/plugin-react` ne servent qu'aux tests d'interface, écartés par F8. `server-only` est fourni par Next.js sans installation.

**Points d'attention relevés dans les versions installées**
- `@xyflow/react` 13 : les modifications de nœuds passent par `changes.applyTo(nodes)` ; les anciennes fonctions `applyNodeChanges` des exemples en ligne n'existent plus.
- `inkjs` : le compilateur est dans `inkjs/full` ; en cas d'erreur, `Compile()` lève une exception et les détails sont dans `compiler.errors`.
- `openai` 7 : sorties structurées avec `client.responses.parse` et `zodTextFormat`, compatibles avec Zod 4.
- Vitest 5 exige Node.js 24.15 ou plus : le Node de Visual Studio (24.17) convient.

---

## 12. Processus de développement d'une fonctionnalité

1. **Issue GitHub** (en anglais) : titre = nom de la fonctionnalité (ex. `F1 Idea input`), description = contenu de la fonctionnalité dans les spécifications fonctionnelles, traduit en anglais, plus un lien vers ce document. Label `Feature`.
2. **Branche** créée depuis l'issue (section *Development* de l'issue), nommée `feature/f1-idea-input`.
3. **Spécification technique** de la fonctionnalité ajoutée à ce document et validée.
4. **Commits** courts et précis, un par aspect, au format *Conventional Commits* :
   - `feat(idea): add IdeaValidator` · `test(idea): cover idea length limits` · `feat(idea): add IdeaForm component` · `docs: specify F1 technical design`.
   - Préfixes : `feat`, `fix`, `test`, `refactor`, `docs`, `chore`, `style`.
5. **Vérification locale** : `npm run verify` (mise en forme, lint, types, tests, compilation). Tout ce qui peut tourner en local est vérifié en local ; la CI ne vérifie que l'intégration (tests et compilation sur le résultat de la fusion).
6. **Ta revue du code et ton test fonctionnel** dans le navigateur (`npm run dev`, critères d'acceptation de la fonctionnalité). **Rien n'est poussé avant ton accord.**
7. **Push**, puis **Pull Request** en anglais, label `Feature`, avec `Closes #<issue>`.
8. **CI verte** : la Pull Request est fusionnée automatiquement (auto-merge, méthode rebase).

---

## 13. Ordre de développement

Ordre proposé selon les dépendances entre fonctionnalités :

| Étape | Fonctionnalité | Ce qu'elle apporte aux suivantes |
|---|---|---|
| 0 | **Mise en place des conventions**, faite dans la branche de F1 | Prettier (D4), modèles d'issue et de PR (D6), configuration Vitest, page d'accueil du modèle Next.js vidée |
| 1 | **F1** Saisie de l'idée | Première page, premiers tests |
| 2 | **F2** Génération | Modèle, schéma, règles, validateur, aventure d'exemple, faux générateur |
| 3 | **F3** Graphe | Affichage de l'aventure |
| 4 | **F4** Édition | État d'édition, règles de texte |
| 5 | **F5** Vérification | Bandeau, signalement sur les cartes |
| 6 | **F7** Export | `InkWriter`, `InkCompiler` |
| 7 | **F6** Lecture | Réutilise `InkWriter` et `InkCompiler` |
| 8 | **F8** Tests automatisés | `StoryExplorer`, tests de bout en bout de l'export |
| 9 | **F9** Avertissement avant de quitter | Indépendante, petite |

F7 passe avant F6 parce que la lecture joue le texte Ink compilé. Les tests unitaires sont écrits avec chaque fonctionnalité ; F8 ajoute l'exploration complète des branches.

---

## 14. Décisions techniques

| Réf | Sujet | Décision | Justification |
|---|---|---|---|
| D1 | Moteur de la lecture (F6) | La lecture joue le **texte Ink compilé** avec le moteur d'inkjs | Ce qui est joué est exactement ce qui est exporté ; chaque lecture vérifie aussi le fichier |
| D2 | Vérification de la langue (R13) | Le modèle renvoie la **langue détectée de l'idée** et la **langue de l'aventure** ; l'aventure est refusée si elles diffèrent | Simple, sans dépendance supplémentaire. Compromis assumé : la vérification repose sur la déclaration du modèle |
| D3 | Modèle OpenAI | Nom du modèle dans la variable `OPENAI_MODEL` de `.env.local`, avec une valeur par défaut dans le code | Changer de modèle sans modifier le code ; le modèle doit prendre en charge les sorties structurées |
| D4 | Mise en forme du code | **Prettier**, avec un script `npm run format` et une vérification `format:check` en local (`npm run verify`) | Formatage identique partout, revues de code centrées sur le fond |
| D5 | Styles | **CSS Modules** (`<Composant>.module.css`), pas de Tailwind | CSS classique, un fichier par composant, déjà utilisé par le modèle Next.js |
| D6 | Modèles d'issue et de Pull Request | Fichiers dans `.github/ISSUE_TEMPLATE/` et `.github/pull_request_template.md` | Même structure pour chaque issue et Pull Request : description, critères d'acceptation, `Closes #` |

---

## 15. Conception par fonctionnalité

### 15.1 F1 Saisie de l'idée

Issue [#5](https://github.com/Clashman16/Test-Nabojo/issues/5), branche `feature/f1-idea-input`. La mise en place des conventions (ancienne étape 0) est faite dans cette même branche, en commits séparés.

#### 15.1.1 Mise en place des conventions

| Élément | Contenu |
|---|---|
| `.gitignore` | Ajout de `.claude/settings.local.json` (réglages locaux de Claude Code, propres à ton poste) |
| Prettier (D4) | `prettier` en dépendance de développement ; `.prettierrc.json` vide `{}` (réglages par défaut : guillemets doubles, points-virgules, 80 colonnes, déjà le style du modèle Next.js) ; `.prettierignore` : `.next/`, `node_modules/`, `package-lock.json`, `next-env.d.ts`, **fichiers Markdown** (Prettier réalignerait tous les tableaux des spécifications) ; scripts `format` (`prettier --write .`) et `format:check` (`prettier --check .`) |
| Fins de ligne | `.gitattributes` : `* text=auto eol=lf`. Ton Git convertit les fins de ligne en CRLF (Windows) à l'extraction (`core.autocrlf=true`), alors que Prettier attend LF : sans ce fichier, `format:check` échouerait sur ton poste mais pas dans la CI. Visual Studio gère LF sans problème |
| Formatage de l'existant | Un commit à part qui ne contient que le résultat de `npm run format` |
| CI | Étape « Mise en forme (Prettier) » → `npm run format:check`, juste après l'installation ; tableau de la CI du README mis à jour |
| Modèles GitHub (D6) | `.github/ISSUE_TEMPLATE/feature.md` (label `Feature`), `chore.md` (label `Chore`), `bug.md` (sans label : la priorité P0/P1/P2 est choisie à la création) ; `.github/pull_request_template.md` (Summary, Changes, Verification, `Closes #`) |
| Vitest | `vitest.config.mts` : environnement `node`, alias `@/` par l'option **native** de Vite 8 `resolve.tsconfigPaths: true` (voir ci-dessous) ; `--passWithNoTests` retiré du script `test` |
| Page de démonstration | Suppression de `app/page.module.css` et des 5 SVG de `public/` ; `app/page.tsx` réécrit |
| Mise en page racine | `app/layout.tsx` : `lang="fr"`, titre « Mini-aventure à choix », description en français ; polices Geist conservées |

**Écart avec le § 11** : la documentation Next.js propose le paquet `vite-tsconfig-paths`, mais Vite 8 (installé avec Vitest 5) lit désormais lui-même les alias de `tsconfig.json`. Une dépendance de moins ; le § 11 est mis à jour.

#### 15.1.2 Fichiers

```
lib/idea/
  IdeaValidator.ts           Classe de validation (navigateur et, en F2, serveur)
  IdeaValidator.test.ts      Tests unitaires
components/
  AdventureStudio.tsx        'use client' : composant racine, affiche IdeaForm
  idea/IdeaForm.tsx          'use client' : champ, compteur, message, bouton Générer
  idea/IdeaForm.module.css
  idea/ideaErrorMessages.ts  Messages en français associés aux codes d'erreur
app/
  page.tsx                   Composant serveur : titre de la page + <AdventureStudio />
  layout.tsx                 lang="fr", métadonnées
```

`lib/idea/` s'ajoute à l'arborescence du § 3 : la validation de l'idée n'appartient pas au modèle de l'aventure.

#### 15.1.3 `IdeaValidator`

```ts
export const MAX_IDEA_LENGTH = 1000;

export type IdeaValidationError = "EMPTY" | "TOO_LONG";

export type IdeaValidationResult =
  | { readonly isValid: true; readonly length: number }
  | {
      readonly isValid: false;
      readonly length: number;
      readonly error: IdeaValidationError;
    };

export class IdeaValidator {
  constructor(private readonly maxLength: number = MAX_IDEA_LENGTH) {}

  /** Removes leading and trailing whitespace: this is the text sent to generation. */
  normalize(idea: string): string;

  /** Number of characters of the normalized idea, as the author perceives them. */
  countCharacters(idea: string): number;

  validate(idea: string): IdeaValidationResult;
}
```

| Règle | Détail |
|---|---|
| Nettoyage | Les espaces, tabulations et retours à la ligne **en début et en fin** sont retirés (`trim()`) avant toute vérification. C'est aussi le texte qui sera envoyé en F2 |
| `EMPTY` | Idée nettoyée vide (champ vide, espaces seuls, retours à la ligne seuls) |
| `TOO_LONG` | Idée nettoyée de plus de 1 000 caractères. **1 000 est accepté** |
| Ordre | `EMPTY` est vérifié avant `TOO_LONG` (une seule erreur à la fois) |
| Comptage | En **points de code** Unicode (`[...text].length`), pas en unités UTF-16 (`text.length`) |

**Pourquoi les points de code ?** En JavaScript, `"é".length` vaut 1 mais `"😀".length` vaut 2 : la propriété compte des unités de 16 bits, comme `string.Length` en C#. Compter les points de code fait qu'un emoji simple compte pour 1, ce que l'auteur attend. Les emoji composés (famille, drapeau) comptent encore pour plusieurs : cas marginal, accepté.

Le constructeur prend la limite en paramètre (1 000 par défaut) : les tests peuvent vérifier la règle sur de petites valeurs, et la même classe servira côté serveur en F2.

#### 15.1.4 Interface

**`IdeaForm`** (`'use client'`)

| Propriété | Type | Rôle |
|---|---|---|
| `onSubmit` | `(idea: string) => void` | Appelée avec l'idée **nettoyée** quand l'auteur clique sur Générer. Branchée sur la génération en F2 |
| `validator` | `IdeaValidator` (facultatif) | Injection ; par défaut une instance partagée avec la limite de 1 000 |

Comportement :
- `<textarea>` multiligne avec une étiquette visible « Votre idée » liée par `htmlFor` / `id` (`useId`).
- État : le texte saisi (`useState`). La validation est **recalculée à chaque rendu** à partir du texte, sans état supplémentaire ni `useEffect`.
- **Compteur** sous le champ : « 123 / 1 000 caractères » (suggestion S1).
- `TOO_LONG` : message sous le champ, « Votre idée dépasse 1 000 caractères. Raccourcissez-la pour pouvoir générer l'aventure. » ; le champ reçoit `aria-invalid="true"` et `aria-describedby` vers le message, pour les lecteurs d'écran.
- `EMPTY` : **aucun message** (le champ est vide au chargement, un message d'erreur serait agressif) ; seul le bouton est désactivé.
- La saisie **n'est pas bloquée** à 1 000 caractères (pas d'attribut `maxLength`) : l'auteur qui colle un texte trop long voit le message et peut le raccourcir.
- Bouton « Générer » de type `submit`, `disabled` tant que l'idée est invalide. Le formulaire empêche le rechargement de la page (`event.preventDefault()`).

**`ideaErrorMessages`** : `Record<IdeaValidationError, string | null>` (`EMPTY` → `null`, `TOO_LONG` → message ci-dessus). Les messages restent dans la couche interface ; `IdeaValidator` ne renvoie que des codes.

**`AdventureStudio`** (`'use client'`) : affiche `IdeaForm`. En F1, `onSubmit` ne fait rien (fonction vide commentée « wired to generation in F2 »).

**`app/page.tsx`** (composant serveur) : `<main>` avec le titre `<h1>` « Mini-aventure à choix », une phrase d'introduction et `<AdventureStudio />`.

Styles : `IdeaForm.module.css` (champ pleine largeur, hauteur de 8 lignes redimensionnable verticalement, message en rouge, bouton désactivé grisé). `globals.css` conservé.

#### 15.1.5 Tests

`lib/idea/IdeaValidator.test.ts` (unitaires, environnement node) :

| Cas | Résultat attendu |
|---|---|
| Chaîne vide | `EMPTY` |
| Espaces seuls | `EMPTY` |
| Retours à la ligne et tabulations seuls | `EMPTY` |
| Une idée courte | valide |
| Idée sur plusieurs lignes | valide ; `normalize` conserve les retours à la ligne internes |
| Exactement 1 000 caractères | valide |
| 1 001 caractères | `TOO_LONG` |
| 1 000 caractères entourés d'espaces | valide (les espaces de bord ne comptent pas) |
| Accents (`é`) et emoji (`😀`) | comptent chacun pour 1 |
| Limite injectée (ex. 5) | `TOO_LONG` à 6 caractères |
| `normalize` | retire les espaces de bord |

Pas de test d'interface (F8 les écarte) : le comportement d'`IdeaForm` est vérifié par ton test fonctionnel. Non-régression : toute la suite dans la CI.

**Test fonctionnel à faire de ton côté** (`npm run dev`, puis http://localhost:3000) :
1. Page vide : bouton Générer grisé, compteur à 0.
2. Saisir des espaces et des retours à la ligne seuls : bouton toujours grisé.
3. Saisir une idée sur plusieurs lignes : bouton actif.
4. Coller plus de 1 000 caractères : message rouge sous le champ, bouton grisé ; raccourcir : le message disparaît.

#### 15.1.6 Suggestions

| Réf | Suggestion | Statut |
|---|---|---|
| S1 | Compteur « n / 1 000 caractères » sous le champ : l'auteur voit la limite approcher | Inclus |
| S2 | Texte d'exemple dans le champ (*placeholder*) : « Ex. : Un chat cherche la clé d'un grenier mystérieux… » | Inclus |
| S3 | Raccourci Ctrl+Entrée pour générer | Non inclus : utile seulement à partir de F2 |

#### 15.1.7 Commits prévus

1. `docs: specify F1 technical design`
2. `chore: ignore local Claude settings`
3. `chore: add Prettier configuration and format scripts`
4. `style: format codebase with Prettier`
5. `ci: check formatting in CI pipeline`
6. `chore: add issue and pull request templates`
7. `test: configure Vitest with path aliases`
8. `chore: remove Next.js starter page content`
9. `feat(idea): add IdeaValidator`
10. `test(idea): cover idea validation rules` (retire aussi `--passWithNoTests`)
11. `feat(idea): add IdeaForm component`
12. `feat(app): render AdventureStudio on home page`

### 15.2 F2 Génération

Issue [#7](https://github.com/Clashman16/Test-Nabojo/issues/7), branche `feature/f2-generation`.

#### 15.2.1 Vue d'ensemble

```
IdeaForm ──onSubmit(idea)──► useAdventureGeneration (useActionState)
                                   │ appelle
                                   ▼
                     generateAdventure(idea)            'use server'
                                   │
                                   ▼
                     AdventureGenerationService.generate(idea)
                       1. IdeaValidator          → INVALID_IDEA
                       2. AdventureGenerator     → OpenAI (ou faux générateur dans les tests)
                       3. Langue idée = langue aventure (R13) → INVALID_ADVENTURE
                       4. AdventureValidator (R1 à R11)       → INVALID_ADVENTURE
                                   │
                                   ▼
                     GenerationResult { ok: true, adventure } | { ok: false, error }
```

La logique est dans `AdventureGenerationService` (classe testable sans réseau) ; la Server Action ne fait qu'assembler les objets et l'appeler.

#### 15.2.2 Fichiers

```
lib/adventure/
  Adventure.ts                 Types Adventure, Scene, Choice (§ 5), déduits du schéma
  AdventureSchema.ts           Schéma Zod du modèle
  AdventureGraph.ts            Parcours : scènes atteignables, détection de boucle
  ValidationRule.ts            Interface + type ValidationIssue
  AdventureValidator.ts        Applique une liste de règles
  rules/                       Une classe par règle (voir 15.2.4)
  defaultRules.ts              Liste des règles R1 à R11 utilisée par F2
lib/generation/
  GenerationResult.ts          GenerationResult, GenerationErrorCode (§ 8)
  AdventureGenerator.ts        Interface + type GeneratorOutcome
  AdventureGenerationService.ts
  GeneratedAdventureSchema.ts  Forme de la réponse demandée au modèle
  GeneratedAdventureMapper.ts  Réponse du modèle → Adventure
  adventurePrompt.ts           Instructions envoyées au modèle
  OpenAiAdventureGenerator.ts  'server-only'
  GenerationErrorMapper.ts     'server-only' : erreurs OpenAI → codes
  MissingApiKeyGenerator.ts    Générateur utilisé quand la clé est absente
lib/server/composition.ts      'server-only' : assemble le service
app/actions/generate-adventure.ts   Server Action
hooks/useAdventureGeneration.ts
components/generation/generationErrorMessages.ts
components/generation/GenerationStatus.tsx (+ .module.css)
components/adventure/AdventureOutline.tsx (+ .module.css)   provisoire, voir 15.2.7
tests/fixtures/sample-adventure.ts
tests/fakes/FakeAdventureGenerator.ts
```

#### 15.2.3 Ce que le modèle renvoie

Sortie structurée (`client.responses.parse` + `zodTextFormat`) : le modèle doit renvoyer un JSON conforme à ce schéma, sinon la bibliothèque lève une erreur.

```ts
GeneratedAdventureSchema = {
  ideaLanguage: "fr" | "en",       // langue détectée de l'idée (D2)
  adventureLanguage: "fr" | "en",  // langue dans laquelle l'aventure est écrite
  title: string,
  startSceneId: string,
  scenes: [{
    id: string,                    // ex. "scene_1", "ending_1"
    title: string,
    text: string,
    isEnding: boolean,
    choices: [{ text: string, targetSceneId: string }],
  }],
}
```

- Le schéma ne fixe que la **forme**. Les sorties structurées d'OpenAI imposent que tous les champs soient obligatoires et n'acceptent qu'une partie des contraintes Zod : les nombres de scènes ou de choix sont vérifiés par les règles, pas par le schéma.
- `GeneratedAdventureMapper` convertit cette réponse en `Adventure` : il retire les champs de langue et **ajoute les identifiants des choix** (`<sceneId>-choice-<n>`), que le modèle n'a pas à inventer.
- **Instructions** (`adventurePrompt.ts`, en anglais) : les règles R1 à R12 reformulées pour le modèle, écrire dans la langue de l'idée, renseigner honnêtement les deux champs de langue, ne pas utiliser les caractères d'Ink. L'idée est envoyée comme message de l'utilisateur, séparée des instructions.

#### 15.2.4 Règles et validation

```ts
type RuleId = "R1" | "R2" | ... | "R13";

interface ValidationIssue {
  readonly ruleId: RuleId;
  readonly sceneId?: string;   // scène concernée, pour le signalement en F5
  readonly choiceId?: string;
}

interface ValidationRule {
  readonly id: RuleId;
  check(adventure: Adventure): readonly ValidationIssue[];
}

class AdventureValidator {
  constructor(private readonly rules: readonly ValidationRule[]) {}
  validate(adventure: Adventure): readonly ValidationIssue[];   // vide = valide
}
```

| Règle | Classe | Vérifie |
|---|---|---|
| — | `SceneReferencesRule` | Identifiants de scène uniques ; la scène de départ et chaque cible de choix existent. Appliquée en premier : sans elle, les autres règles ne peuvent pas parcourir l'aventure |
| R1 | `SceneCountRule` | 4 à 6 scènes, fins comprises |
| R2 | `EndingCountRule` | Exactement 2 fins |
| R3 | `ChoiceCountRule` | 2 ou 3 choix par scène non finale |
| R4 | `BothEndingsSceneRule` | Une scène qui mène aux deux fins n'a que ces 2 choix |
| R7 | `DistinctTargetsRule` | Les choix d'une scène mènent à des scènes différentes |
| R8 | `NoCycleRule` | Aucune boucle (via `AdventureGraph`) |
| R9 | `ReachabilityRule` | La scène de départ n'est pas une fin ; toutes les scènes sont atteignables depuis elle |
| R10 | `EndingChoicesRule` | Une fin n'a aucun choix |
| R11 | `NonEmptyTextsRule` | Titre de l'aventure, titres et textes des scènes, textes des choix non vides (après retrait des espaces) |

- **R5 et R6** sont des permissions (« peut ») : rien à refuser, elles découlent de R3 et R7.
- **R12** (caractères d'Ink) **n'est pas appliquée en F2** : une aventure qui contient un caractère interdit est affichée, comme le demandent les spécifications. La règle sera écrite en F4/F5 avec le signalement du champ.
- **R13** (langue) n'est pas une règle sur l'aventure : `AdventureGenerationService` compare `ideaLanguage` et `adventureLanguage` renvoyées par le modèle (D2).
- Si `SceneReferencesRule` trouve un problème, le validateur s'arrête là ; sinon il applique toutes les règles et renvoie tous les problèmes (utile pour F5 et F8).

`AdventureGraph` (construit à partir d'une `Adventure`) : `reachableFrom(sceneId): ReadonlySet<string>` et `hasCycle(): boolean` (parcours en profondeur avec trois états : non visité, en cours, terminé).

#### 15.2.5 Générateur, erreurs et assemblage

```ts
type GeneratorOutcome =
  | { readonly ok: true; readonly adventure: Adventure;
      readonly ideaLanguage: Language; readonly adventureLanguage: Language }
  | { readonly ok: false; readonly error: GenerationErrorCode };

interface AdventureGenerator {
  generate(idea: string): Promise<GeneratorOutcome>;
}
```

**`OpenAiAdventureGenerator`** (constructeur : client OpenAI, nom du modèle)
- Un seul appel `client.responses.parse(...)` ; client créé avec `maxRetries: 0` (aucune nouvelle tentative automatique, conformément à F2) et un délai maximal de **60 secondes**.
- Réponse refusée par le modèle (`refusal`) → `REFUSED` ; réponse absente ou non conforme au schéma → `INVALID_ADVENTURE`.
- Toute exception passe par `GenerationErrorMapper` :

| Erreur OpenAI | Code |
|---|---|
| `AuthenticationError` (401) | `INVALID_API_KEY` |
| `RateLimitError` (429) avec le code `insufficient_quota` | `QUOTA_EXCEEDED` |
| `RateLimitError` (429), autre cas | `RATE_LIMITED` |
| `APIConnectionError`, `APIConnectionTimeoutError`, `InternalServerError` (5xx) | `NETWORK_ERROR` |
| `ContentFilterFinishReasonError` | `REFUSED` |
| `LengthFinishReasonError` (réponse coupée) ou erreur de lecture de la réponse (JSON, schéma) | `INVALID_ADVENTURE` |
| Toute autre erreur | `UNKNOWN_ERROR`, détail journalisé côté serveur uniquement |

**`MissingApiKeyGenerator`** : renvoie toujours `MISSING_API_KEY` sans appel réseau. Évite de disperser des tests « la clé existe-t-elle ? » dans le code.

**`AdventureGenerationService`** (constructeur : `IdeaValidator`, `AdventureGenerator`, `AdventureValidator`)
`generate(idea): Promise<GenerationResult>` : valide l'idée (sinon `INVALID_IDEA`, **sans appel au générateur**), envoie l'idée nettoyée, compare les langues, applique les règles. Toute exception imprévue → `UNKNOWN_ERROR`.

**`lib/server/composition.ts`** : `createAdventureGenerationService()` lit `OPENAI_API_KEY` et `OPENAI_MODEL` **à chaque appel** (jamais au chargement du module, § 9). Clé vide → `MissingApiKeyGenerator`. Modèle par défaut : **`gpt-5.4-mini`** (rapide, peu coûteux, sorties structurées) ; modifiable dans `.env.local` sans toucher au code (D3). `.env.example` documente `OPENAI_MODEL`.

**`app/actions/generate-adventure.ts`** (`'use server'`) : `generateAdventure(idea: string): Promise<GenerationResult>`. Vérifie que `idea` est bien une chaîne (point d'entrée public), puis appelle le service.

#### 15.2.6 Interface

**`useAdventureGeneration`** (*hook*) s'appuie sur `useActionState`, recommandé par la documentation Next.js pour les Server Actions :
- renvoie `{ adventure, error, isGenerating, generate(idea) }` ;
- `isGenerating` est vrai pendant l'appel ; une nouvelle génération réussie remplace l'aventure ; un échec **conserve l'aventure précédente** et affiche l'erreur.

**`IdeaForm`** reçoit une nouvelle propriété `isSubmitting` : bouton désactivé et libellé « Génération en cours… » pendant l'attente. Le champ reste modifiable et l'idée n'est jamais effacée. Double clic : le bouton est désactivé dès le premier clic, et `useActionState` traite les appels l'un après l'autre.

**`GenerationStatus`** : sous le formulaire, indicateur animé pendant la génération (`role="status"`, annoncé par les lecteurs d'écran), ou message d'erreur (`role="alert"`).

**`generationErrorMessages`** : un message distinct par code.

| Code | Message |
|---|---|
| `INVALID_IDEA` | Votre idée est vide ou dépasse 1 000 caractères. |
| `MISSING_API_KEY` | Aucune clé d'API OpenAI n'est configurée. Ajoutez `OPENAI_API_KEY` dans le fichier `.env.local`, puis redémarrez l'application. |
| `INVALID_API_KEY` | La clé d'API OpenAI est refusée. Vérifiez `OPENAI_API_KEY` dans le fichier `.env.local`, puis redémarrez l'application. |
| `NETWORK_ERROR` | Le service OpenAI est injoignable ou n'a pas répondu à temps. Réessayez dans un instant. |
| `RATE_LIMITED` | Trop de demandes envoyées en peu de temps. Patientez quelques secondes, puis réessayez. |
| `QUOTA_EXCEEDED` | Le crédit du compte OpenAI est épuisé. Vérifiez la facturation du compte. |
| `REFUSED` | Le modèle a refusé de traiter cette idée. Reformulez-la. |
| `INVALID_ADVENTURE` | L'aventure générée ne respecte pas les règles. Reformulez ou précisez votre idée, puis réessayez. |
| `UNKNOWN_ERROR` | Une erreur inattendue est survenue. Réessayez. |

**Régénération** : Générer reste disponible quand une aventure est affichée. La confirmation avant de remplacer une aventure **modifiée** sera ajoutée en F4, quand la modification des textes existera : en F2, rien ne peut encore être modifié.

#### 15.2.7 Affichage provisoire de l'aventure

Le graphe n'arrive qu'en F3. Pour que tu puisses vérifier F2 (langue, nombre de scènes, cibles des choix), F2 affiche un **plan en lecture seule** sous le formulaire : titre de l'aventure, puis chaque scène (titre, mention « Départ » ou « Fin », texte, et choix avec le titre de la scène cible). Le composant `AdventureOutline` sera **retiré en F3**, remplacé par le graphe.

#### 15.2.8 Tests

Aucun test n'appelle OpenAI. Aventure d'exemple figée `tests/fixtures/sample-adventure.ts` (5 scènes dont 2 fins, conforme à toutes les règles) ; `FakeAdventureGenerator` renvoie un résultat choisi par le test et compte ses appels.

| Fichier | Cas principaux |
|---|---|
| `AdventureSchema.test.ts` | L'aventure d'exemple est acceptée ; un champ manquant est refusé |
| `AdventureGraph.test.ts` | Scènes atteignables ; boucle détectée ; aucune boucle dans l'exemple |
| `rules/*.test.ts` | Pour chaque règle : l'exemple passe, une aventure modifiée pour la violer est signalée avec la bonne scène |
| `AdventureValidator.test.ts` | Plusieurs problèmes regroupés ; arrêt après une référence inconnue |
| `GeneratedAdventureMapper.test.ts` | Identifiants de choix ajoutés ; champs de langue retirés |
| `GenerationErrorMapper.test.ts` | Chaque erreur OpenAI donne le bon code (erreurs construites avec les classes de la bibliothèque) |
| `AdventureGenerationService.test.ts` | Idée vide → `INVALID_IDEA` et générateur jamais appelé ; idée nettoyée transmise ; erreur du générateur transmise ; langues différentes → `INVALID_ADVENTURE` ; règle violée → `INVALID_ADVENTURE` ; caractère d'Ink dans un texte → aventure acceptée (R12 hors F2) ; exception → `UNKNOWN_ERROR` |

**Test fonctionnel à faire de ton côté** (clé renseignée dans `.env.local`, `npm run dev`) :
1. Idée en français → aventure en français ; idée en anglais → aventure en anglais. Le plan affiché respecte les règles (4 à 6 scènes, 2 fins…).
2. Pendant la génération : indicateur visible, bouton désactivé ; un double clic n'envoie qu'une requête (onglet Réseau des outils de développement, facultatif).
3. Régénérer : la nouvelle aventure remplace l'ancienne.
4. Vider `OPENAI_API_KEY`, redémarrer, générer : message de clé absente. Mettre une fausse clé : message de clé refusée. Remettre la vraie clé.
5. Couper le Wi-Fi puis générer : message réseau, idée conservée.

Les cas quota, limite de débit, refus et aventure hors règles sont difficiles à provoquer à la main : ils sont couverts par les tests automatiques.

#### 15.2.9 Commits prévus

1. `docs: specify F2 technical design`
2. `feat(adventure): add adventure model and schema`
3. `test: add sample adventure fixture`
4. `feat(adventure): add AdventureGraph`
5. `feat(adventure): add validation rules and AdventureValidator`
6. `test(adventure): cover graph and validation rules`
7. `feat(generation): add generation result and service`
8. `test(generation): cover AdventureGenerationService with a fake generator`
9. `feat(generation): add OpenAI adventure generator`
10. `test(generation): cover OpenAI error mapping`
11. `feat(generation): add generateAdventure server action`
12. `feat(generation): show generation status and errors`
13. `feat(adventure): add temporary adventure outline`
14. `docs: document OPENAI_MODEL in .env.example`

### 15.3 F3 Graphe

Issue [#9](https://github.com/Clashman16/Test-Nabojo/issues/9), branche `feature/f3-graph`.

#### 15.3.1 Vue d'ensemble

```
Adventure ──► AdventureGraphLayout.layout(adventure)        lib/graph, logique pure (dagre)
                 │  GraphLayout : cartes et flèches positionnées, sans React
                 ▼
              toFlowElements(layout, adventure)              components/graph
                 │  nœuds et arêtes au format React Flow
                 ▼
              AdventureGraphView                             React Flow en lecture seule
                 ├─ SceneNode   (une carte par scène)
                 └─ ChoiceEdge  (une flèche par choix, texte à mi-longueur)
```

Le calcul de la disposition est séparé de l'affichage : il ne dépend ni de React ni du navigateur, et il est testé avec Vitest comme le reste du domaine. React Flow ne fait que dessiner des positions déjà calculées.

#### 15.3.2 Fichiers

```
lib/graph/
  GraphLayout.ts               Types : SceneBox, ChoiceArrow, GraphLayout, SceneKind
  graphDimensions.ts           Tailles fixes d'une carte et d'une étiquette de choix
  AdventureGraphLayout.ts      Aventure → disposition calculée (dagre)
  AdventureGraphLayout.test.ts
components/graph/
  toFlowElements.ts            GraphLayout → nœuds et arêtes React Flow
  toFlowElements.test.ts
  AdventureGraphView.tsx (+ .module.css)   Titre de l'aventure et graphe
  SceneNode.tsx (+ .module.css)            Carte d'une scène
  ChoiceEdge.tsx (+ .module.css)           Flèche et texte d'un choix
```

Retirés : `components/adventure/AdventureOutline.tsx` et son CSS (plan provisoire de F2, § 15.2.7).

Le composant s'appelle `AdventureGraphView` (et non `AdventureGraph` comme prévu au § 3) pour ne pas porter le même nom que la classe `lib/adventure/AdventureGraph`, qui parcourt le graphe pour la validation.

#### 15.3.3 Disposition : `AdventureGraphLayout`

- `layout(adventure): GraphLayout`, sans effet de bord : la même aventure donne toujours la même disposition.
- Bibliothèque **dagre** (`@dagrejs/dagre`, déjà installée), disposition en couches **de haut en bas** : le départ en haut, les fins en bas. Comme une aventure n'a pas de boucle (R8), chaque flèche descend.
- **Tailles fixes** : carte de 280 × 200 px, étiquette de choix de 180 × 64 px. Un texte plus long défile dans sa carte. Avec des tailles fixes, la disposition se calcule sans mesurer l'écran (donc testable hors navigateur), et **taper du texte en F4 ne fera jamais bouger les cartes**.
- Chaque texte de choix est donné à dagre comme **étiquette de la flèche**, centrée (`labelpos: "c"`). dagre réserve sa place, la pose au milieu du trajet et fait passer la flèche par elle : les textes des choix ne recouvrent ni les cartes ni les autres textes.
- Résultat :
  - `SceneBox` : `sceneId`, `kind` (`start`, `scene` ou `ending`), position du coin haut gauche, taille ;
  - `ChoiceArrow` : `choiceId`, scène d'origine, scène cible, points du trajet, position de l'étiquette.

#### 15.3.4 Affichage : React Flow

**`toFlowElements(layout, adventure)`** traduit la disposition en nœuds (`type: "scene"`) et arêtes (`type: "choice"`, pointe de flèche `ArrowClosed`) ; les textes viennent de l'aventure.

**`AdventureGraphView`** : titre de l'aventure (`h2`), puis le graphe dans un cadre plus large que le formulaire (environ 70 % de la hauteur de l'écran).

| Réglage React Flow | Valeur | Pourquoi |
|---|---|---|
| `nodesDraggable`, `nodesConnectable`, `edgesReconnectable`, `elementsSelectable` | `false` | Aucune carte ni flèche ne bouge, aucun lien ne se crée (critère d'acceptation) |
| `deleteKeyCode` | `null` | La touche Suppr ne retire rien |
| `fitView` | activé | Toute l'aventure est visible à l'arrivée |
| `minZoom` / `maxZoom` | 0,25 / 2 | Zoom borné |
| `<Controls showInteractive={false} />` | zoom +, zoom −, recadrer | Zoom sans molette ; le bouton « verrou » est inutile puisque rien n'est modifiable |
| `<Background />` | grille de points | Repère visuel pendant le déplacement |

Déplacer la vue (glisser le fond) et zoomer (molette, boutons) ne changent que la **vue**, jamais les positions calculées.

**`SceneNode`** : titre et texte de la scène. Le texte défile dans la carte : la classe `nowheel` de React Flow fait que la molette fait défiler le texte au lieu de zoomer. Les points d'accroche des flèches (`Handle`, en haut et en bas) sont invisibles et non connectables.

**Départ et fins reconnaissables sans lire les textes** : la couleur ne suffit pas (daltonisme), chaque type a donc aussi une forme et un symbole.

| Type | Bordure | Bandeau en haut de la carte |
|---|---|---|
| Départ | Épaisse, verte | ▶ Départ |
| Scène | Fine, grise | aucun |
| Fin | Double, violette | ⚑ Fin |

**`ChoiceEdge`** : trajet calculé par dagre, dessiné en courbe ; texte du choix dans une étiquette HTML (`EdgeLabelRenderer`) posée à la position calculée. En F4, cette étiquette deviendra un champ modifiable : c'est pour cela qu'elle est en HTML et non en SVG.

**Nouvelle génération** : la nouvelle aventure remplace l'ancienne et la vue est recadrée sur le nouveau graphe.

**Feuille de style** de React Flow (`@xyflow/react/dist/style.css`) importée dans `AdventureGraphView`, comme le permet Next.js pour les styles d'une bibliothèque.

#### 15.3.5 Préparation de F4

F3 affiche les textes ; F4 les rendra modifiables dans la carte et l'étiquette elles-mêmes. Les tailles fixes et le défilement interne évitent déjà que la saisie déplace la vue ou les cartes.

#### 15.3.6 Tests

Environnement `node`, sans navigateur (F8) : on teste la **disposition** et sa **traduction**, pas le dessin.

| Fichier | Cas principaux |
|---|---|
| `AdventureGraphLayout.test.ts` | Autant de cartes que de scènes et de flèches que de choix, avec les bons identifiants ; départ `start`, fins `ending`, autres `scene` ; le départ est la carte la plus haute ; chaque flèche descend de sa scène d'origine vers sa cible ; aucune carte n'en chevauche une autre ; chaque étiquette est entre sa scène d'origine et sa cible ; deux appels donnent la même disposition |
| `toFlowElements.test.ts` | Un nœud par carte (type, position, titre, texte, `kind`) ; une arête par flèche (origine, cible, texte du choix, pointe de flèche) |

**Test fonctionnel à faire de ton côté** (`npm run dev`) :
1. Générer une aventure : son titre et le graphe remplacent l'ancien plan ; compter les cartes (= scènes) et les flèches (= choix).
2. Chaque texte de choix est sur sa flèche, vers le milieu, sans recouvrir une carte.
3. Départ et fins se repèrent d'un coup d'œil.
4. Essayer de glisser une carte ou une flèche : rien ne bouge (c'est la vue qui se déplace). Zoomer, dézoomer, recadrer : la disposition reste la même.
5. Molette sur un texte long dans une carte : le texte défile, la vue ne zoome pas.
6. Régénérer : le nouveau graphe remplace l'ancien et est recadré.

#### 15.3.7 Commits prévus

1. `docs: specify F3 technical design`
2. `feat(graph): add AdventureGraphLayout with dagre`
3. `test(graph): cover AdventureGraphLayout`
4. `feat(graph): map the layout to React Flow elements`
5. `feat(graph): add SceneNode and ChoiceEdge`
6. `feat(graph): show the adventure graph`
7. `refactor: remove the temporary adventure outline`

### 15.4 Correctif : affiner l'aventure à partir de l'idée

Issue [#13](https://github.com/Clashman16/Test-Nabojo/issues/13) (Bug P0), branche `fix/refine-adventure-from-idea`. Modifie F2 (voir « Affinage » dans les spécifications fonctionnelles).

#### 15.4.1 Principe

Chaque génération était indépendante : le modèle ne voyait que l'idée, il réinventait donc tout. Pour **affiner**, on lui envoie aussi **l'aventure actuelle** et **l'idée qui l'a produite**, avec la consigne de la retravailler plutôt que d'en écrire une autre.

```
Affiner l'aventure ──► generateAdventure(idée, { idée précédente, aventure actuelle })
Nouvelle aventure  ──► generateAdventure(idée)                      comme avant
```

#### 15.4.2 Domaine et génération

- **`GenerationRequest`** : `{ idea, base? }`, où `base = { idea, adventure }` est le point de départ de l'affinage. `AdventureGenerator.generate(request)` reçoit cette requête au lieu de la seule idée.
- **`RefinementBaseParser`** : la Server Action est un point d'entrée public, la base reçue du navigateur est donc revérifiée. Elle est acceptée seulement si l'idée précédente est valide (`IdeaValidator`), si l'aventure a la bonne forme (`AdventureSchema`), respecte R1 à R11 (`AdventureValidator`) et fait moins de 20 000 caractères en JSON. Sinon : erreur `INVALID_IDEA`, et rien n'est envoyé au modèle.
- **`AdventureGenerationService.generate(request)`** : mêmes étapes qu'avant ; la base validée est transmise au générateur.
- **`adventurePrompt.ts`** :
  - `ADVENTURE_INSTRUCTIONS` gagne un paragraphe « Revising an adventure » : quand une aventure actuelle est fournie, la retravailler ; garder les mêmes identifiants de scène, les mêmes choix et cibles, le même titre et les mêmes textes ; ne changer que ce que la différence entre l'idée précédente et la nouvelle idée demande ; ne modifier la structure que si la nouvelle idée le demande explicitement ; avec la même idée, renvoyer l'aventure sans changement.
  - `buildAdventureInput(request)` construit le message envoyé au modèle : l'idée seule pour une nouvelle aventure ; sinon trois parties délimitées (idée précédente, aventure actuelle en JSON, nouvelle idée). Les identifiants des choix sont retirés du JSON : le modèle ne les produit pas.
- La langue suit toujours la **nouvelle** idée (R13) : si l'auteur passe du français à l'anglais, l'aventure est traduite.

#### 15.4.3 Interface

- **`useAdventureGeneration`** garde, en plus de l'aventure, **l'idée qui l'a produite**. Il expose `refine(idea)` (avec la base) et `generateNew(idea)` (sans base). Un échec conserve l'aventure et sa base.
- **`IdeaForm`** :
  - sans aventure : un seul bouton **Générer** (inchangé) ;
  - avec une aventure : bouton principal **Affiner l'aventure**, bouton secondaire **Nouvelle aventure** ;
  - pendant l'attente : les deux boutons sont inactifs, le bouton cliqué affiche « Génération en cours… ».
- La confirmation avant **Nouvelle aventure** quand des textes ont été modifiés arrive avec F4, comme prévu (rien n'est encore modifiable).

#### 15.4.4 Tests

| Fichier | Cas principaux |
|---|---|
| `RefinementBaseParser.test.ts` | Base absente → aucune base ; base valide acceptée ; idée précédente vide, aventure mal formée, aventure hors règles, JSON trop long → refusée |
| `adventurePrompt.test.ts` | Sans base : le message est l'idée seule ; avec base : il contient l'idée précédente, l'aventure (sans identifiants de choix) et la nouvelle idée, dans cet ordre |
| `AdventureGenerationService.test.ts` | La base est transmise au générateur ; une base invalide donne `INVALID_IDEA` sans appeler le générateur |

`FakeAdventureGenerator` enregistre désormais les requêtes reçues (`receivedRequests`).

**Mesure sur de vraies générations** (fichier temporaire jamais commité, comme pour le correctif R4) : pour plusieurs idées, générer, puis affiner avec la même idée et avec un détail ajouté ; compter les cas où la structure (scènes, choix, cibles) et le titre sont conservés.

**Test fonctionnel à faire de ton côté** :
1. Générer une aventure, puis cliquer sur **Affiner l'aventure** sans changer l'idée : même graphe, textes quasi identiques.
2. Ajouter un détail à l'idée, affiner : même graphe, le détail apparaît dans les textes concernés.
3. Demander explicitement un changement de structure (ex. « ajoute une scène ») : la structure change et respecte toujours les règles.
4. **Nouvelle aventure** : une aventure différente remplace l'actuelle.

#### 15.4.5 Commits prévus

1. `docs: specify adventure refinement from the idea`
2. `feat(generation): add GenerationRequest and RefinementBaseParser`
3. `feat(generation): send the current adventure to the model when refining`
4. `test(generation): cover refinement requests and prompt input`
5. `feat(idea): add refine and new adventure buttons`

### 15.5 Correctif : graphe en pleine page et panneau latéral

Issue [#14](https://github.com/Clashman16/Test-Nabojo/issues/14) (Bug P1), branche `fix/full-page-graph-overlay`. Modifie F3.

#### 15.5.1 Disposition

```
Panneau déployé                                       Panneau rabattu
┌─ panneau ──────────[Masquer le panneau]┐┃          ┃┃[Afficher le panneau]                 │
│ Mini-aventure à choix                  │┃          ┃┃                                      │
│ consigne                               │┃ ◄─►      ┃┃      graphe en pleine page           │
│ [idée              ]                   │┃ bord     ┃┃ ◄─ bande à tirer                     │
│ [Affiner] [Nouvelle aventure]          │┃ à tirer  ┃┃                                      │
└────────────────────────────────────────┘┃          ┃┃                                      │
        graphe en pleine page derrière
```

- **Graphe** : calque qui remplit toute la fenêtre (`position: fixed; inset: 0`), sans défilement de la page. Sans aventure, ce calque est un fond vide. Il ne bouge jamais quand le panneau s'ouvre, se rabat ou change de largeur.
- **Titre de l'aventure** : bandeau en haut au centre, posé sur le graphe avec le composant `Panel` de React Flow ; le cadrage réserve sa place en haut.
- **Panneau latéral** : à gauche, sur toute la hauteur, fond opaque, ombre. Son contenu (titre de l'application, consigne, `IdeaForm`, `GenerationStatus`) défile si la fenêtre est basse.
- **Largeur** : 480 px à l'ouverture de la page, qui est aussi la **largeur maximale** (réduite si la fenêtre est trop étroite, pour laisser 48 px au graphe). Le bord droit porte une poignée (petite barre verticale) à faire glisser.
- **Rabattu** : le panneau devient une bande de 24 px contre le bord gauche ; toute la bande sert de poignée pour le tirer. Le contenu n'est pas écrasé : en dessous de 320 px il est coupé à droite, et rabattu il est caché et marqué `inert` (plus de focus clavier). Il reste monté : l'idée n'est pas perdue.
- **Règles de largeur** :
  - pendant le glissement, la largeur suit le pointeur, entre 24 px et la largeur maximale ;
  - relâché à moins de 320 px (trop étroit pour être lu), le panneau se rabat ;
  - **Masquer le panneau** le rabat ; **Afficher le panneau** le déploie à la largeur maximale ;
  - au clavier, sur la poignée : flèches gauche et droite, pas de 16 px, même règle de rabat ; depuis la bande, flèche droite → 320 px ;
  - sans aventure, il ne peut pas être rabattu : le bouton est inactif et le glissement s'arrête à 320 px.
- **Bouton Masquer / Afficher** : en haut à droite du panneau ; rabattu, il est juste à droite de la bande. `aria-expanded` et `aria-controls` annoncent l'état aux lecteurs d'écran. La poignée est annoncée comme séparateur (`role="separator"`, largeur courante, minimale et maximale).
- **Animation** : la largeur change en 250 ms au clic sur le bouton ; elle suit le pointeur sans délai pendant le glissement.
- **Boutons de zoom** : en haut à droite de la fenêtre, pour ne pas passer sous le panneau.

#### 15.5.2 Composants

```
app/page.tsx                      Passe le titre et la consigne (rendus côté serveur) à AdventureStudio
components/AdventureStudio.tsx    Assemble le calque du graphe et le panneau
components/layout/
  OverlayPanel.tsx (+ .module.css)        Panneau latéral : largeur, rabat, contenu, bouton, poignée
  OverlayToggle.tsx (+ .module.css)       Bouton Masquer / Afficher le panneau
  PanelResizeHandle.tsx (+ .module.css)   Poignée du bord droit (souris, tactile, clavier)
hooks/useSidePanel.ts             Largeur du panneau, glissement, clavier, bouton
lib/layout/panelWidth.ts          PanelWidthRules : règles pures de largeur et de rabat
components/graph/AdventureGraphView   Remplit son conteneur ; titre dans un Panel React Flow
```

**`PanelWidthRules(canFold)`** (logique pure, testée) : `maxWidth`, `whileDragging`, `afterDragging`, `toggled`, `withKeyboard`, `shown`, `isFolded`. `canFold` vaut vrai dès qu'une aventure est affichée.

**`useSidePanel(hasAdventure)`** garde la largeur, suit la largeur de la fenêtre, le pointeur pendant le glissement (événements `pointer`, souris et tactile), et applique ces règles. Pendant le glissement, l'animation est coupée et la sélection de texte bloquée.

#### 15.5.3 Tests

| Fichier | Cas principaux |
|---|---|
| `panelWidth.test.ts` | Glissement : suit le pointeur, jamais au-delà de la largeur par défaut ni en deçà de la bande, 320 px minimum sans aventure, place laissée au graphe dans une fenêtre étroite. Relâchement : largeur lisible conservée, trop étroit → rabattu (ou 320 px sans aventure). Bouton : rabat, déploie à la largeur par défaut, sans effet sans aventure. Clavier : un pas, rabat sous 320 px, réouverture depuis la bande, plafond. Largeur affichée : panneau rabattu montré ouvert sans aventure, largeur réduite si la fenêtre rétrécit |

**Test fonctionnel à faire de ton côté** :
1. Page vide : le panneau est déployé, le bouton « Masquer le panneau » est grisé ; faire glisser le bord : il ne descend pas sous 320 px et ne dépasse pas sa largeur de départ.
2. Générer : le graphe remplit la fenêtre derrière le panneau, ses textes sont lisibles sans zoomer.
3. Masquer le panneau : il se rabat en une bande à gauche, « Afficher le panneau » est à côté. Afficher : il revient à sa largeur de départ, l'idée intacte.
4. Tirer la bande : le panneau se déploie ; le tirer loin à droite : il s'arrête à sa largeur de départ ; le relâcher très étroit : il se rabat.
5. Fenêtre réduite en hauteur : le contenu du panneau défile, la page non.

#### 15.5.4 Commits prévus

1. `docs: specify the full-page graph with an overlay panel`
2. `feat(layout): add overlay visibility rule and hook`
3. `test(layout): cover overlay visibility`
4. `feat(layout): add OverlayPanel and OverlayToggle`
5. `feat(graph): show the graph full page behind the overlay panel`
6. `docs: specify the sliding and resizable side panel`
7. `feat(layout): add panel width rule and resize hook`
8. `test(layout): cover panel width bounds`
9. `feat(layout): slide the panel to the left and resize it from its edge`
10. `docs: specify the folding side panel`
11. `feat(layout): fold the side panel into a strip and cap its width`
12. `test(layout): cover folding and width rules`

### 15.6 F4 Édition des textes

Issue [#17](https://github.com/Clashman16/Test-Nabojo/issues/17), branche `feature/f4-text-editing`.

#### 15.6.1 Vue d'ensemble

```
useAdventureGeneration ──► aventure générée
                              │
                              ▼
useAdventureEditor ── adventureReducer (load, editText)      lib/editor, logique pure
   │  aventure modifiée, aventure chargée, erreurs par champ
   │                     ▲
   │        AdventureTextChecker ── TextRule[]                lib/adventure/text, logique pure
   ▼                       NonEmptyTextRule (R11), InkSafeTextRule (R12)
AdventureGraphView ── AdventureEditingContext ──► SceneNode, ChoiceEdge, titre
                                                     └─ EditableText (champ + message d'erreur)
```

- La **structure** (scènes, choix, cibles) n'est jamais modifiée : la seule action d'édition, `editText`, remplace un texte. La disposition du graphe, les nœuds et les flèches de React Flow sont calculés à partir de l'**aventure chargée**, une fois par génération, et ne contiennent **aucun texte**. Chaque champ lit son texte dans l'**aventure modifiée** par le contexte (`textOf`).
- Pourquoi : si les flèches changeaient à chaque frappe, React Flow recréerait les étiquettes des choix et le champ en cours de saisie perdrait le focus.
- Les règles de texte vérifient un texte isolé et renvoient la position du caractère fautif. Elles servent ici au signalement sur le champ ; F5 les réutilisera pour le bandeau.

#### 15.6.2 Fichiers

```
lib/adventure/text/
  TextField.ts               TextFieldRef (quel champ), textFieldKey, TextFieldKind
  TextIssue.ts               Problème d'un texte : vide, ou séquence interdite (ligne, colonne)
  TextRule.ts                Interface : check(text, kind) → TextIssue | null
  NonEmptyTextRule.ts        R11 : texte vide ou seulement des espaces
  InkSafeTextRule.ts         R12 : première séquence interdite d'Ink et sa position
  AdventureTextFields.ts     Liste des champs d'une aventure ; textOf : texte courant d'un champ
  AdventureTextChecker.ts    Applique les règles à chaque champ → erreurs par clé de champ
  textRules.test.ts          Tests des règles, des champs et du vérificateur
lib/editor/
  adventureReducer.ts        État : aventure chargée, aventure modifiée ; actions load et editText
  adventureReducer.test.ts
hooks/useAdventureEditor.ts  Charge chaque aventure générée, expose textes, erreurs et editText
components/editor/
  EditableText.tsx (+ .module.css)   Champ multiligne avec son message d'erreur
  textIssueMessages.ts               Messages en français des erreurs de texte
  AdventureEditingContext.ts         Fournit erreurs et editText aux cartes et étiquettes
  confirmDiscardEdits.ts             Confirmation avant de remplacer une aventure modifiée
```

#### 15.6.3 Règles de texte

- **`TextFieldRef`** désigne un champ : `{ kind: "adventureTitle" }`, `{ kind: "sceneTitle", sceneId }`, `{ kind: "sceneText", sceneId }`, `{ kind: "choiceText", sceneId, choiceId }`. `textFieldKey(ref)` en fait une clé texte stable (ex. `choiceText:scene_1:scene_1-choice-2`).
- **`TextIssue`** : `{ kind: "empty" }` ou `{ kind: "forbidden", sequence, line, column }` (ligne et colonne comptées à partir de 1).
- **`NonEmptyTextRule`** : vide, ou seulement des espaces et retours à la ligne.
- **`InkSafeTextRule`** : parcourt le texte et renvoie la **première** séquence interdite (tableau R12) :
  - n'importe où : `->` `<-` `<>` `//` `/*` `#` `{` `}` `\` ;
  - en début de ligne, après d'éventuels espaces : `-` `*` `+` `=` `~` ;
  - dans un texte de choix seulement : `[` `]`.
  - À une même position, la séquence la plus longue est signalée (`->` plutôt que `-`). « 50/50 » et « un tiret - au milieu » restent acceptés.
- **`AdventureTextChecker`** reçoit la liste des règles (ordre : vide, puis Ink) et garde le premier problème de chaque champ. Ajouter une règle de texte = ajouter une classe.

**Messages** (`textIssueMessages.ts`) :

| Problème | Message |
|---|---|
| Vide | Ce texte est vide. |
| Interdit | Caractère interdit « # » (ligne 2, colonne 5). |

#### 15.6.4 État d'édition

- **`adventureReducer`** (fonction pure) : état `{ loaded, adventure }`.
  - `load(adventure)` : nouvelle aventure générée ; `loaded` et `adventure` deviennent cette aventure.
  - `editText(ref, text)` : renvoie une copie de l'aventure avec ce seul texte changé ; si le texte est identique ou le champ inconnu, l'état est inchangé.
- **`useAdventureEditor(generated)`** : charge l'aventure générée dès qu'elle change, et expose :
  - `adventure` (modifiée), `loaded` (pour la disposition et le recadrage) ;
  - `issues` : erreurs par clé de champ, recalculées à chaque modification ;
  - `hasTextErrors` : utilisé par F6 et F7 pour griser **Jouer** et **Exporter**, qui n'existent pas encore ; dès F4, il grise **Affiner l'aventure** ;
  - `isModified` : un texte diffère de l'aventure chargée ;
  - `editText(ref, text)`.

#### 15.6.5 Interface

- **Titre de l'aventure** : le bandeau en haut au centre devient un champ.
- **Carte de scène** (280 × 200, inchangée) : champ du titre (2 lignes visibles) puis champ du texte, qui prend la place restante et défile.
- **Étiquette de choix** (180 × 64, inchangée) : un champ qui remplit l'étiquette.
- **Erreur** : bordure rouge, `aria-invalid`, message relié au champ par `aria-describedby`. Dans une carte, le message s'affiche sous le champ ; pour une étiquette de choix, trop petite, il s'affiche en bulle sous l'étiquette.
- Chaque champ a un nom pour les lecteurs d'écran (« Titre de la scène », « Texte du choix »…).
- **La vue ne bouge pas pendant la saisie** :
  - les champs portent les classes `nodrag`, `nopan` et `nowheel` de React Flow : sélectionner à la souris sélectionne le texte au lieu de déplacer la vue, la molette fait défiler le champ ;
  - `zoomOnDoubleClick={false}` : un double-clic sélectionne un mot sans zoomer ;
  - `nodesFocusable`, `edgesFocusable` et `autoPanOnNodeFocus` désactivés : cliquer dans une carte ne recentre pas la vue ;
  - la disposition et la clé React du graphe dépendent de l'aventure **chargée** : taper ne recalcule pas la disposition et ne recadre pas.
- **Affiner l'aventure** envoie l'aventure **modifiée** comme base : les corrections de l'auteur sont gardées. Il est grisé tant qu'un texte est en erreur, avec le message « Corrigez les textes signalés pour affiner l'aventure. »
- **Nouvelle aventure** : si un texte a été modifié, le navigateur demande confirmation (`window.confirm`) : « Vos modifications seront perdues. Générer une nouvelle aventure ? ». Annuler ne lance rien.
- **R12 n'est pas ajoutée à la validation de la génération** : une aventure générée qui contient un caractère interdit est affichée, avec le champ signalé.

#### 15.6.6 Tests

| Fichier | Cas principaux |
|---|---|
| `textRules.test.ts` : `NonEmptyTextRule` | Texte vide, espaces et retours à la ligne → vide ; texte normal accepté |
| `textRules.test.ts` : `InkSafeTextRule` | Chaque séquence interdite n'importe où ; chaque caractère de début de ligne, avec ou sans espaces avant, sur la 1re et sur une autre ligne ; `[` `]` refusés dans un choix seulement ; « 50/50 », « un tiret - au milieu » acceptés ; première séquence signalée, ligne et colonne exactes, `->` plutôt que `-` |
| `textRules.test.ts` : `adventureTextFields`, `textOf` | Tous les champs de l'aventure d'exemple, avec clé, nature et texte ; `textOf` lit chaque champ, vide pour un champ inconnu |
| `textRules.test.ts` : `AdventureTextChecker` | Aventure d'exemple sans erreur ; texte vide et caractère interdit signalés sur le bon champ ; vide prioritaire |
| `adventureReducer.test.ts` | Chargement ; modification de chaque nature de champ ; seul le texte visé change, structure identique ; texte identique ou champ inconnu → état inchangé ; aventure chargée conservée |

**Test fonctionnel à faire de ton côté** :
1. Générer, puis modifier le titre de l'aventure, le titre et le texte d'une scène, et le texte d'un choix, sur plusieurs lignes : la vue ne bouge pas, ni en tapant, ni en sélectionnant à la souris, ni au double-clic.
2. Vider un texte : le champ est signalé « Ce texte est vide. », **Affiner l'aventure** est grisé. Le corriger : tout revient.
3. Saisir `#`, `{`, `->`, un `*` en début de ligne, ou `[` dans un choix : caractère, ligne et colonne affichés.
4. Saisir « 50/50 » ou « un tiret - au milieu » : aucune erreur.
5. Modifier un texte puis **Affiner l'aventure** : la modification est conservée par le modèle.
6. Modifier un texte puis **Nouvelle aventure** : confirmation ; Annuler garde l'aventure.

#### 15.6.7 Commits prévus

1. `docs: specify F4 technical design`
2. `feat(adventure): add text rules and checker`
3. `test(adventure): cover empty and Ink-unsafe texts`
4. `feat(editor): add adventure reducer and editor hook`
5. `test(editor): cover text edits`
6. `feat(graph): make titles and texts editable in the graph`
7. `fix(graph): read the texts from the editor so typing keeps the focus`
8. `feat(idea): refine from the edited adventure and confirm a new one`

### 15.7 F5 Vérification des règles et de l'accessibilité

Issue [#19](https://github.com/Clashman16/Test-Nabojo/issues/19), branche `feature/f5-rule-check`.

#### 15.7.1 Vue d'ensemble

```
useAdventureEditor ── aventure modifiée
        │
        ▼
AdventureChecker.check(adventure) ── AdventureValidator (références, R1 à R12)     lib/adventure, logique pure
        │  AdventureReport : scènes, fins, état de chaque règle, problèmes par scène
        ▼
RuleBanner (bandeau en bas du graphe)      SceneNode (carte entourée si un problème la concerne)
```

- Le rapport est recalculé à chaque modification de texte (quelques scènes : le calcul est immédiat).
- Le même `AdventureChecker` servira aux tests automatisés de F8.

#### 15.7.2 Fichiers

```
lib/adventure/rules/InkSafeTextsRule.ts     R12 sur toute l'aventure (réutilise InkSafeTextRule de F4)
lib/adventure/AdventureReport.ts            Types : RuleStatus, RuleReport, AdventureReport
lib/adventure/AdventureChecker.ts           Aventure → rapport (compte, état des règles, problèmes par scène)
lib/adventure/createAdventureChecker.ts     Toutes les règles affichées dans le bandeau
lib/adventure/AdventureChecker.test.ts
components/rules/RuleBanner.tsx (+ .module.css)   Bandeau et détail des règles
components/rules/ruleDescriptions.ts              Phrase courte de chaque règle, en français
```

#### 15.7.3 Rapport

- **Règles affichées**, dans l'ordre : « références » (chaque choix mène à une scène existante, la scène de départ existe), R1 à R12.
- **`RuleStatus`** : `passed`, `failed`, ou `skipped` quand les références sont cassées (le validateur s'arrête alors, voir 15.2).
- **R5 et R6** sont des **autorisations** (« peut avoir », « plusieurs scènes peuvent ») : rien à vérifier. Elles sont listées avec l'état `allowed`.
- **R13** (langue) n'est pas dans le bandeau : elle est vérifiée par le serveur à la génération, et la spécification fonctionnelle demande R1 à R12.
- **`AdventureReport`** : `sceneCount`, `endingCount`, `rules` (identifiant, état, problèmes), `failedRuleIds`, `issuesByScene` (identifiants de règles par scène, hors R11 et R12, déjà signalées sur les champs), `isValid`.
- **R12 n'est toujours pas exigée à la génération** (choix de F2) : une aventure générée avec un caractère interdit est affichée, le bandeau est alors en erreur.

#### 15.7.4 Interface

- **Bandeau** (`Panel` React Flow en bas au centre, `role="status"`) :
  - conforme (vert) : « 5 scènes · 2 fins · ✓ Toutes les règles sont respectées » ;
  - en erreur (rouge) : « 5 scènes · 2 fins · ✗ 2 règles non respectées : R11, R12 » ;
  - bouton **Détails** / **Masquer le détail** (`aria-expanded`) : liste de toutes les règles, avec ✓ (respectée), ✗ (non respectée), « autorisation » ou « non vérifiée » et une phrase courte.
- **Cartes** : une scène concernée par un problème de structure a un contour rouge et une ligne « ⚠ R9 : scène inatteignable depuis le départ » (une ligne par règle). Les problèmes sans scène précise (boucle, nombre de scènes…) n'apparaissent que dans le bandeau.
- **Cadrage** : la marge du bas de `fitView` passe à 96 px pour que le bandeau ne cache pas les fins.
- **Éditeur** : `useAdventureEditor` expose `report`. `isValid` remplace `hasTextErrors` pour Jouer et Exporter (F6, F7). **Affiner l'aventure** reste bloqué par les seules erreurs de texte, puisque le serveur exige R1 à R11 de la base.

#### 15.7.5 Tests

| Fichier | Cas principaux |
|---|---|
| `rules.test.ts` | `InkSafeTextsRule` : aventure d'exemple acceptée ; caractère interdit dans le titre, une scène ou un choix signalé avec la scène et le choix |
| `AdventureChecker.test.ts` | Aventure d'exemple : 5 scènes, 2 fins, toutes les règles respectées, R5 et R6 en autorisation ; texte vide → R11 en échec ; caractère interdit → R12 en échec ; scène inatteignable → R9 sur la carte ; référence cassée → les autres règles non vérifiées ; problèmes de texte absents des problèmes par scène |

**Test fonctionnel à faire de ton côté** :
1. Générer : le bandeau indique le nombre de scènes et de fins, et « Toutes les règles sont respectées ».
2. **Détails** : chaque règle est listée avec son état.
3. Vider un texte : le bandeau passe au rouge avec R11 ; le corriger : il redevient vert, sans autre action.
4. Saisir `#` dans un texte : R12 en erreur ; l'enlever : retour au vert.
5. Le bandeau ne cache pas les fins après le cadrage.

#### 15.7.6 Commits prévus

1. `docs: specify F5 technical design`
2. `feat(adventure): add R12 rule and adventure checker`
3. `test(adventure): cover the adventure report`
4. `feat(editor): expose the rule report`
5. `feat(graph): add the rule banner and flag scene cards`

### 15.8 F7 Export Ink

Issue [#21](https://github.com/Clashman16/Test-Nabojo/issues/21), branche `feature/f7-ink-export`.

#### 15.8.1 Vue d'ensemble

```
ExportDialog ── nom saisi ──► AdventureExporter.export(adventure, nom)          lib/export
                                 1. ExportFileName : nom vide, caractères interdits, extension .ink
                                 2. AdventureChecker (F5) : toutes les règles respectées
                                 3. InkWriter : aventure → texte Ink                lib/ink, logique pure
                                 4. InkCompiler : compilation inkjs                 lib/ink
                              ◄── { ok: true, fileName, content } | { ok: false, errors }
            └─ FileDownloader.download(fileName, content)                          components/export
```

- Toute la chaîne tourne dans le navigateur ; aucun appel au serveur.
- Le compilateur d'inkjs (`inkjs/full`) est lourd : `InkCompiler` le charge au premier export (`import()` dynamique). La page n'en paie le poids que si l'auteur exporte.
- `AdventureExporter` reçoit ses dépendances (vérificateur, écrivain, compilateur) : les tests remplacent le compilateur par un faux qui échoue.

#### 15.8.2 Fichiers

```
lib/ink/
  InkWriter.ts              Aventure → texte Ink (format du § 7)
  InkCompiler.ts            Compile un texte Ink : { ok, story } | { ok: false, errors }
  InkWriter.test.ts         Format exact, histoire compilée rejouée avec ses textes, erreurs du compilateur
lib/export/
  ExportFileName.ts         Nom par défaut, vérification, extension
  ExportFileName.test.ts
  AdventureExporter.ts      Nom, règles, écriture, compilation
  AdventureExporter.test.ts
components/export/
  ExportDialog.tsx (+ .module.css)    Section « Votre aventure », bouton et fenêtre d'export
  FileDownloader.ts                   Téléchargement par un lien temporaire
  exportErrorMessages.ts              Messages en français
```

#### 15.8.3 Format et écriture

Format du § 7, avec ces précisions :

- **Noms de sections** : les scènes non finales deviennent `scene_1`, `scene_2`… et les fins `ending_1`, `ending_2`, dans l'ordre de l'aventure. Les identifiants générés par le modèle ne sont jamais écrits dans le fichier.
- **Retours à la ligne** : un choix et une étiquette (*tag*) Ink tiennent sur une ligne. Dans le titre de l'aventure, les titres de scène et les textes de choix, chaque retour à la ligne (et les espaces qui l'entourent) devient une espace. Le texte d'une scène garde ses lignes ; une ligne vide reste vide.
- **Espaces** : Ink ignore les espaces en début et en fin de ligne ; les textes sont donc écrits sans elles.
- **La compilation est le filet de sécurité** : des mots comme `VAR`, `INCLUDE` ou `TODO:` en début de ligne ont un sens en Ink sans être dans la liste de R12. S'ils cassent le fichier, la compilation échoue, l'erreur est listée et rien n'est téléchargé.

#### 15.8.4 Nom du fichier

- **Par défaut** : le titre de l'aventure sur une ligne, sans les caractères interdits, espaces multiples réduites ; « aventure » si le résultat est vide.
- **Refusé** : vide (ou seulement des espaces), ou contenant `\ / : * ? " < > |`. Le message cite les caractères trouvés.
- **Extension** : `.ink` est ajouté s'il manque ; `.INK` ou `.Ink` est gardé tel quel.

#### 15.8.5 Interface

- **Section « Votre aventure »** dans le panneau latéral, sous l'état de la génération, quand une aventure est affichée : bouton **Exporter en .ink**. Il est inactif tant que le bandeau de F5 est en erreur, avec le message « Corrigez les erreurs signalées pour exporter. » (F6 y ajoutera **Jouer**.)
- **Fenêtre d'export** (`<dialog>` ouvert avec `showModal()`) : titre « Exporter l'aventure », champ « Nom du fichier » prérempli, aide « L'extension .ink est ajoutée si elle manque. », boutons **Télécharger** et **Annuler**.
  - Échap ou Annuler ferment la fenêtre ; le focus revient au bouton Exporter.
  - Nom refusé : message sous le champ (`aria-invalid`, `aria-describedby`), rien n'est téléchargé.
  - Échec des règles ou de la compilation : « Le fichier n'a pas été créé : » suivi de la liste des erreurs (règles non respectées avec leur phrase de F5, erreurs du compilateur Ink).
  - Succès : téléchargement, puis fermeture.
- **Téléchargement** : `Blob` en UTF-8, lien `<a download>` temporaire cliqué puis retiré, adresse libérée (`URL.revokeObjectURL`). Le fichier va dans le dossier de téléchargement du navigateur, de la même façon partout.

#### 15.8.6 Tests

| Fichier | Cas principaux |
|---|---|
| `InkWriter.test.ts` | Aventure d'exemple : texte Ink exact ; noms de sections générés ; retours à la ligne dans un titre et un choix → espace ; lignes du texte d'une scène conservées ; le texte compile, et l'histoire rejouée (inkjs) donne chaque titre (étiquettes), texte de scène et texte de choix à l'identique, jusqu'aux deux fins |
| `InkWriter.test.ts` : `InkjsCompiler` | Texte invalide → erreurs, sans exception (le texte valide est couvert ci-dessus) |
| `ExportFileName.test.ts` | Nom par défaut depuis un titre avec caractères interdits, retours à la ligne, titre vide ; nom vide refusé ; chaque caractère interdit refusé ; `.ink` ajouté ; `.INK` gardé |
| `AdventureExporter.test.ts` | Succès : nom et contenu ; nom refusé ; règle non respectée → erreurs, pas de compilation ; échec de compilation (faux compilateur) → erreurs |

**Test fonctionnel à faire de ton côté** :
1. Générer : la section « Votre aventure » apparaît avec **Exporter en .ink**.
2. Exporter : le titre est proposé ; Télécharger : le fichier `.ink` arrive dans Téléchargements.
3. Ouvrir le fichier dans Inky : il compile, chaque scène, choix et fin est là avec son texte.
4. Nom vide, ou avec `:` ou `?` : message, pas de téléchargement.
5. Vider un texte : Exporter est inactif ; le corriger : il redevient actif.

#### 15.8.7 Commits prévus

1. `docs: specify F7 technical design`
2. `feat(ink): add InkWriter and InkCompiler`
3. `test(ink): cover the Ink format and compilation`
4. `feat(export): add file name rules, exporter and downloader`
5. `test(export): cover file names and export checks`
6. `feat(export): add the export dialog`

### 15.9 F6 Lecture

Issue [#23](https://github.com/Clashman16/Test-Nabojo/issues/23), branche `feature/f6-play`.

#### 15.9.1 Vue d'ensemble

```
PlayDialog ── useStoryPlayer(adventure)
                 │  InkWriter (F7) → texte Ink → InkjsCompiler (F7) → Story d'inkjs
                 ▼
              StoryPlayer(story)                                   lib/play, logique testée
                 current() : titre, paragraphes, choix, fin ?
                 choose(index) · back() · restart() · canGoBack
```

- **Décision D1** : la lecture joue le **texte Ink compilé**. Ce qui est joué est exactement ce qui est exporté, et chaque lecture vérifie aussi le fichier.
- La partie est préparée à l'ouverture de l'écran de lecture, avec les textes actuels de l'éditeur ; elle est oubliée à la fermeture.

#### 15.9.2 Fichiers

```
lib/play/
  PlayerScene.ts           Type de la scène affichée
  StoryPlayer.ts           Lecture d'une histoire inkjs : scène courante, choix, précédent, recommencer
  StoryPlayer.test.ts
hooks/useStoryPlayer.ts    Prépare la partie (écriture, compilation) et expose la scène et les actions
components/play/
  AdventureActions.tsx (+ .module.css)   Section « Votre aventure » : Jouer, Exporter, message de blocage
  PlayDialog.tsx (+ .module.css)         Bouton Jouer et écran de lecture plein écran
components/export/ExportDialog.tsx       Ne garde que le bouton et la fenêtre d'export
```

#### 15.9.3 `StoryPlayer`

- **Scène courante** : `story.ContinueMaximally()` lit tout le texte jusqu'aux choix. Le titre vient de l'étiquette `scene_title` de la scène (les étiquettes globales, comme le titre de l'aventure, sont ignorées). Le texte est découpé en **paragraphes** (une ligne Ink = un paragraphe, lignes vides retirées). Les choix sont les textes de `story.currentChoices`. Une scène sans choix est une **fin**.
- **`choose(index)`** : sauvegarde l'état de l'histoire (`story.state.ToJson()`) sur une pile, choisit, puis lit la scène suivante. Un indice hors des choix ne fait rien.
- **`back()`** : reprend le dernier état de la pile (`story.state.LoadJson`) et la scène affichée à ce moment-là. Sans état, ne fait rien.
- **`restart()`** : `story.ResetState()`, pile vidée, scène de départ.
- **`canGoBack`** : la pile n'est pas vide (faux sur la scène de départ).
- Les scènes affichées sont gardées avec la pile : reculer n'a pas à rejouer le texte.

#### 15.9.4 Interface

- **Section « Votre aventure »** (`AdventureActions`) : **Jouer** puis **Exporter en .ink**. Les deux sont inactifs tant que le bandeau de F5 est en erreur, avec un seul message : « Corrigez les erreurs signalées pour jouer ou exporter. »
- **Écran de lecture** : `<dialog>` ouvert avec `showModal()`, en plein écran (fond opaque) : le graphe et le panneau latéral ne sont plus visibles ni atteignables au clavier.
  - En haut : titre de l'aventure (petit) ; puis titre de la scène (`h2`), paragraphes du texte.
  - Choix : une liste de boutons ; sur une fin, la mention « ⚑ Fin » à la place.
  - En bas : **Précédent**, **Recommencer** (inactifs sur la scène de départ), **Quitter**. Échap quitte aussi.
  - À chaque changement de scène, le focus va sur le titre de la scène (`tabIndex={-1}`) : un lecteur d'écran lit la nouvelle scène.
  - Pendant la compilation : « Préparation de la lecture… ». En cas d'échec (ne devrait pas arriver, Jouer étant inactif si une règle est cassée) : « La lecture n'a pas pu démarrer : » et les erreurs.
- **Quitter** ferme l'écran : l'éditeur n'a pas été touché, graphe et textes sont inchangés.

#### 15.9.5 Tests

| Fichier | Cas principaux |
|---|---|
| `StoryPlayer.test.ts` | Départ : titre, texte, choix, pas de retour possible ; chaque choix mène à sa cible ; les deux fins atteintes, sans choix ; Précédent remonte scène par scène jusqu'au départ, puis ne fait plus rien ; Recommencer depuis une fin ; indice de choix invalide ignoré ; texte sur plusieurs lignes → plusieurs paragraphes |

**Test fonctionnel à faire de ton côté** :
1. Générer : Jouer et Exporter apparaissent dans « Votre aventure ».
2. Jouer : l'écran couvre tout, la scène de départ est affichée, Précédent et Recommencer sont inactifs.
3. Suivre des choix jusqu'à une fin : « ⚑ Fin », aucun choix.
4. Précédent plusieurs fois : retour scène par scène jusqu'au départ. Recommencer depuis une fin : retour au départ.
5. Atteindre l'autre fin.
6. Quitter (ou Échap) : retour à l'édition, graphe et textes inchangés.
7. Vider un texte : Jouer est inactif ; modifier un texte puis Jouer : le nouveau texte est affiché.

#### 15.9.6 Commits prévus

1. `docs: specify F6 technical design`
2. `feat(play): add StoryPlayer`
3. `test(play): cover playing, going back and restarting`
4. `feat(play): add the play screen and the adventure actions`

### 15.10 F8 Tests automatisés

Issue [#25](https://github.com/Clashman16/Test-Nabojo/issues/25), branche `feature/f8-automated-tests`.

#### 15.10.1 Vue d'ensemble

```
idée ──► AdventureGenerationService + FakeAdventureGenerator   (aucun appel à OpenAI)
            │  aventure d'exemple figée
            ▼
         AdventureExporter (F7) ──► fichier .ink exporté
            │
            ▼
         InkjsCompiler ──► StoryExplorer.explore(story)                lib/ink
            │  chemins, sections visitées, problèmes
            ▼
         assertions : compile, chaque chemin finit sur une fin sans boucle,
                      chaque scène et chaque fin visitée, R1 à R12 respectées (AdventureChecker, F5)
```

- Les tests des fonctionnalités précédentes couvrent déjà chaque pièce (règles, écriture Ink, lecture). F8 ajoute l'**exploration de toutes les branches** et un **test de bout en bout** sur le fichier réellement exporté.

#### 15.10.2 `StoryExplorer`

- **Parcours en profondeur** de tous les choix depuis le départ. Avant chaque choix, l'état de l'histoire est sauvegardé (`state.ToJson()`), puis restauré (`state.LoadJson`) pour essayer le choix suivant.
- **Scène atteinte** : Ink ne donne plus le nom de la section une fois `-> END` atteint. L'explorateur lit donc les **compteurs de visites** des sections (`state.VisitCountAtPathString`) : la section dont le compteur augmente est la scène atteinte. Ces compteurs ne sont complets qu'avec l'option `countAllVisits` du compilateur : `InkjsCompiler` l'active (sans effet visible sur la lecture ni l'export).
- **Boucle** : les compteurs font partie de l'état sauvegardé, donc chaque branche a les siens ; une section comptée deux fois sur un chemin est une boucle.
- **Sections** : celles du niveau principal de l'histoire compilée (`mainContentContainer.namedContent`).
- **Résultat** (`StoryExploration`) :
  - `paths` : chaque chemin complet (suite de sections), terminé par la section où l'histoire s'arrête ;
  - `visitedKnots` : sections visitées au moins une fois ;
  - `knots` : toutes les sections de l'histoire ;
  - `problems` : `loop` (section revue sur un chemin), `noEnding` (l'histoire s'arrête sans `-> END` : Ink le signale par une erreur « ran out of content »), `runtimeError` (autre erreur d'Ink), `tooLong` (garde : chemin de plus de 50 scènes).
- **`InkWriter.knotNames(adventure)`** devient public : il relie chaque scène à son nom de section (`scene_1`, `ending_1`…), pour comparer les sections Ink aux scènes de l'aventure.

#### 15.10.3 Fichiers

```
lib/ink/StoryExplorer.ts         Exploration de toutes les branches
lib/ink/StoryExplorer.test.ts    Aventure d'exemple, et histoires fautives écrites à la main
tests/export.e2e.test.ts         Idée → génération (faux LLM) → export → compilation → exploration → règles
```

#### 15.10.4 Tests

| Fichier | Cas principaux |
|---|---|
| `StoryExplorer.test.ts` | Aventure d'exemple : 5 chemins, tous terminés sur une fin, aucune boucle, toutes les sections visitées. Histoires fautives : boucle détectée ; branche qui s'arrête sans `-> END` détectée ; section jamais visitée détectée |
| `export.e2e.test.ts` | Parcours complet sans clé d'API ni réseau (`OPENAI_API_KEY` vide, `fetch` remplacé par une fonction qui échoue) : le fichier exporté compile ; chaque chemin finit sur l'une des 2 fins sans repasser par une scène ; chaque scène et chaque fin est visitée ; R1 à R12 respectées. Cas d'échec : export refusé si une règle n'est pas respectée ; erreur de compilation remontée |

- **Sans clé ni réseau** : Vitest ne charge pas `.env.local` ; la CI n'a aucun secret ; le test de bout en bout le vérifie lui-même.
- **CI** : elle exécute déjà `npm test` sur chaque Pull Request ; rien à changer.

#### 15.10.5 Commits prévus

1. `docs: specify F8 technical design`
2. `feat(ink): add StoryExplorer and count all visits`
3. `test(ink): cover branch exploration and its failures`
4. `test: add the end-to-end export test`

### 15.11 F9 Avertissement avant de quitter

Issue [#27](https://github.com/Clashman16/Test-Nabojo/issues/27), branche `feature/f9-leave-warning`.

#### 15.11.1 Fonctionnement

- Juste avant de recharger ou fermer la page, le navigateur envoie l'événement `beforeunload`. Si la page l'annule (`preventDefault()`), le navigateur affiche sa propre confirmation.
- Le texte de la confirmation est celui du navigateur : les navigateurs ignorent tout message personnalisé.
- Chrome ne l'affiche que si l'utilisateur a déjà interagi avec la page ; c'est toujours le cas ici, car générer une aventure demande un clic.
- La confirmation est active dès qu'une aventure est affichée, modifiée ou non : l'aventure n'est jamais sauvegardée.

#### 15.11.2 Classes

- **`LeaveGuard`** (`lib/browser/LeaveGuard.ts`) : reçoit la cible des événements (`window` dans l'application).
  - `enable()` s'abonne à `beforeunload` (une seule fois même si appelé deux fois) ;
  - `disable()` se désabonne ;
  - le gestionnaire appelle `preventDefault()` et renseigne `returnValue` (anciens navigateurs).
- **`useLeaveGuard(isActive)`** (`hooks/useLeaveGuard.ts`) : active la garde tant que `isActive` est vrai, la désactive sinon et quand le composant disparaît.
- **`AdventureStudio`** appelle `useLeaveGuard(hasAdventure)`.

#### 15.11.3 Tests

| Fichier | Cas principaux |
|---|---|
| `LeaveGuard.test.ts` | Garde activée : `beforeunload` annulé. Désactivée ou jamais activée : non annulé. Activée deux fois puis désactivée une fois : plus rien d'annulé (un seul abonnement) |

- Les tests tournent sous Node, qui fournit `EventTarget` et `Event` : aucun navigateur n'est nécessaire.
- **Vérification manuelle** : sans aventure, recharger ne demande rien ; avec une aventure, la confirmation apparaît ; un export (téléchargement) ne la déclenche pas.

#### 15.11.4 Commits prévus

1. `docs: specify F9 technical design`
2. `feat(browser): add LeaveGuard`
3. `test(browser): cover LeaveGuard`
4. `feat: warn before leaving with an adventure shown`

### 15.12 Bug P2: interface language, button icons and text limits

Issue [#29](https://github.com/Clashman16/Test-Nabojo/issues/29), branch `bugfix/p2-interface-language-icons-limits`.

#### 15.12.1 Interface language

- No translation library. `lib/i18n/Messages.ts` declares every text of the interface; `lib/i18n/translations/fr.ts` and `en.ts` implement it (the folder is not named `messages`: Windows ignores case, it would clash with `Messages.ts`): a missing text is a type error. Texts with values (counts, characters) are functions.
- `LocaleStore` (`lib/i18n/LocaleStore.ts`) keeps the chosen language in the browser (`localStorage`) and notifies its subscribers. Only the language is kept, never the adventure.
- `I18nProvider` (`components/i18n/I18nContext.tsx`) reads the store with `useSyncExternalStore`: the server and the first render use French, then the stored language. It updates `<html lang>` and the page title. `useI18n()` gives a component the messages and the language.
- `LanguageSelect`: a `<select>` (Français / English) next to the panel toggle button; hidden when the panel is folded. To fit both in the narrowest panel (320 px), the toggle shows a short word (Masquer / Afficher); its full name stays for screen readers (`aria-label`).
- Translated: every text of the interface, the labels of the React Flow controls (`ariaLabelConfig`), numbers (`1 000` / `1,000`). Not translated: the texts generated or typed by the author, and the technical messages of Ink.

#### 15.12.2 Icons

- [Lucide](https://lucide.dev) (`lucide-react`): one line style, ISC licence (some icons MIT, from Feather), credited in `docs/CREDITS.md`.
- Every button shows an icon before its text; icons are hidden from screen readers (`aria-hidden`).

| Element | Icon |
|---|---|
| Generate / Refine / New adventure | `Sparkles` / `WandSparkles` / `FilePlus` |
| Hide / Show panel | `PanelLeftClose` / `PanelLeftOpen` |
| Rule details / Hide details | `ChevronDown` / `ChevronUp` |
| Play / Export / Download / Cancel | `Play` / `FileDown` / `Download` / `X` |
| Previous / Restart / Quit | `ArrowLeft` / `RotateCcw` / `LogOut` |
| Language | `Languages` |
| Start / Ending banners | `Play` / `Flag` |
| Rule passed / failed / allowed / not checked | `Check` / `X` / `Info` / `CircleDashed` |
| Problem of a scene | `TriangleExclamationPoint` |

#### 15.12.3 Rules shown without their number

- The banner, its details, the scene cards and the export errors show the description of a rule only. Rule identifiers stay in the code and the specifications.

#### 15.12.4 Text limits (R14)

| Field | Characters | Lines |
|---|---|---|
| Adventure title | 50 | 1 |
| Scene title | 28 | 1 (the field shows 1 line) |
| Scene text | 160 | 5 |
| Choice text | 45 | 1 (shown on 2 lines in its label) |

- Values calibrated on the width of the fields (Arial, 280 px cards, 180 px labels). Scene cards are 216 px high (instead of 200) so that 5 lines of text fit. `TEXT_LIMITS` (`lib/adventure/text/textLimits.ts`) holds them.
- `TextLengthRule` (text rule): `tooLong` (characters) or `tooManyLines` (line breaks). Checked after the empty and Ink rules; the message is shown under the field.
- `TextLengthsRule` (R14, adventure rule) blocks Play and Export like R11 and R12. `InkSafeTextsRule` and `TextLengthsRule` share `FieldTextsRule`, which applies a text rule to every field.
- Generation: the prompt gives the limits with a margin; the generation validator checks R14, so a generated adventure with a too long text is refused (`INVALID_ADVENTURE`).
- Fields: `maxLength` stops typing at the limit; Enter does nothing in a one-line field.

#### 15.12.5 Tests

| File | Main cases |
|---|---|
| `textRules.test.ts` | Limit reached is accepted, one character more is `tooLong`; line breaks in a title or a choice, a sixth line in a scene text |
| `rules.test.ts` | R14 located on the scene or choice |
| `adventurePrompt.test.ts` | The prompt states every limit |
| `translations.test.ts` | Every text of both languages is filled, the same texts exist in both, every text is translated, numbers are formatted per language |
| `LocaleStore.test.ts` | French by default and on the server, stored choice read back, unknown value ignored, subscribers notified, choice kept when the storage is refused |
