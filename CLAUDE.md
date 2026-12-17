# CLAUDE.md - Project Rules and Architecture

## 1. Project Description
Isomorphic multi-user web app: **License Manager**. Each user (an IT admin) manages the software licenses of their organization: product, vendor, license key, number of seats, purchase and expiry date, cost, and which people (assignees) are using each seat. The dashboard shows licenses about to expire, seats in use vs available and total cost.
The app must be isomorphic: the same TypeScript code runs on the server (SSR with React Server Components) and on the client (hydration + interactivity). Data is ALWAYS loaded on the server for the first render.

## 2. Mandatory Tech Stack
- **Framework:** Next.js (App Router, latest stable version).
- **Language:** TypeScript in strict mode (`"strict": true`). `any` is forbidden.
- **Styles:** Tailwind CSS.
- **Database:** MongoDB Atlas with the official `mongodb` driver (no Mongoose).
- **Authentication:** Auth.js (`next-auth` v5) with the GitHub provider.
- **Validation:** Zod for every form input and Server Action.
- **Tests:** Vitest for unit tests of the service layer.
- **Deployment:** Vercel, connected to the GitHub repository.

## 3. Architecture and Design Patterns
- `src/app/`: routes (App Router). Pages are **Server Components** by default and fetch data on the server.
  - `/` landing + login
  - `/dashboard` summary: expiring soon (next 30 days), expired, seats used/total, total yearly cost (SSR)
  - `/licenses` license list with client-side search and status filter (SSR data + client filters)
  - `/licenses/new` form to create a license
  - `/licenses/[id]` license detail (SSR, dynamic route): edit, delete, assign/unassign seats to people by name + email
- `src/lib/db.ts`: singleton MongoDB client (reused between hot reloads and serverless invocations).
- `src/lib/auth.ts`: Auth.js configuration.
- `src/services/`: data access layer (Repository Pattern). ALL MongoDB calls live here. Components never import from `mongodb`.
- `src/lib/license-status.ts`: pure functions (status `active` | `expiring` | `expired`, free seats). Used on server AND client (isomorphic logic), fully unit tested.
- `src/actions/`: Server Actions (`'use server'`) for create/update/delete/assign. Validate with Zod and check the session.
- `src/types/`: TypeScript interfaces (`License`, `LicenseInput`, `Assignee`, `DashboardStats`).
- `src/components/`: reusable UI components without business logic.
- **Server vs Client:** add `'use client'` ONLY to components that need hooks, events or browser APIs (filters, forms, show/hide license key). Keep client components small and pass data to them as props from server components.

## 4. Security and Data
- **Environment variables:** `MONGODB_URI`, `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` in `.env.local`. Never hardcode secrets. Never expose them with `NEXT_PUBLIC_`.
- Provide an `.env.example` with the variable names and empty values.
- **Data model:** collection `licenses`. Every document MUST include `ownerId` (from the Auth.js session). Assignees are an embedded array. Every query in `src/services/` filters by `ownerId`.
- Assigning a seat must fail if there are no free seats (validated on the server).
- License keys are masked in the UI by default.
- Every Server Action and protected page checks the session on the server; unauthenticated users are redirected to `/`.

## 5. Git and GitHub
- **Atomic commits:** commit each time a feature, component or verified fix is done.
- **Conventional Commits:** `feat:`, `fix:`, `chore:`, `docs:`, `test:`.
- `.env.local` and `.env*.local` must always be in `.gitignore`.
- Work on `main` for stable milestones or `feat/<name>` branches for complex features. **Never `git push` without explicit user confirmation.**

## 6. Verification before every commit
1. `npm run lint`
2. `npx tsc --noEmit`
3. `npm test` (Vitest)
4. `npm run build` if there were structural changes.

## 7. Communication
- Code, identifiers and commits in English. Explanations to the user in Catalan.
