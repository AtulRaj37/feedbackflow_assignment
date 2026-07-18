# FeedbackFlow

Customer Feedback Intelligence Platform

FeedbackFlow is a modern customer feedback intelligence platform designed to help engineering and product teams collect, prioritize, and resolve customer feedback. Through a real-time collaborative triage workflow, it aggregates inputs (bugs, inquiries, feature requests) and evaluates priorities using automated sentiment and urgency engines.

---

## Features

- **Collaborative Triage Queue**: Asymmetric sidebar list-to-drawer support feed. Synchronizes incoming tickets dynamically in real-time.
- **Sentiment & Urgency Engines**: Analyzes comment strings using lexical sentiment dictionaries and maps ratings to compute an Urgency Index (0-100).
- **Custom SVG Analytics**: High-fidelity responsive volume sparklines, sentiment trend line charts, and percentage category distributions.
- **Diagnostics Controls**: Settings panel exposing live RSS/heap memory, server uptime tickers, database connectivity pings, and cache invalidation.
- **Keyboard Navigation Hotkeys**: Rapid support workflows using quick keys (`/` search, `J`/`K` navigation, `Esc` close, `R`/`I`/`P` status logs).
- **HTTPOnly Session Vaults**: JWT sessions signed via `HS256` keys and locked to 15-minute HTTPOnly sameSite cookie contexts.

---

## Tech Stack

- **Framework**: Next.js 14.2.5 (App Router, Server Actions, Route Handlers)
- **Language**: TypeScript 5.5.4 (Strict Mode)
- **Database ORM**: Prisma 5.18.0 with PostgreSQL 16
- **Styling**: Tailwind CSS 3.4.10 (HSL custom monochrome design system, Dark Mode default)
- **Forms**: React Hook Form 7.52.2 + Zod 3.23.8
- **State Management**: TanStack React Query v5 (cache validation & polling queries)
- **Structured Logging**: Pino 9.3.2 (NDJSON format streams)

---

## Architecture & Folder Structure

```
feedbackflow/
├── prisma/                 # Database Schema definitions & Seeder script
├── public/                 # Static asset definitions
├── src/
│   ├── app/                # Next.js App Router folders
│   │   ├── api/            # API Route Handlers (Auth, Feedback, Health, SSE)
│   │   ├── admin/          # Admin Dashboard layout views
│   │   ├── login/          # Admin Login credentials form
│   │   ├── layout.tsx      # Main layout wrappers (CSS, Font loaders)
│   │   └── page.tsx        # Customer Feedback public portal
│   ├── components/         # Modular admin views (List, Detail drawer, Sidebar)
│   ├── lib/                # Config Singletons (Logger, Prisma, Rate Limit, SSE)
│   └── services/           # Sentiment & Priority calculation engines
├── Dockerfile              # Multi-stage production container directives
├── docker-compose.yml      # Orchestration definition for Node & PostgreSQL 16
├── package.json            # Scripts & dependencies locks
└── tsconfig.json           # Compiler rules
```

---

## Installation & Setup

### Local Prerequisites
- Node.js v20.x
- Docker & Docker Compose
- PostgreSQL server (if running locally without Docker)

### Environment Variables
Configure your `.env` file in the root directory:
```env
DATABASE_URL="postgresql://postgres:admin123@localhost:5432/feedbackflow?schema=public"
JWT_SECRET="feedbackflow_jwt_encryption_secret_key_long_string_12345"
NODE_ENV="development"
PORT=3000
```

### Local Dev Setup
1. Install project dependencies:
   ```bash
   npm install
   ```
2. Generate Prisma client typings and sync local PostgreSQL database:
   ```bash
   npx prisma db push
   ```
3. Seed default admin credentials:
   ```bash
   npm run prisma:seed
   ```
4. Start the Next.js development server:
   ```bash
   npm run dev
   ```
5. Access the portals:
   - **Customer Portal**: `http://localhost:3000/`
   - **Admin Triage Panel**: `http://localhost:3000/admin`
     - **Username/Email**: `admin@feedbackflow.dev`
     - **Password**: `admin123`
   - **Interactive API Documentation**: `http://localhost:3000/api/v1/docs`

---

## Docker Container Deployment

To launch the Postgres database and Node production servers simultaneously:
```bash
# Build and run containers
docker-compose up -d --build

# Run schema migrations inside app container
docker-compose exec web npx prisma db push
docker-compose exec web npm run prisma:seed
```

---

## Testing & Verification

- **Lint checks**: `npm run lint`
- **TypeScript compiles check**: `npx tsc --noEmit`
- **Unit test suite**: `npm run test` (Vitest analytics math checks)
- **Production compiler compilation check**: `npm run build`

---

## Screenshots

*Screenshots demonstrating the visual layout redesign can be placed in `public/screenshots/`*

1. **Customer Feedback Portal**: Form card with circular ratings and a copyable reference ID.
2. **Support Triage Panel**: Asymmetric dashboard view displaying status badges, note logs, and chronological timelines.
3. **SVG Trends Graphing**: Weekly submission lines and average sentiment area visual charts.
