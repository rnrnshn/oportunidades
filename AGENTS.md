# AGENTS.md - Project Context & Best Practices

This document provides context, standards, and best practices for AI agents and developers working on the `oportunidades` project.

## 1. Technology Stack

*   **Core**: React 19, TypeScript
*   **Build Tool**: Vite 7
*   **Routing**: TanStack Router (File-based routing in `src/routes`)
*   **Data Fetching**: TanStack Query
*   **Server/SSR**: TanStack Start / Nitro
*   **Styling**: TailwindCSS v4
*   **Validation**: Zod
*   **Forms**: React Hook Form

## 2. Component Architecture

*   **File Structure**:
    *   Place reusable UI components in `src/components/ui`.
    *   Feature-specific components should live near their routes if possible, or in `src/components` if shared.
*   **Size Limit**: Aim for components under **250 lines**. If a file grows larger, break it down into smaller sub-components.
*   **Exports**: Use **Named Exports** (e.g., `export function MyComponent`) instead of default exports to ensure consistent naming.
*   **Pattern**: Follow patterns similar to **shadcn/ui**.
    *   Use composition over configuration.
    *   Keep components accessible and flexible.
*   **Props**: Define prop types explicitly using interfaces or types.

## 3. Coding Standards

*   **TypeScript**: Strict mode is enabled. No `any`. Use strict typing for all props and state.
*   **Imports**: Use absolute imports with the `@/` alias for `src` (e.g., `importButton from "@/components/ui/button"`).
*   **Validation**: Use **Zod** for schema validation, especially for API responses and form inputs.
*   **Control Flow**: Prefer **Early Returns** to avoid deep nesting.
*   **Naming**:
    *   Components: PascalCase (e.g., `UserProfile.tsx`)
    *   Functions/Variables: camelCase
    *   Constants: UPPER_SNAKE_CASE

## 4. Performance

*   **Code Splitting**: TanStack Router handles route-based code splitting automatically. Use `React.lazy` for heavy components below the fold if necessary.
*   **Images**:
    *   Always specify `width` and `height` attributes to prevent layout shifts (CLS).
    *   Use modern formats (WebP/AVIF) where possible.
    *   Lazy load images that are not in the viewport.
*   **Data Fetching**:
    *   Leverage **TanStack Query** for caching and background updates.
    *   Avoid waterfall requests; prefetch data where appropriate (e.g., in route loaders).

## 5. SEO & Accessibility

*   **Semantic HTML**: Use correct tags (`<header>`, `<main>`, `<footer>`, `<article>`, `<section>`, `<nav>`) to provide structure.
*   **Meta Tags**: Ensure every route has appropriate title and description metatags.
*   **Accessibility (a11y)**:
    *   Ensure all interactive elements are keyboard accessible.
    *   Use proper `aria-*` attributes when semantic HTML is insufficient.
    *   Ensure sufficissent color contrast.
    *   All `img` tags must have a meaningful `alt` attribute.

## 6. Project Structure

*   `src/routes`: File-based routing definitions. `__root.tsx` is the root layout.
*   `src/components`: Shared components.
*   `src/utils`: Helper functions and utilities.
*   `src/lib`: Configuration and third-party library setups.

## 7. Environment & Configuration

*   **Node Version**: Specify exact version (e.g., Node 20.x LTS).
*   **Package Manager**: pnpm / npm / yarn (pick one).
*   **Environment Variables**:
    *   Use `.env` and `.env.local`.
    *   Never commit secrets.
*   **Runtime Targets**:
    *   Client
    *   Server (Nitro)
*   **Feature Flags** (if any): Describe how they are toggled.

## 8. Data Layer Conventions

*   **API Location**: All API calls live in `src/lib/api`.
*   **Query Keys**:
    *   Must be defined as constants.
    *   Use hierarchical keys: ['opportunities', 'list']
*   **Error Handling**:
    *   Normalize API errors.
    *   UI components must not handle raw API responses.
*   **Mutation Rules**:
    *   Always invalidate related queries.

## 9. State Management Guidelines

*   **Server State** → TanStack Query
*   **URL State** → Router search params
*   **Form State** → React Hook Form
*   **UI State** (modals, toggles) → Local component state
*   Avoid global client state unless strictly necessary.

## 10. Routing Guidelines

*   Use file-based routes exclusively.
*   Prefer route loaders for data fetching.
*   Avoid fetching data inside deeply nested components.
*   Redirect logic must live in route files, not components.

## 11. UI States

Every data-driven view must handle:
*   Loading state
*   Error state
*   Empty state

Use shared components from `src/components/ui` where possible.

## 12. Styling Guidelines

*   Use Tailwind utility classes only (no inline styles).
*   Use design tokens (spacing, colors, font sizes) consistently.
*   Avoid arbitrary values unless necessary.
*   Dark mode support: clarify if required.

### 12.1 Design Direction

Use `linear.design.md` supplied by the product owner as the design-discipline reference, adapted to the Oportunidades brand and audience:

*   Preserve the existing light canvas and Oportunidades blue; do not copy Linear's dark palette or lavender brand colour literally.
*   Use a 4px-based spacing scale: 4, 8, 12, 16, 24, 32, 48 and 96px.
*   Prefer compact typography, restrained weights and slightly tighter display tracking.
*   Use one primary chromatic accent. Reserve semantic colours for status and feedback.
*   Create hierarchy with background surfaces and spacing before adding borders or shadows.
*   Default card radius is 12px; use 8px for fields and controls and 16px only for prominent feature surfaces.
*   Avoid decorative gradients, excessive shadows, unnecessary borders and pill-shaped containers.
*   Keep operational screens dense enough for scanning while preserving 44px interactive targets.
*   Accessibility, clarity for users with low digital literacy and established Oportunidades patterns override the reference when they conflict.

