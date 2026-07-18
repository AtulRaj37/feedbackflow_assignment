# FeedbackFlow: Definitive Architecture Freeze Specification

This document is the absolute single source of truth for the **FeedbackFlow** codebase. All previous architectural inconsistencies are resolved here.

---

## 1. Frozen Technology Stack & Versions

We enforce the following version locks to guarantee runtime stability and build reliability:

| Library | Version | Rationale |
| :--- | :--- | :--- |
| **Next.js** | `14.2.5` | Stable LTS version of App Router. Avoids App Router major API changes in v15. |
| **React** | `18.3.1` | Companions the stable Next.js 14 runtime environment. |
| **TypeScript** | `5.5.4` | Enforces modern strict type guards. |
| **Prisma ORM** | `5.18.0` | Production-ready database schema migration tool. |
| **PostgreSQL** | `16` | Relational storage for feedback data. |
| **Tailwind CSS** | `3.4.10` | Utility CSS library that matches Next.js 14 configurations. |
| **TanStack Query**| `5.51.23` | Server-state caching and synchronization engine. |
| **Zod** | `3.23.8` | Schema parser for input validation. |
| **React Hook Form**| `7.52.2` | Clean React form state manager. |
| **Vitest** | `2.0.5` | Lightweight test runner. |

---

## 2. HTTP Client: Native Fetch
We choose **Next.js Native `fetch`** and reject `axios`.
- **Justification**: Next.js native fetch provides built-in request caching, server-side deduping, and revalidation controls.
- **Implementation**: A custom wrapper helper `apiFetch` in `src/lib/api-fetch.ts` handles common headers, correlation IDs (`x-request-id`), and returns structured JSON error envelopes.

---

## 3. Logger: Pino
We choose **Pino** and reject Winston.
- **Justification**: Pino outputs structured NDJSON streams (Newline Delimited JSON) with extremely low CPU and memory overhead, making it ideal for high-throughput containerized environments. It does not handle file rotation locally, which is standard in containerized cloud setups.
- **Development**: Dev environments use `pino-pretty` to print readable console logs.

---

## 4. Authentication Strategy

We enforce cookie-based custom JWT authorization sessions:
* **Token Model**: JSON Web Token signed via `HS256` containing `adminId` and `username`.
* **Cookie Parameters**:
  - Name: `feedbackflow_session`
  - Attributes: `httpOnly: true`, `secure: true` (only HTTPS; disabled in local development), `sameSite: "lax"`, `path: "/"`.
  - Expiry: `7 days` (604,800 seconds).
* **Route Protection**: Managed via Next.js `middleware.ts`. Intercepts `/admin/*` UI requests and `/api/v1/admin/*` API calls. Unauthenticated requests are redirected or rejected with a `401` status.

---

## 5. Environment Variables Validation

We use **Zod validation inside `src/lib/env.ts`** to load and validate variables at boot:
- The server loads variables using `dotenv`.
- A Zod schema checks variables: `PORT`, `NODE_ENV`, `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGIN`.
- If validation fails, the server prints a detailed list of missing variables and exits immediately (`process.exit(1)`).

---

## 6. Database Schema & PostgreSQL Conventions

- **ID Generation**: All records use UUID primary keys generated in PostgreSQL via `gen_random_uuid()`:
  `id String @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid`
- **Triage State Machine**: Feedback status uses a native Postgres ENUM (`FeedbackStatus`):
  `enum FeedbackStatus { INBOX, TRIAGED, IN_PROGRESS, RESOLVED, ARCHIVED }`
- **Soft Deletes**: Soft deletes are **not** used. Feedback is never physically deleted; it is triaged or moved to `ARCHIVED`, acting as a soft delete via the status state machine.
- **Audit Trails**: IP addresses and client user agent strings are stored on feedback records.
- **Foreign Keys**: Cascade delete (`onDelete: Cascade`) applies strictly from `Feedback` to its notes (`Note`).

---

## 7. API Design Standards

- **Namespace**: `/api/v1/*`.
- **Response Format**:
  - Success: `{ "success": true, "data": T, "error": null }`
  - Error: `{ "success": false, "data": null, "error": { "code": string, "message": string, "details": any[] } }`
- **Pagination**: Grid lists accept `page` (default 1) and `limit` (default 20, max 100).
- **Versioning Policy**: Breaking API updates require incrementing the route namespace (e.g. `/api/v2/`). Non-breaking changes remain under `/api/v1/`.

---

## 8. Frontend Standards

- **React Server Components (RSC)**: Used for static layouts, root shells, and public forms to minimize JS bundles.
- **React Client Components (RCC)**: Restricted to interactive dashboards, filter menus, and drawers.
- **Suspense & Skeletons**: UI states use Next.js `<Suspense>` with matching visual skeleton layouts.
- **Accessibility (a11y)**:
  - Strict semantic tags (`<header>`, `<main>`, `<section>`, `<aside>`).
  - Distinct outlines (`focus-visible:ring-2`).
  - Active drawers use focus traps, and close on pressing `ESC`.
  - SSE events use `aria-live="polite"` tags to ensure screen readers announce incoming triage alerts.

---

## 9. Styling Standards

- Custom HSL colors are mapped as Tailwind tokens inside `tailwind.config.ts`.
- Inline style properties (`style={...}`) are prohibited.
- Avoid arbitrary Tailwind classes (e.g. `p-[17px]`); use standard design tokens (`p-4`, `p-6`).
- Standardize layout spacing using dynamic grid configurations to prevent layout shifts.

---

## 10. Performance Benchmarks

We target the following core metrics:
* **Lighthouse Scores**: >90 across Performance, Accessibility, Best Practices, and SEO.
* **Cumulative Layout Shift (CLS)**: `< 0.1` (ensured by setting explicit dimensions on SVG metric elements and skeleton boxes).
* **First Contentful Paint (FCP)**: `< 1.2s`.
* **Dynamic Loading**: Code split drawers (`next/dynamic`) load only on user clicks.
* **DB Queries**: Include indices on status, category, and sentiment labels.

---

## 11. Testing Standards

We target **80% coverage on core business logic** (Urgency scoring, text parsing, and validation schemas).
- **Unit Tests**: Check utilities (Scoring algorithms, content sanitizers, Zod schemas).
- **Integration Tests**: Verify database connections, auth cookie middleware, and API responses.
- **Manual Checklist**: Hand-testing SSE alerts on a split screen, theme switching, and keyboard navigation.

---

## 12. Engineering Principles

1. **Readability Over Cleverness**: Code must be descriptive and easy to follow.
2. **Separation of Concerns**: Keep business calculations outside of rendering components.
3. **Zod as the Single Source of Truth**: Perform request checks at API boundaries.
4. **Composition Over Inheritance**: Build flexible components using custom layouts.

---

## 13. Definition of Done (DoD)

A feature is complete only when:
- It compiles cleanly and passes strict type checks.
- It adapts to mobile, tablet, and desktop viewports.
- All associated tests run and pass successfully.
- It validates request payloads using Zod schemas.
- It logs database queries and API calls via pino structured logs.
- It builds successfully inside the production Docker container.
- It is verified to support keyboard navigation.
