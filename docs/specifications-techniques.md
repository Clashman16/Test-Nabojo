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
  graph/AdventureGraph.tsx, SceneNode.tsx, ChoiceEdge.tsx
  validation/ValidationBanner.tsx
  player/StoryPlayer.tsx
  export/ExportDialog.tsx
  *.module.css               Styles par composant (CSS Modules)
hooks/
  useAdventureEditor.ts      État de l'aventure en cours d'édition
  useStoryPlayer.ts          État de la lecture
  useLeaveGuard.ts           Avertissement avant de quitter
lib/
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
| **Non-régression** | Toute la suite, à chaque push et Pull Request | `npm test` dans la CI |

- Environnement d'exécution `node` (valeur par défaut de Vitest) : aucun test ne passe par le navigateur ni par l'interface, conformément à F8.
- **Aucun appel réel à OpenAI** : les tests utilisent `FakeAdventureGenerator`. Le client OpenAI lui-même est remplacé par un double de test pour vérifier la traduction des erreurs.
- Fichier `vitest.config.mts` avec le plugin `vite-tsconfig-paths` pour que l'alias `@/` fonctionne dans les tests.
- Structure d'un test : **Arrange / Act / Assert**, un comportement par test, nom en anglais qui décrit le comportement : `it('rejects a choice text containing brackets')`.
- `--passWithNoTests` est retiré du script `test` dès le premier test (déjà prévu dans la documentation de la CI).

---

## 11. Dépendances

**Déjà installées** : `next`, `react`, `typescript`, `@xyflow/react`, `@dagrejs/dagre`, `zod`, `inkjs`, `openai`, `vitest`, `eslint`.

**À ajouter**

| Paquet | Type | Rôle | Fonctionnalité |
|---|---|---|---|
| `vite-tsconfig-paths` | développement | Alias `@/` dans les tests | Étape 0 |
| `prettier` | développement | Mise en forme du code (D4) | Étape 0 |

Non nécessaires : `jsdom`, `@testing-library/react` et `@vitejs/plugin-react` ne servent qu'aux tests d'interface, écartés par F8. `server-only` est fourni par Next.js sans installation.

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
5. **Vérification locale** : `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
6. **Ta revue du code et ton test fonctionnel** dans le navigateur (`npm run dev`, critères d'acceptation de la fonctionnalité). **Rien n'est poussé avant ton accord.**
7. **Push**, puis **Pull Request** en anglais, label `Feature`, avec `Closes #<issue>`.
8. **CI verte**, puis merge par toi.

---

## 13. Ordre de développement

Ordre proposé selon les dépendances entre fonctionnalités :

| Étape | Fonctionnalité | Ce qu'elle apporte aux suivantes |
|---|---|---|
| 0 | **Mise en place des conventions** (tâche technique, label `Chore`) | Prettier (D4), modèles d'issue et de PR (D6), configuration Vitest, page d'accueil du modèle Next.js vidée |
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
| D4 | Mise en forme du code | **Prettier**, avec un script `npm run format` et une vérification `format:check` dans la CI | Formatage identique partout, revues de code centrées sur le fond |
| D5 | Styles | **CSS Modules** (`<Composant>.module.css`), pas de Tailwind | CSS classique, un fichier par composant, déjà utilisé par le modèle Next.js |
| D6 | Modèles d'issue et de Pull Request | Fichiers dans `.github/ISSUE_TEMPLATE/` et `.github/pull_request_template.md` | Même structure pour chaque issue et Pull Request : description, critères d'acceptation, `Closes #` |