### 12.2 Typography

The type scale lives in `src/styles.css` (`@theme`) and is shared with `oportunidades-dashboard`. It is in `rem`, so text follows the browser's text size.

*   Scale: `2xs` 12 · `xs` 13 · `sm` 14 · `md` 15 · `base` 16 · `lg` 18 · `xl` 20 · `2xl` 22 · `3xl` 24 · `4xl` 28 · `5xl` 32 · `6xl` 36 · `7xl` 48 (px at 100%).
*   Do not use text below `text-xs` (13px). Do not use `text-[Npx]`; pick a step from the scale.
*   Heading ladder:
    *   Page `h1`: `text-2xl md:text-4xl`.
    *   Display `h1` (home hero, article): `text-4xl md:text-6xl`.
    *   Section `h2`: `text-2xl`.
    *   Card or sub-section `h3`: `text-lg` (or `text-xl` for large cards).
    *   Footer group titles: `text-sm`.
*   Only the decorative, `aria-hidden` step numbers use sizes outside the scale (`text-[7rem]`, `text-[9rem]`).
*   Fields follow the dashboard's search field (Utilizadores): white, `#e5e5e5` border, focus changes only the border to site blue. Use `Input`, `Textarea`, `CustomSelect` or `fieldClass` (`src/components/ui/input.tsx`) and `Field`/`Label` (`src/components/ui/field.tsx`). Tokens are `--field-*` in `src/styles.css`. Do not override field size, colour or radius per page. Only exception: 44px height (site buttons). Use `--field-line` for menus and grouped controls.
*   Do not add explanatory lines under titles, inputs or buttons, and do not use "Ex.:" placeholders. Keep functional text: errors, limits, consent, privacy and safety notices, statuses and empty states.

### 12.3 Motion

Spec and per-component table: `docs/plans/motion.md`. Subtle: nothing moves unless the user acts.

*   Feedback (hover, press, colour) 150ms; entrances (menus, dialogs) 200ms; exits 150ms. Never longer.
*   Move with `transform`/`opacity` only; colour transitions only on small controls. Tailwind easings only (`ease-out` in, `ease-in` out).
*   Cards: use `interactiveCardClass` and, for cover photos, `cardImageZoomClass` (`src/components/ui/card.tsx`).
*   Any element with a `hover:` colour change needs `transition-colors duration-150 ease-out`.
*   `prefers-reduced-motion` is handled globally in `src/styles.css`; do not add looping animations (except loading skeletons).



*   Unit tests for utilities.
*   Component tests for complex UI.
*   Prefer testing behavior over implementation.
*   Avoid snapshot-only tests.

## 14. Git Conventions

*   Use conventional commits:
    *   feat:
    *   fix:
    *   refactor:
    *   chore:
*   One feature per commit.
*   No unrelated changes in the same commit.

## 15. AI Agent Rules

*   Do not introduce new libraries without approval.
*   Do not refactor unrelated code.
*   Preserve existing behavior unless explicitly instructed.
*   Prefer small, incremental chsanges.
*   Ask before making architectural changes.
*   No AI authorship attribution: do not add "Generated with Claude Code", `Co-Authored-By: Claude`, or similar lines to commits, pull requests, issues, or code comments.

## 16. Feature-Based Separation (UI vs Hooks vs API)

* Feature code lives in `src/features/<featureName>/...`.

* **Presentational components** → `src/features/<feature>/components`
  * Props in → UI out.
  * No TanStack Query usage here.
  * No API calls here.

* **Hooks (feature logic)** → `src/features/<feature>/hooks`
  * Owns TanStack Query calls, derived state, handlers, side effects.
  * Returns a “view-model” object for UI components.
  * Avoid returning raw API responses if transformation is needed.

* **API clients / server calls** → `src/features/<feature>/api`
  * Fetchers only (no React).
  * Keep request/response typing strict.
  * Validate responses with Zod schemas from `schemas/`.

* **Route files** (`src/routes/**`)
  * Keep thin: assemble feature pieces.
  * Call feature hooks and render feature components.


## 17. Account Settings Live in the Dashboard; the Job Search Lives Here

* Account settings live in the dashboard (`DASHBOARD_URL`) for every role: name and photo, password, sessions, deactivation, and Guardadas. This site only links there (`DASHBOARD_ACCOUNT_URL`, `DASHBOARD_SAVED_URL` in `src/lib/site.ts`); `/account`, `/account/*` and `/guardados` redirect there.
* The student profile, consent and job matches live on this site, in one guided flow at `/vagas-para-ti` (`src/features/job-search`). `/perfil` redirects to it. Do not rebuild them in the dashboard.
* Login and sign-up keep the visitor on the page they were on.
* Matching copy describes fit, never outcomes: "vagas que combinam com o teu perfil", never promises of being hired.
* History: account pages moved to the dashboard on 2026-11-16 (`b7f37eb`), were undone by a merge, restored on 2026-12-05; the job search moved back here on 2026-12-06 (docs/plans/cv-job-search.md).
* The `/recomendacoes` quiz is hidden (redirects home) since 2026-12-06.
