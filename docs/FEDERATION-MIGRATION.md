# Federation migration — the 1-day playbook

The Bridgelyn frontend was structured to be migrated from "single Vite app
with module folders" to "pnpm monorepo with Vite Module Federation" in
roughly **one day**, without touching any application source code.

This document is the runbook. Run it when you actually need federation
(real-world signal: 3+ teams, 5+ deployable apps, or bundle > 2 MB). Until
then, keep the current single-app layout — it ships every feature with no
federation overhead.

## Why we can do this in a day

The current codebase already satisfies the federation contract:

1. **One folder per future package** (`src/modules/<name>/`)
2. **Public API barrel per module** (`index.ts`)
3. **Imports always go through `@bridgelyn/*` aliases** for cross-module use
4. **ESLint enforces dependency direction** — no cycles, no peer-to-peer
   between persona apps
5. **Vitest smoke tests verify every public API** — they survive the move

The migration is therefore a config + package.json shuffle, not a refactor.

## Pre-flight check

Before starting:

```bash
cd frontend
npm run lint     # 0 boundary errors
npm test         # all green
npm run build    # clean build
```

If anything is red, fix it first. Do not start the migration on a yellow tree.

## Target layout

```
bridgelyn/
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.base.json
├── apps/
│   ├── shell/              # was frontend/src/app
│   ├── marketing/          # was frontend/src/modules/marketing
│   ├── student/
│   ├── mentor/
│   ├── recruiter/
│   └── admin/
└── packages/
    ├── shared-types/       # was frontend/src/shared/types
    ├── maya-kit/
    ├── auth/
    ├── jo-ai/
    └── ats/
```

## Step-by-step

### Phase 1 — Monorepo scaffold (1 hour)

```bash
# at repo root
pnpm dlx create-turbo@latest --skip-install --no-update
# or wire turborepo manually
```

Add `pnpm-workspace.yaml`:

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

Create `tsconfig.base.json` mirroring the current `frontend/tsconfig.app.json`
compiler options.

### Phase 2 — Lift each module into its own package (3 hours)

For each module under `frontend/src/modules/<name>/`:

1. **Create the package directory**

   ```bash
   mkdir -p packages/<name>
   git mv frontend/src/modules/<name>/* packages/<name>/src/
   ```

2. **Add `package.json`**

   ```json
   {
     "name": "@bridgelyn/<name>",
     "version": "0.0.0",
     "private": true,
     "type": "module",
     "main": "src/index.ts",
     "types": "src/index.ts",
     "exports": {
       ".": "./src/index.ts"
     },
     "dependencies": {
       "react": "^18.3.0"
     }
   }
   ```

3. **Add `vite.config.ts`** (remote only — host is special):

   ```ts
   import { defineConfig } from "vite";
   import react from "@vitejs/plugin-react";
   import federation from "@originjs/vite-plugin-federation";

   export default defineConfig({
     plugins: [
       react(),
       federation({
         name: "<name>",
         filename: "remoteEntry.js",
         exposes: { ".": "./src/index.ts" },
         shared: {
           react: { singleton: true, requiredVersion: "^18.3.0" },
           "react-dom": { singleton: true, requiredVersion: "^18.3.0" },
           "react-router-dom": { singleton: true },
           "@reduxjs/toolkit": { singleton: true },
           "framer-motion": { singleton: true },
         },
       }),
     ],
     server: { port: PORT_FOR_THIS_REMOTE },
   });
   ```

4. **Add `tsconfig.json`** extending the base.

The persona apps (marketing, student, mentor, recruiter, admin) become
**`apps/<name>/`** instead of `packages/`. Same config shape; just a
different folder.

### Phase 3 — Wire the host (1 hour)

Move `frontend/src/app/` → `apps/shell/src/`. Add federation host config:

