# Development process

How every change is made, checked and merged. What is built is described in the [functional specifications](functional-specifications.md) and the [technical specifications](technical-specifications.md).

## Contents

1. [Workflow of a change](#1-workflow-of-a-change)
2. [Issues and labels](#2-issues-and-labels)
3. [Branches and commits](#3-branches-and-commits)
4. [Local checks](#4-local-checks)
5. [Pull requests](#5-pull-requests)
6. [Continuous integration](#6-continuous-integration)
7. [Protecting main](#7-protecting-main)
8. [Secrets](#8-secrets)

---

## 1. Workflow of a change

1. **Issue** describing the change, with a label.
2. **Branch** created from the issue.
3. **Technical design** reviewed before coding.
4. **Short commits**, one per aspect.
5. **Local checks**: `npm run verify`, plus a manual test in the browser (`npm run dev`) against the acceptance criteria.
6. **Review** of the code and of the behaviour; nothing is pushed before it.
7. **Push** and **pull request** closing the issue.
8. **Continuous integration** green: the pull request is merged automatically (rebase), the branch is deleted.

`main` only changes through pull requests.

---

## 2. Issues and labels

Issues are written in English from the templates in `.github/ISSUE_TEMPLATE/`.

| Label | Template | Use |
|---|---|---|
| `Feature` | `feature.md` | A feature of the functional specifications (F1 to F9): description, scope, acceptance criteria, error cases |
| `Bug P0`, `Bug P1`, `Bug P2` | `bug.md` | Behaviour that differs from the specifications. P0 blocks the main journey, P1 breaks an important feature, P2 is minor |
| `Chore` | `chore.md` | Technical task without user-facing change: configuration, documentation, tooling |

---

## 3. Branches and commits

- The branch is created from the issue (GitHub *Development* section), so that it is linked to it. Names: `feature/f1-idea-input`, `fix/<short-description>`, `chore/<short-description>`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org): `<type>(<scope>): <summary>`, in English, short and precise, one aspect per commit.
  - Types: `feat`, `fix`, `test`, `refactor`, `docs`, `chore`, `style`.
  - Examples: `feat(idea): add IdeaValidator`, `test(idea): cover idea length limits`, `docs: rewrite the README`.

---

## 4. Local checks

Every check that can run on the developer machine runs there, before every push:

```bash
npm ci
npm run verify
```

`npm run verify` runs, in order, and stops at the first failure:

| Step | Command | Checks |
|---|---|---|
| Format | `npm run format:check` | Prettier formatting (fix with `npm run format`) |
| Lint | `npm run lint` | ESLint |
| Types | `npm run typecheck` | `next typegen` then `tsc --noEmit`, tests included |
| Tests | `npm test` | The whole Vitest suite |
| Build | `npm run build` | Next.js production build |

`npm run test:watch` reruns the tests on every change while developing. Vitest picks up every `*.test.ts(x)` file: a new test runs locally and in the continuous integration without any configuration.

---

## 5. Pull requests

- Written in English from `.github/pull_request_template.md`: summary, changes, verification checklist, `Closes #<issue>`.
- Same label as the issue.
- Auto-merge with the **rebase** method: the commits of the branch are replayed on `main`, keeping a linear history.
- After the merge, the local `main` is updated and the branch is deleted.

---

## 6. Continuous integration

Defined in [`.github/workflows/ci.yml`](../.github/workflows/ci.yml), run by GitHub Actions. It only checks what proves that the whole program still works once merged; formatting, lint and types are checked locally.

### When it runs

| Event | Purpose |
|---|---|
| Pull request to `main` | Checks the result of merging the pull request into `main` (on open, on each push, on reopen) |
| Manual (`workflow_dispatch`) | **Run workflow** button in the Actions tab |

Pushes to a branch without a pull request, and pushes to `main`, do not run it. A new push to a pull request cancels the outdated run.

### What it runs

One job, `verify`, on `ubuntu-latest` with Node.js 24, 10-minute timeout, on the merge commit of the pull request:

| Step | Command | Purpose |
|---|---|---|
| Install | `npm ci` | Exact versions of `package-lock.json`; fails if the lock file is out of date |
| Tests | `npm test` | Non-regression: the whole suite |
| Build | `npm run build` | Production build of the whole application, with type checking |

The job stops at the first failure; logs are in the Actions tab (**Re-run failed jobs** to retry). The npm download cache is keyed on `package-lock.json`; `node_modules` is never cached. There is no deployment.

---

## 7. Protecting main

To block the merge of a pull request whose checks fail, a branch ruleset targets `main` (**Settings > Rules > Rulesets**):

- **Require a pull request before merging** (0 approvals for a single maintainer);
- **Require status checks to pass**, with the `verify` check (listed once it has run at least once);
- **Block force pushes** and **Restrict deletions**.

Auto-merge is allowed in **Settings > General > Pull Requests > Allow auto-merge**, then enabled on each pull request.

> Rulesets are enforced on public repositories with GitHub Free; private repositories need a paid plan.

---

## 8. Secrets

- The OpenAI key lives only in `.env.local`, ignored by Git (template: `.env.example`). It is never committed, never prefixed with `NEXT_PUBLIC_`, and every diff is checked before a commit.
- The continuous integration uses no secret and no API key; its `GITHUB_TOKEN` is read-only (`permissions: contents: read`).
- Tests never call the real OpenAI API: they use a fake generator, so they cost no credit and need no network. The build does not need the key, which is read only when a request is handled.
