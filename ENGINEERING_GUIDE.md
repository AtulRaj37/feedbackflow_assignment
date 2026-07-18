# FeedbackFlow: Codebase Engineering Guide

This document defines the engineering standards, architecture constraints, and styling patterns enforced across the **FeedbackFlow** codebase. All engineers must adhere to these specifications to maintain long-term scalability and code quality.

---

## 1. Directory & File Conventions

We use a unified **Next.js App Router** structure. Code is organized into modular feature domains rather than flat architectural layers.

### Directory Structure Rules
- **`/prisma`**: Database schemas, seed scripts, and migration files.
- **`/src/app`**: Exclusively handles Next.js routing, layouts, and API Route Handlers. UI logic and feature states must *not* be declared here.
- **`/src/components`**: Global, generic, stateless UI elements (e.g. Buttons, Inputs, Dialogs) that contain no domain knowledge.
- **`/src/features`**: Domain-specific folders containing:
  - `components/`: UI components used exclusively by this feature.
  - `hooks/`: Domain custom hooks (e.g., query wrappers, form state).
  - `services/`: Specific logic modules or local API request definitions.
  - `types.ts`: Typings restricted to this domain.
- **`/src/lib`**: Centralized configurations for third-party libraries (e.g., prisma client, winston logger, redis config).
- **`/src/styles`**: Tailwind entries and core CSS overrides.

### File Naming Conventions
- **UI Components**: PascalCase (e.g., `FeedbackForm.tsx`, `TriageDrawer.tsx`).
- **Hooks**: camelCase prefixed with `use` (e.g., `useFeedbackQuery.ts`, `useAuthSession.ts`).
- **Utility / Services**: kebab-case (e.g., `api-client.ts`, `sentiment-analyzer.ts`).
- **API Routes**: Next.js standards (`route.ts`).
- **Styles**: `styles.css` colocated inside feature directory, or global classes.

---

## 2. Coding Patterns & Naming

### Component Declarations
- Use standard functional components with explicit React TypeScript typing (`React.FC` is deprecated; prefer returning `React.ReactNode` or using standard type annotation).
- Always colocate sub-components that are not reused across the feature into the same file, or a nested `_components` directory.

### Hook Conventions
- Hooks must serve a single purpose (e.g., fetching queries, managing UI states).
- React Query hooks must encapsulate queries and mutation logic. Do not call direct fetch hooks inside page files.

### Utility Functions
- Pure utility helpers must be declared with explicit inputs and outputs (no side effects).
- Utilities must have corresponding unit tests.

---

## 3. API & Route Handler Standards

- **Endpoint Prefixing**: Every route is placed inside `src/app/api/v1/`.
- **Response Format**: All API responses must adhere to the standard envelope shape:
  - Success: `{ "success": true, "data": Object, "error": null }`
  - Error: `{ "success": false, "data": null, "error": { "code": String, "message": String, "details": Array } }`
- **Method Restrictions**:
  - `GET`: Read operations. No side effects.
  - `POST`: Write actions. Must validate request body against `Zod` schemas.
  - `PATCH`: State transitions and incremental edits.
  - `DELETE`: Destructive operations.
- **Security Headers**: API handlers must enforce rate limits and verify security keys in Next.js middleware.

---

## 4. Error Handling & Exception Flow

- **Backend Route Handlers**: Never expose raw SQL exceptions or runtime stacks to the client. Wrap route code in custom `try/catch` handlers that map known errors to structured API error models.
- **Frontend Core**: Use global React **Error Boundaries** to catch UI rendering crashes.
- **API Clients**: Axios client interceptors catch common response failures (e.g. `401 Unauthorized` triggers session cleanup and redirects to sign-in; `429 Too Many Requests` displays custom warning toast blocks).

---

## 5. Logging & Diagnostics

- **Structured Logs**: All log entries must use JSON format via Winston, outputting `timestamp`, `level`, `requestId`, `path`, and `message`.
- **Log Levels**:
  - `error`: Operational exceptions (e.g., DB disconnect, server crash).
  - `warn`: Abnormal client states (e.g., invalid tokens, login failures).
  - `info`: Key milestones (e.g., server boot, successful migrations).
  - `debug`: Detailed diagnostics (query traces, payload prints).