```ts
federation({
  name: "shell",
  remotes: {
    marketing: "http://localhost:5174/assets/remoteEntry.js",
    student:   "http://localhost:5175/assets/remoteEntry.js",
    mentor:    "http://localhost:5176/assets/remoteEntry.js",
    recruiter: "http://localhost:5177/assets/remoteEntry.js",
    admin:     "http://localhost:5178/assets/remoteEntry.js",
    "@bridgelyn/maya-kit": "http://localhost:5179/assets/remoteEntry.js",
    "@bridgelyn/auth":          "http://localhost:5180/assets/remoteEntry.js",
    "@bridgelyn/jo-ai":         "http://localhost:5181/assets/remoteEntry.js",
    "@bridgelyn/ats":           "http://localhost:5182/assets/remoteEntry.js",
  },
  shared: { /* same singleton list as remotes */ },
});
```

Replace the static persona imports in `App.tsx` with `lazy()`:

```ts
const StudentApp = lazy(() => import("student"));
// etc.
```

### Phase 4 — Turborepo orchestration (30 min)

`turbo.json`:

```json
{
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "test":  { "outputs": [] },
    "lint":  { "outputs": [] },
    "dev":   { "cache": false, "persistent": true }
  }
}
```

Root `package.json` scripts:

```json
{
  "scripts": {
    "dev": "turbo run dev --parallel",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint"
  }
}
```

### Phase 5 — Verify (1.5 hours)

For each package:

```bash
pnpm --filter @bridgelyn/<name> run test     # smoke tests pass
pnpm --filter @bridgelyn/<name> run build    # remoteEntry.js present
```

Then the integration test:

```bash
pnpm dev                                     # all remotes + shell up
open http://localhost:5173                   # full app loads via federation
```

### Phase 6 — CI (30 min)

GitHub Actions matrix:

```yaml
jobs:
  per-package:
    strategy:
      matrix:
        package: [shared-types, maya-kit, auth, jo-ai, ats,
                  marketing, student, mentor, recruiter, admin, shell]
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - run: pnpm install
      - run: pnpm --filter ${{ matrix.package }} run lint
      - run: pnpm --filter ${{ matrix.package }} run test
      - run: pnpm --filter ${{ matrix.package }} run build
```

Turbo's remote cache will skip unchanged packages.

## Total time budget

| Phase | Time |
|---|---|
| 1. Monorepo scaffold | 1h |
| 2. Lift modules to packages | 3h |
| 3. Wire host federation | 1h |
| 4. Turborepo | 30m |
| 5. Verify everything works | 1.5h |
| 6. CI | 30m |
| **Total** | **7.5h** |

Plus ~1h of buffer for the singleton-version-mismatch debugging session
that always happens the first time.

## Things that will probably go wrong

1. **`react` loaded twice** — visible as "Invalid hook call" at runtime.
   Fix: confirm every remote and host declares the same `requiredVersion`
   in `shared`, set `singleton: true`. Run `pnpm why react` to see who's
   pulling a different version.

2. **Type sharing across federation** — TypeScript can't see another
   remote's types at compile time. Solution already in place: the
   `@bridgelyn/shared-types` package owns all cross-module types. If a
   remote needs to type-check something from another remote, the type
   goes in `shared-types` first.

3. **Tailwind classes missing in production** — each package's Tailwind
   `content` glob only sees its own files. Use a shared preset
   (`packages/maya-kit/tailwind.preset.cjs`) and have every app's
   `tailwind.config.js` reference it via `presets: [...]` AND list every
   federated remote's `dist/**/*.js` in the host's `content`.

4. **`framer-motion` size doubled** — declare it `singleton + eager` in
   shared. It's load-bearing for the marketing site so eager is fine.

5. **OAuth redirects break** — Google/LinkedIn redirect URIs in the
   provider consoles are tied to the shell's host (`localhost:5173`),
   not the remotes. No change needed but verify.

## Rollback plan

The single-app version of the codebase is preserved on a tag:
`git tag pre-federation` before starting Phase 2.

If anything goes irrecoverably wrong:

```bash
git reset --hard pre-federation
```

You lose the federation work but ship the existing app from `main`.

## Don't pre-migrate

Federation is overhead. Stay on the current single-app layout until at
least one of these is true:

- Three or more independent teams own personas
- Bundle exceeds 2 MB and code-splitting alone won't reduce it
- One persona needs to deploy independently of the rest
- A mobile webview or embeddable widget needs to consume the same
  components

Until then, the boundaries we've built keep the codebase honest. That's
the actual win.
