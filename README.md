# Financy

Full-stack personal finance application structured as a monorepo, featuring a TypeScript/GraphQL/Prisma/SQLite API and a React/Vite/Apollo Client SPA.

## Features

- **Authentication & profile**: sign up, sign in with "Remember me", profile name editing, and automatic session renewal.
- **Dashboard**: total balance, monthly income/expenses, recent transactions, and category breakdown.
- **Transactions**: transaction CRUD with debounced search, filters (type, category, period), and server-side pagination.
- **Categories**: category CRUD with customizable icons/colors and usage indicators.

## Technical highlights

- **Ledger-style balance consolidation**: total balance and monthly summaries are computed on demand via database aggregations over the transaction history, avoiding balance drift common with mutable balance columns.
- **Idempotent transaction creation**: the client generates an `idempotencyKey` reused across retries of the same payload, enforced by a composite unique constraint `(userId, idempotencyKey)` to prevent duplicate entries.
- **Atomic operations with `prisma.$transaction`**: idempotency checks, category ownership validation, and writes execute atomically, alongside consistent paginated reads and summary aggregations.
- **JWT sessions with refresh token rotation**: type-segregated tokens (15m `access` and 1d `refresh`), silent pre-expiry renewal, and transparent Apollo Client retry on `UNAUTHENTICATED` responses.
- **Strict multi-user isolation**: `userId` ownership enforcement across all queries, mutations, and field resolvers, preserving transactions (`SetNull`) when a category is deleted.
- **Figma Style Guide UI**: Tailwind CSS v4 color and typography tokens (Inter) with reusable components and accessible dialogs (Base UI `Dialog`).

## Tech stack

| Layer | Technologies |
| --- | --- |
| **Back-end** | TypeScript, Node.js, Express, Apollo Server, TypeGraphQL, Prisma, SQLite, JWT, bcryptjs |
| **Front-end** | TypeScript, React, Vite, Apollo Client, React Router, Zustand, Tailwind CSS, Base UI / shadcn |

## Repository structure

```text
financy/
├── backend/    # GraphQL API, resolvers, services, Prisma schema & SQLite migrations
└── frontend/   # React + Vite SPA, Apollo Client, pages & UI components
```

## Running locally

**Prerequisites:** Node.js 20+ (24 LTS recommended) and npm.

### 1. Back-end

```sh
cd backend
npm ci
cp .env.example .env
```

Set `JWT_SECRET` in `backend/.env`, then start the API:

```sh
npm run prisma:generate
npx prisma migrate deploy
npm run dev
```

GraphQL endpoint: `http://localhost:4000/graphql`.

### 2. Front-end

```sh
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Web app: `http://localhost:5173`.

## Environment variables

| File | Variable | Description | Default |
| --- | --- | --- | --- |
| `backend/.env` | `DATABASE_URL` | SQLite database path | `file:./dev.db` |
| `backend/.env` | `JWT_SECRET` | Secret key used to sign JWTs (required) | *(empty)* |
| `backend/.env` | `CORS_ORIGIN` | Allowed CORS origins (comma-separated) | `http://localhost:5173` |
| `frontend/.env` | `VITE_BACKEND_URL` | GraphQL endpoint URL (falls back to Vite `/graphql` proxy in dev when empty) | `http://localhost:4000/graphql` |

## Verification & build

```sh
# Back-end
cd backend && npm run compile

# Front-end
cd frontend && npm run typecheck && npm run lint && npm run build
```