- **Correlation IDs**: Log metadata must include a request correlation ID (`x-request-id`) passed via HTTP headers to trace requests across clients and databases.

---

## 6. Database & Prisma Conventions

- **UUID Strategy**: Never expose auto-incrementing integer IDs. All tables must use database-level generated UUIDs (`dbgenerated("gen_random_uuid()")` for Postgres).
- **Index Guard**: Declare explicit indices (`@@index`) for any columns targeted by query filter parameters or sorting logic.
- **Cascades**: Relational cascades (`onDelete: Cascade`) are restricted to child nodes (e.g., `Note` records cascade delete when the parent `Feedback` is dropped).
- **Enums**: Leverage native database enums via Prisma (`enum FeedbackStatus`).

---

## 7. TypeScript Coding Rules

- Strict compilation is mandatory (`"strict": true` in `tsconfig.json`).
- Avoid using `any` types. If a payload type is unknown, use `unknown` and cast it using Zod schemas.
- Declare custom types and interfaces instead of using inline object shapes.
- Use path aliases (`@/*` -> `src/*`) to keep import chains clean.

---

## 8. Tailwind CSS & Styling Standards

- Custom HSL colors are registered as Tailwind tokens (e.g., `bg-base`, `text-primary`), enabling seamless dark/light theme switching.
- Standardize layout values using default Tailwind spacing keys (e.g., `p-4`, `p-6`, `p-8`, `gap-4`). Avoid arbitrary spacing overrides (e.g., `p-[17px]`).
- Hover effects, focus outlines, and focus styles must adapt dynamically for keyboard-based navigation.
- Grid structures must define explicit column sizes to prevent layout shifts.

---

## 9. Accessibility (a11y) Design Patterns

- **Semantic Structuring**: Use appropriate HTML5 semantic tags (`<header>`, `<main>`, `<section>`, `<aside>`) instead of nested default `<div>` grids.
- **Keyboard Navigation**: Ensure all links and interactive actions are tab-navigable, showing focus outlines (`focus-visible:ring-2`).
- **Drawer Focus Management**: Detail drawers and popup sheets must trap keyboard focus when active. Pressing `ESC` must close active drawers.
- **Live Announcers**: Direct screen notifications and SSE alerts must use `aria-live="polite"` to alert screen-reader users without interrupting current actions.

---

## 10. Verification Matrix (Testing)

- **Unit Verification**: Algorithmic rules (urgency calculations, comment parsing) require 100% unit test coverage.
- **Route Integration**: Next.js route handlers are verified using request mock clients.
- **Component Tests**: Check form inputs, modal gates, and loading skeleton states using Vitest and React Testing Library.

---

## 11. Git Workflow & Conventions

### Branch Naming
- New features: `feature/short-description`
- Bug fixes: `fix/short-description`
- System tasks: `chore/short-description`

### Conventional Commit Formats
Commits must follow the semantic prefix structure:
- `feat: add custom SSE real-time feedback queue`
- `fix: correct token expire verification in auth checks`
- `chore: add prettier formatting rules`

### Pull Request Checklist
Before requesting review, ensure:
- [ ] Code builds without compiler warnings or TypeScript errors.
- [ ] All unit and integration tests execute successfully.
- [ ] Tailwind theme configurations support both Light and Dark modes.
- [ ] UI interfaces are tested for keyboard accessibility.
- [ ] Winston log output is validated for request metadata mapping.

---

## 12. Definition of Done (DoD)

A feature is officially declared **Done** and ready for production when:
1. **Validation**: All inputs are checked using Zod.
2. **Accessibility**: All interactive states support keyboard focus navigation.
3. **Responsive**: Layout fits desktop, tablet, and mobile screens without breaking.
4. **Clean Code**: Contains no console prints or temporary placeholder code.
5. **Observability**: Successful database queries and API calls write Winston JSON logs.
6. **Docker Readiness**: The feature compiles successfully inside the production Docker build container.
7. **Passing Tests**: All associated test matrices verify execution states.
