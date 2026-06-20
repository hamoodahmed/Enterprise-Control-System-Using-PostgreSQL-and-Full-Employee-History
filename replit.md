# NexusERP

A full-featured Enterprise Resource Planning (ERP) system built on Node.js/TypeScript/React/PostgreSQL.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000 → 8080 in dev)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (port 8080, mounted at `/api`)
- DB: PostgreSQL + Drizzle ORM
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + Recharts
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — 15 Drizzle schema files (users, employees, departments, attendance, leaves, payroll, products, customers, sales, suppliers, purchases, crm, projects, tickets, activity)
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth for API)
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks
- `lib/api-zod/src/generated/api.ts` — generated Zod validators for server
- `artifacts/api-server/src/routes/` — all Express route handlers (one file per module)
- `artifacts/erp-frontend/src/pages/` — all ERP page components

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → React Query hooks + Zod schemas
- Auth is stateless Bearer token (base64 `id:email`) — suitable for dev/demo; swap with JWT for production
- `numeric` columns in DB for money fields; routes parse to `float` in JSON responses
- `setAuthTokenGetter` from `@workspace/api-client-react` supplies the token to all generated API calls
- Table component exports shorthand aliases (`Body`, `Cell`, `Head`, `Header`, `Row`) alongside the full names

## Product

**Modules:** Dashboard · HR (Employees, Departments, Attendance, Leaves, Payroll) · Inventory · Sales & Invoicing · Procurement · CRM · Projects & Tasks · Help Desk

**Demo login:** `admin@erp.com` / `admin123`

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any schema change, run `pnpm --filter @workspace/db run push` then restart the API server
- After any OpenAPI change, run `pnpm --filter @workspace/api-spec run codegen` before typechecking
- Do not run `pnpm dev` at workspace root — use `restart_workflow` instead

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
