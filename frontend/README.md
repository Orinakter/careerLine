# CareerLine — Job Platform Frontend

A production-style job board and hiring workspace built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **shadcn/ui** primitives. It talks to the local Express + Prisma API at `http://localhost:5000` and uses **only** endpoints that backend actually exposes.

---

## Quick start

The backend must be running first on port 5000.

```bash
# 1. Backend (from the sibling backend/ folder)
npm run dev          # http://localhost:5000

# 2. Frontend (this folder)
npm install
npm run dev          # http://localhost:3000
```

`.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server on port 3000 |
| `npm run build` | Production build (Turbopack) |
| `npm run start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (Next core-web-vitals + React Compiler rules) |

### Demo accounts

All demo users use the password **`Password123!`**.

| Role | Email | Workspace |
| --- | --- | --- |
| Candidate | `alex@example.com` | `/dashboard/candidate` |
| Candidate | `priya@example.com` | `/dashboard/candidate` |
| Recruiter | `lena@northwind.studio` | `/dashboard/recruiter` |
| Recruiter | `marcus@stackforge.io` | `/dashboard/recruiter` |
| Admin | `admin@careerline.dev` | `/dashboard/admin` |

New accounts can only register as `CANDIDATE` or `RECRUITER` — the API has no admin-registration path.

---

## Routes

### Public (server-rendered)

| Route | Description |
| --- | --- |
| `/` | Marketing home: hero, featured jobs, hiring companies, how it works |
| `/jobs` | Job browser with search, employment/workplace filters, sorting |
| `/jobs/[id]` | Job detail with apply dialog (auth-aware) |
| `/companies` | Company directory derived from the published job feed |
| `/companies/[id]` | Company detail with its live roles |
| `/login` | Sign in (+ demo account quick-fill, `?next=` redirect) |
| `/register` | Create a candidate or recruiter account |

### Candidate dashboard

| Route | Description |
| --- | --- |
| `/dashboard/candidate` | Overview: application stats, recent activity, profile strength |
| `/dashboard/candidate/profile` | Edit name, phone, bio, resume URL |
| `/dashboard/candidate/applications` | All applications with status filters and cover-note details |

### Recruiter dashboard

| Route | Description |
| --- | --- |
| `/dashboard/recruiter` | Overview: live roles, applicant pipeline, company card |
| `/dashboard/recruiter/company` | Create or edit the recruiter's company profile |
| `/dashboard/recruiter/jobs` | All posts with search, status filter, publish/close/delete |
| `/dashboard/recruiter/jobs/new` | Create a job (requires a company first) |
| `/dashboard/recruiter/jobs/[id]/edit` | Edit a job, change status, compensation |
| `/dashboard/recruiter/applications` | Pipeline management with status updates and candidate details |

### Admin dashboard

| Route | Description |
| --- | --- |
| `/dashboard/admin` | Platform overview, admin API-coverage notes |
| `/dashboard/admin/users` | Documented limitation — no user-listing endpoint |
| `/dashboard/admin/companies` | Companies derived from the public job feed |
| `/dashboard/admin/jobs` | Published roles with close/delete via standard job endpoints |

`/dashboard` redirects to the correct workspace for the signed-in role.

---

## Architecture notes

- **Data access.** Public pages are React Server Components that fetch through `src/lib/server-api.ts` (forwarding auth cookies so owners can view drafts). Dashboard pages are client components using `useAsyncData` + the typed service layer in `src/services/`.
- **Auth.** HTTP-only `accessToken` cookie set by the backend. Every request uses `credentials: "include"`; server-side fetches forward the cookie. `AuthProvider` holds the current user, `RoleGuard` protects dashboards client-side, and API 401/403 are surfaced as friendly errors. Server routes re-check the session where it matters.
- **Guard rails.** All forms use React Hook Form + Zod with inline field errors, backend validation errors mapped onto fields, duplicate-submit protection (`isSubmitting`), and Sonner toasts for outcomes.
- **Theme.** `next-themes` with `light | dark | system`, persisted, applied before paint (no hydration mismatch), driven by CSS variables in `src/app/globals.css`.
- **Design.** “CareerLine” identity: warm paper background, deep teal primary, sand accent panels, Instrument Serif display headings, Plus Jakarta Sans UI text, JetBrains Mono for numerics, and editorial photography. Fully responsive from 320px up.
- **Imagery.** Twelve optimized WebP photographs live under `public/images/` and are rendered through `next/image` with explicit aspect ratios, `sizes`, and alt text. Local files keep the app independent of remote image hosts. Full sourcing and licensing details are in [`ASSET_CREDITS.md`](./ASSET_CREDITS.md).

### Photography policy

- All photos are Pexels-licensed, downloaded locally, and optimized with `sharp` (resized, cropped, WebP at quality 80, metadata stripped).
- Company cards and detail covers use a deterministic mapping from company id to a neutral workplace photo. **These images are representative stock photography, not verified photos of the named companies** — the UI says so on the directory and detail pages.
- Company marks are generated from initials; no real brand logos are shown.
- No testimonials or customer portraits are fabricated. Dashboards use the signed-in user's real data with initials avatars.

---

## Backend endpoints used

```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
GET    /api/v1/auth/me

GET    /api/v1/users/me
PATCH  /api/v1/users/me

POST   /api/v1/companies
GET    /api/v1/companies/me
PATCH  /api/v1/companies/me

GET    /api/v1/jobs
GET    /api/v1/jobs/me
GET    /api/v1/jobs/:id
POST   /api/v1/jobs
PATCH  /api/v1/jobs/:id
DELETE /api/v1/jobs/:id

POST   /api/v1/applications
GET    /api/v1/applications/me
GET    /api/v1/applications/recruiter
PATCH  /api/v1/applications/:id/status
```

## Known API limitations (not faked)

The interface documents these gaps instead of inventing data:

1. **No public company list or detail endpoint.** The `/companies` directory and company pages are grouped from the published job feed. Recruiter company descriptions exist in the database but are not rendered publicly because no endpoint returns them.
2. **No saved-jobs API.** A “Saved Jobs” section is intentionally omitted (not stubbed).
3. **No admin endpoints.** There is no `GET /api/v1/admin/users`, `/admin/companies`, or `/admin/jobs`. The admin workspace reuses role-permitted endpoints and explains the gap on each page. Admin job actions (close/delete) use the standard job endpoints by ID.
4. **No pagination or server-side search.** `GET /jobs` returns all published jobs, so filtering and sorting happen client-side.
5. **No password reset / email change endpoints.**
6. **No admin account creation or role-management endpoint.**

---

## Verification

- `npm run typecheck` — clean
- `npm run lint` — clean
- `npm run build` — succeeds; all routes compile and prerender correctly
- Browser verification at 1440 px, 390 px, and 320 px: home, jobs, job detail, companies, company detail, login, register, and all three dashboards render with no horizontal overflow.
- Light and dark themes checked; theme choice persists across reloads.
- All twelve local images return `200` and render on their assigned pages; no broken-image console errors.
