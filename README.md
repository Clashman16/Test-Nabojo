This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Continuous Integration

The CI pipeline is defined in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) and runs on GitHub Actions.

### Split between local checks and CI

- **Locally, before every push**: every check that can run on the developer machine, with a single command, `npm run verify` (format, lint, types, tests, build). Nothing is pushed if it fails.
- **On GitHub**: only what proves the whole program still works once the pull request is merged into `main`: the full test suite and the production build, run on the merge result.

### When it runs

| Event | Purpose |
|---|---|
| Pull request targeting `main` | Verifies the result of merging the pull request into `main` (on open, on each new push, on reopen) |
| Manual (`workflow_dispatch`) | "Run workflow" button in the Actions tab |

Pushes to a branch without a pull request, and pushes to `main`, do not trigger the pipeline: `main` only changes through pull requests that were already verified. When a new commit is pushed to a pull request, the outdated run is cancelled.

### What it checks

A single job, `verify`, runs on `ubuntu-latest` with Node.js 24 (matching `engines` in `package.json`), with a 10-minute timeout, on the merge commit GitHub builds for the pull request:

| Step | Command | Purpose |
|---|---|---|
| Install | `npm ci` | Clean install of the exact versions locked in `package-lock.json`; fails if the lock file is out of sync |
| Tests | `npm test` | Non-regression: the whole Vitest suite |
| Build | `npm run build` | Next.js production build of the whole application, including type checking of the application code |

Steps run in this order and the job stops at the first failure: the check turns red and the logs are available in the Actions tab ("Re-run failed jobs" to retry).

The npm download cache is restored by `actions/setup-node` and keyed on the hash of `package-lock.json`. `node_modules` is never cached.

### Local checks

```bash
npm ci
npm run verify
```

`npm run verify` runs, in order and stopping at the first failure: `format:check` (Prettier, fix with `npm run format`), `lint` (ESLint), `typecheck` (`next typegen` then `tsc --noEmit`, tests included), `test` and `build`.

### Adding tests

Vitest automatically picks up `*.test.ts(x)` and `*.spec.ts(x)` files: new tests run locally and in CI without changing the workflow.

### Secrets and LLM calls

- The pipeline uses no secrets and no API key. The `GITHUB_TOKEN` is read-only (`permissions: contents: read`).
- Tests must never call the real OpenAI API: they use a fake LLM, so CI consumes no API credits.
- `OPENAI_API_KEY` is not defined in CI, so the build must not require it at module load time (read it only when handling a request).
- Locally, the key lives in `.env.local`, which is ignored by Git (see `.env.example`). Never prefix it with `NEXT_PUBLIC_`.
- There is no deployment step.

### Protecting `main`

To block merging a pull request whose checks fail, create a branch ruleset in **Settings > Rules > Rulesets** targeting `main`:

- **Require a pull request before merging** (0 required approvals for a single maintainer)
- **Require status checks to pass**, with the `verify` check (it is listed once it has run at least once)
- **Block force pushes** and **Restrict deletions**

Auto-merge can then be enabled in **Settings > General > Pull Requests > Allow auto-merge**, and turned on per pull request with **Enable auto-merge**.

> Rulesets and protected branches are enforced on public repositories with GitHub Free; private repositories require a paid plan (e.g. GitHub Pro).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
