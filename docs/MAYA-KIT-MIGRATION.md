# Maya-Kit-over-MUI Migration Plan

> Status: **ACCEPTED — in progress. Option B (full MUI, drop Tailwind) locked.**
> Executing all phases autonomously, one commit (checkpoint) per phase.
>
> **Progress (as of this checkpoint):**
> - ✅ Rename design-system → maya-kit (`ef28f91`)
> - ✅ **Phase 0** — MUI foundation + brand theme + ThemeProvider/toggle (`5f4aff7`)
> - ✅ **Phase 1** — kit components over MUI (Button/Field/Spinner + primitives) (`c7a041e`)
> - ✅ **Phase 2** — nav system + AppShell (top + left nav, per-persona registry) (`1f65f4b`)
> - ✅ **Phase 4–5 (demo path)** — Student/Mentor dashboards + both mentorship pages
>   migrated to full MUI (`e100d35`)
> - ✅ **Phase 3 — auth pages** — `AuthShell` + `Brand` rebuilt on MUI (theme-aware);
>   `OAuthDivider`, Google/LinkedIn buttons, Login, Verify email, LinkedIn callback,
>   Student register, Recruiter register, Mentor apply all migrated to MUI. Forms
>   keep RHF + Zod (`Field`/`TextField` route the ref to `inputRef`). No Tailwind
>   classes remain in the auth-flow surface; all now theme to dark mode.
> - ✅ **Phase 4 (rest) — Jo + ATS** — `JoPage` (roadmap + skill-gap, RHF multiline
>   via `TextField`) and `ATSPage` (file upload via MUI `TextField type=file`,
>   palette-coloured score tiles) migrated to full MUI. Theme-aware; no Tailwind left.
> - ✅ **Phase 6 — recruiter + admin** — no migration needed: `RecruiterDashboard`,
>   `AdminDashboard`, and `MentorPendingPage` are stubs built only on
>   `DashboardShell` (already MUI). The admin verification-queue DataGrid is a
>   **future Phase 5 feature**, not a current page.
> - ✅ **Phase 7 (partial — what isn't blocked)** — `ProtectedRoute` loading state
>   → MUI `Spinner`; **route-based code splitting** (each persona/marketing barrel
>   is its own lazy chunk) + **vendor chunk splitting** (cacheable `vendor-react` /
>   `vendor-mui`); fixed the **500 KB chunk warning**. Also fixed a real dark-mode
>   bug found by browser testing: a Tailwind `body { @apply bg-slate-50 text-slate-900 }`
>   base rule was overriding MUI `CssBaseline` (because `StyledEngineProvider
>   injectFirst` puts MUI first), so the page body stayed light in dark mode —
>   removed it; body bg/colour are now owned by `CssBaseline`.
> - ⏳ **Remaining (Phase 7 — blocked):** full **Tailwind removal** can't happen
>   while the marketing module still lives in this app — marketing (and the
>   `Marquee`/`Section`/`useMouseGlow` kit pieces) is intentionally still Tailwind +
>   Framer Motion and ships only when marketing moves to SSR (ADR-020 §9). At that
>   point: drop `@tailwind` directives + `tailwind.config` + the marketing-only kit
>   pieces, then a final a11y/visual QA sweep. Until then Tailwind stays installed
>   for marketing only; the **entire authenticated app is now MUI + theme-aware**.
>
> Scope: migrate the **authenticated app**
> (auth + all persona dashboards/pages) to a `@bridgelyn/maya-kit` component
> kit built **on top of MUI Core**. The **marketing site is explicitly out of
> scope** — it stays Tailwind + Framer Motion and will move to SSR separately.

## 1. Goal & principles

- **maya-kit wraps MUI.** App code imports only `@bridgelyn/maya-kit` — never
  `@mui/material` directly. One seam to theme, restyle, constrain, or swap MUI.
- **Brand-first, not "Material-generic."** A custom MUI theme (palette, radii,
  typography, shadows) so it reads as Bridgelyn, not stock Material (honours the
  design-quality rule against template UI).
- **Theming is trivial to change:** light/dark mode + typography theme switch at
  runtime via the MUI theme + a `ThemeProvider` in maya-kit.
- **Federation-ready preserved:** maya-kit stays the leaf module; MUI/Emotion are
  external deps. Boundaries (ESLint) unchanged.
- **MIT/free only:** MUI Core + MUI X Community. No Pro/Premium needed.

## 2. Architecture

```
@bridgelyn/maya-kit  (leaf)
├── theme/         createTheme(light|dark) + typography themes + ThemeProvider + useColorMode
├── components/    Button, TextField(Field), Card, Chip, Avatar, Dialog, Select,
│                  Tabs, Menu, Alert, Spinner, Tooltip, Switch, DataTable, ...
├── nav/           AppShell (AppBar top nav + Drawer left nav) + NavItem + navConfig
└── index.ts       public barrel (the ONLY import surface for the app)

app pages  ──import──▶ @bridgelyn/maya-kit ──wraps──▶ @mui/material + @emotion
```

- maya-kit components keep a **Bridgelyn-flavoured prop API** (e.g. `variant="primary"`,
  `loading`, `error`) and map internally to MUI props, so call-site churn is minimal.
- `DashboardShell` (currently in `auth`, per ADR-011) is rebuilt on maya-kit's
  `AppShell`; it stays in `auth` because it reads user/logout from the store.

## 3. KEY DECISION — layout strategy

The single biggest effort driver. Pick one:

| Option | What | Effort | Trade-off |
|---|---|---|---|
| **A. Coexist** | MUI for components, **keep Tailwind** for page layout/spacing | ~5–7 days | Two styling systems; CSS-order config (`StyledEngineProvider injectFirst`); faster |
| **B. Full MUI** (recommended) | MUI components **and** layout (`Box`/`Stack`/`Grid`/`sx`); **remove Tailwind from the app** | ~8–11 days | One system, cleanest control; bigger page rewrites; Tailwind can later be dropped entirely once marketing→SSR |

**Recommendation: B (Full MUI for the app).** Since marketing (the Tailwind-heavy
part) is leaving for SSR, going full-MUI removes the dual-system friction and
leaves a single, coherent styling model behind one kit. This plan is costed for B;
A is the fallback if we want to ship faster and tolerate coexistence.

## 4. Component inventory (what maya-kit will expose)

Migrated/added, each wrapping MUI:

- **Inputs/forms:** `Button` (MUI Button + loading), `Field`/`TextField`,
  `Select`, `Checkbox`, `Switch`, `RadioGroup`, `DatePicker` (MUI X Community)
- **Surfaces:** `Card`, `Paper`, `Section`, `Divider`
- **Feedback:** `Alert`, `Spinner` (CircularProgress), `Snackbar`/toast, `Skeleton`
- **Data display:** `Chip`/`Badge`, `Avatar`, `Tabs`, `Tooltip`, `List`,
  `DataTable` (MUI DataGrid Community — for admin/recruiter/talent search)
- **Overlays:** `Dialog`/`Modal`, `Menu`, `Drawer`
- **Nav/shell:** `AppShell`, `TopNav` (AppBar), `SideNav` (Drawer + List), `NavItem`
- **Brand/theme:** `Brand`, `ThemeProvider`, `ThemeToggle`, `useColorMode`,
  `useTypography`
- **Keep as-is (custom, not MUI):** `Marquee`, `useMouseGlow`, motion variants
  (marketing-only; can move with the marketing SSR app later)

## 5. Navigation (top + left, fully identified)

`nav/navConfig.ts` — a typed registry enumerating every nav item per persona:

- **Top nav (AppBar):** Brand, page title, theme toggle, notifications (later),
  user menu (profile, settings, sign out).
- **Left nav (Drawer), per persona:**
  - **Student:** Dashboard, Jo (AI), ATS résumé, Find a mentor, My sessions,
    (later: Feed, Showcase, Jobs, Assessments)
  - **Mentor:** Dashboard, My schedule (availability + requests), (later:
    Endorsements, Earnings)
  - **Recruiter:** Dashboard, (later: Post a job, Applicants, Talent search)
  - **Super Admin:** Dashboard, Mentor verification queue, Audit log, (later:
    Users, Reports)

Each `NavItem` = `{ label, path, icon, roles, badge? }`. Active state from the
router. This registry is the single source of truth for both navs.

## 6. Phases

| Phase | Deliverable | Effort (Option B) | Verify |
|---|---|---|---|
| **0 — Foundations** | Add `@mui/material @emotion/react @emotion/styled @mui/x-date-pickers`; brand `createTheme` (light+dark+typography); `ThemeProvider`/`useColorMode`/`ThemeToggle`; wrap app in provider; Emotion cache + CssBaseline | 1–1.5 d | App boots themed; toggle flips dark/light |
| **1 — Kit components** | Wrap the §4 inventory over MUI behind maya-kit barrel, Bridgelyn prop API; per-component smoke tests | 2–3 d | `npm test` green; Storybook-lite catalog page renders all |
| **2 — Nav + shell** | `AppShell` (AppBar + Drawer) + `navConfig`; rebuild `DashboardShell` on it | 1–1.5 d | Both navs render per persona; active states; mobile drawer at 320px |
| **3 — Auth pages** | Login, Register (student/recruiter), Mentor apply, Verify email, LinkedIn callback, Google/LinkedIn buttons | 0.5–1 d | Auth flows work; forms validate |
| **4 — Student pages** | Dashboard, Jo, ATS, Mentorship (booking) | 1–1.5 d | Mentorship demo flow intact |
| **5 — Mentor pages** | Dashboard, Apply, Pending, Sessions (availability + queue) | 1 d | Confirm/complete flow intact |
| **6 — Recruiter + Admin** | Dashboards + register; admin uses DataGrid for queues | 0.5–1 d | Pages render, role-gated |
| **7 — Cleanup** | Remove Tailwind from app (config, `index.css`, classes); code-split MUI; bundle budget; full visual QA dark/light + 320px; a11y pass | 1 d | Build clean; bundle within budget; no Tailwind classes left in app modules |

**Total (Option B): ~8–11 focused days.** Option A (keep Tailwind layout) drops
Phase 7's Tailwind removal and shrinks Phases 3–6 ≈ **5–7 days**.

## 7. Risks & mitigations

- **Bundle size** (MUI + Emotion ≈ +80–100 KB gzip; app already 195 KB gzip,
  flagged). → Code-split per route/persona; tree-shake; lazy-load DataGrid.
- **Tailwind/MUI CSS order during transition** (Option A or mid-migration). →
  `StyledEngineProvider injectFirst`; migrate page-by-page so each page is
  single-system at any commit.
- **Generic Material look.** → Invest in the theme (radii, palette, type,
  elevation) up front in Phase 0; review against design-quality rules.
- **Federation later** — MUI/Emotion must be a shared singleton across remotes;
  Emotion cache shared. → Documented config item for federation day; no impact now.
- **Behaviour regressions** in forms (RHF + Zod + MUI TextField). → maya-kit
  `Field` forwards `ref`/props for RHF `register`; keep current prop contract;
  smoke + a couple of integration tests per form.
- **Scope creep into marketing.** → Hard rule: marketing module untouched.

## 8. Sequencing & safety

- One phase per PR; each ends green (build + boundaries lint + tests).
- Migrate **page-by-page** so `main` is always shippable; a half-migrated app
  runs (themed shell + mix of migrated pages).
- maya-kit boundary stays leaf; add MUI to its allowed externals only.
- Update `CLAUDE.md` (styling = MUI via maya-kit) + add an ADR recording the
  MUI adoption + Option B decision when work starts.

## 9. Out of scope

- **Marketing / homepage** — stays Tailwind + Framer Motion; moving to SSR
  separately. Its custom pieces (`Marquee`, `useMouseGlow`, hero motion) travel
  with it.
- MUI X **Pro/Premium** (paid) — not used.

## 10. Recommended first step

A **1-day proof slice** before committing to the full plan: Phase 0 + wrap
`Button` + `Field` + `ThemeToggle`, migrate the **mentorship booking page**
end-to-end, validate dark/light + typography + RHF forms. De-risks the theme +
forms + (if Option A) coexistence questions before the multi-day push.
