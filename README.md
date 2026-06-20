<div align="center">

# 🏢 NexusERP — Enterprise Resource Planning System

### A production-grade, full-stack ERP platform built with modern web technologies

[![Node.js](https://img.shields.io/badge/Node.js-24.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Express](https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)

</div>

---

## 📌 Project Overview

**NexusERP** is a comprehensive Enterprise Resource Planning system designed to unify and streamline all core business operations into a single, modern web platform. It covers everything from Human Resources and Payroll to Sales, Inventory, CRM, Project Management, and Help Desk — replacing the need for multiple disconnected tools with one centralized system.

This project demonstrates end-to-end full-stack engineering: a contract-first REST API (OpenAPI → auto-generated TypeScript hooks), a relational PostgreSQL database managed with Drizzle ORM, and a responsive React frontend with professional UI components. It is architected as a pnpm monorepo with clearly separated concerns across multiple workspace packages.

> **Live Demo Credentials:**
> - Email: `admin@erp.com`
> - Password: `admin123`

---

## ✨ Key Features

### 👥 Human Resource Management
- **Employee Directory** — Full employee profiles with department, designation, salary, join date, and employment status
- **Department Management** — Organize company structure with department heads and headcount tracking
- **Attendance Tracking** — Daily check-in/check-out logs with hours worked, status (present/absent/late/half-day), and employee-wise filtering
- **Leave Management** — Leave request workflow with approval/rejection, leave types, date ranges, and status tracking
- **Payroll Processing** — Monthly payroll runs with basic salary, allowances, deductions, net pay calculation, and payslip history

### 📦 Inventory & Procurement
- **Product Catalog** — SKU-based product management with categories, pricing, cost price, and stock quantity
- **Low Stock Alerts** — Automatic flagging of products below minimum stock levels
- **Supplier Management** — Vendor profiles with contact details, tax IDs, and procurement history
- **Purchase Orders** — Full PO lifecycle from creation to delivery confirmation with supplier linking

### 💰 Sales & Finance
- **Sales Orders** — Order creation with customer linking, status tracking (pending → confirmed → delivered), and revenue calculation
- **Invoice Management** — Professional invoicing with subtotals, tax calculation, payment tracking, and overdue detection
- **Revenue Dashboard** — 12-month revenue trend chart with real financial metrics

### 🤝 CRM (Customer Relationship Management)
- **Customer Profiles** — Complete customer records with purchase history and total spend tracking
- **Lead Pipeline** — Sales leads with status progression (New → Contacted → Qualified → Negotiation → Won/Lost), source tracking, and deal value
- **Sales Assignment** — Assign leads to sales representatives and track follow-up activities

### 🗂️ Project Management
- **Project Tracker** — Projects with budgets, timelines, progress percentage, priority levels, and status
- **Task Management** — Granular tasks linked to projects with assignees, due dates, priorities (urgent/high/medium/low), and kanban-style statuses (todo/in-progress/done)

### 🎫 Help Desk
- **Ticket System** — Support ticket creation with categories, priority levels, assignee routing, and resolution tracking
- **Status Workflow** — Open → In Progress → Resolved lifecycle management

### 📊 Executive Dashboard
- **KPI Cards** — Real-time counts for active employees, open orders, pending leaves, low-stock items, open tickets, and active projects
- **Revenue Trend Chart** — Interactive 12-month line chart built with Recharts
- **Activity Feed** — Live feed of the latest actions across all modules

---

## 🛠️ Technology Stack

### 🖥️ Frontend

| Technology | Version | Purpose |
|---|---|---|
| **React** | 19 | UI component framework |
| **TypeScript** | 5.9 | Static type safety across the entire frontend |
| **Vite** | 7 | Lightning-fast dev server and production bundler |
| **Tailwind CSS** | 4 | Utility-first CSS framework for responsive design |
| **shadcn/ui** | Latest | Accessible, unstyled component library (Radix UI primitives) |
| **Recharts** | 2 | Composable chart library for data visualization |
| **TanStack Query** | 5 | Server-state management, caching, and data synchronization |
| **Wouter** | 3 | Lightweight client-side routing (React Router alternative) |
| **date-fns** | 4 | Date/time manipulation and formatting |
| **Zod** | 3 | Runtime schema validation on form inputs |
| **React Hook Form** | 7 | Performant form state management |
| **Lucide React** | Latest | Icon library (500+ SVG icons) |

**UI Design System:**
- Deep navy sidebar (`#0f1729`) with bright orange primary accent (`#f97316`)
- Fully responsive — works on desktop and tablet
- Dark-mode-ready CSS variables via Tailwind's theming system
- Skeleton loading states on every data-dependent view

---

### ⚙️ Backend

| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | 24 | JavaScript runtime |
| **Express** | 5 | HTTP server and REST API routing |
| **TypeScript** | 5.9 | End-to-end type safety on the server |
| **Drizzle ORM** | Latest | Type-safe SQL query builder and schema management |
| **Zod (v4)** | Latest | Request body, params, and query validation on every route |
| **Pino** | Latest | Structured JSON logging (request lifecycle, errors) |
| **esbuild** | Latest | Fast TypeScript → CJS bundle compilation |
| **drizzle-zod** | Latest | Auto-generate Zod schemas directly from Drizzle table definitions |

**API Architecture:**
- **Contract-First Design** — OpenAPI 3.1 specification written first; all types and hooks are generated from it via Orval
- **17 REST modules** — auth, dashboard, departments, employees, attendance, leaves, payroll, products, customers, sales orders, invoices, suppliers, purchase orders, leads, projects, tasks, tickets
- **Stateless Bearer Token Auth** — Lightweight token-based authentication for API routes
- Input validation on every endpoint using auto-generated Zod schemas

---

### 🗄️ Database

| Technology | Purpose |
|---|---|
| **PostgreSQL 16** | Primary relational database |
| **Drizzle ORM** | Schema definition, migrations, and type-safe queries |
| **drizzle-kit** | CLI for schema diffing and pushing migrations |

**Database Schema (15 tables):**

```
users               → Authentication and roles
departments         → Company org structure
employees           → Staff profiles, salary, status
attendance          → Daily check-in/out records
leaves              → Leave requests and approvals
payroll             → Monthly salary processing
product_categories  → Product taxonomy
products            → SKU, pricing, stock levels
customers           → Client profiles and spend history
sales_orders        → Order lifecycle management
invoices            → Billing with tax and payment tracking
suppliers           → Vendor management
purchase_orders     → Procurement lifecycle
leads               → CRM pipeline
projects            → Project tracking with budget and progress
tasks               → Task assignment and tracking
tickets             → Help desk ticket management
activity            → System-wide activity feed log
```

**Key design decisions:**
- `numeric` type used for all monetary fields (precision-safe)
- Foreign key relationships enforced at DB level for referential integrity
- `created_at` timestamps on all tables with `defaultNow()`

---

### 🏗️ Monorepo Architecture

This project uses a **pnpm workspace monorepo** with the following packages:

```
nexuserp/
├── artifacts/
│   ├── api-server/          # Express 5 REST API (port 8080)
│   └── erp-frontend/        # React + Vite SPA
│
├── lib/
│   ├── db/                  # Drizzle schema + migration config
│   ├── api-spec/            # OpenAPI 3.1 specification (source of truth)
│   ├── api-client-react/    # Auto-generated React Query hooks + custom fetch
│   └── api-zod/             # Auto-generated Zod validators for server use
│
└── scripts/                 # Shared utility scripts
```

**Code generation pipeline:**

```
lib/api-spec/openapi.yaml
        │
        ▼  (pnpm --filter @workspace/api-spec run codegen)
        │
        ├──► lib/api-client-react/src/generated/api.ts   (React Query hooks)
        └──► lib/api-zod/src/generated/api.ts             (Zod validators)
```

This ensures the frontend hooks, server validators, and API contract are always in sync — a single source of truth.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 20 or higher — [nodejs.org](https://nodejs.org)
- **pnpm** — `npm install -g pnpm`
- **PostgreSQL** — local installation or a free cloud instance ([Neon](https://neon.tech), [Supabase](https://supabase.com), [Railway](https://railway.app))

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/nexuserp.git
cd nexuserp

# 2. Install all workspace dependencies
pnpm install
```

### Database Setup

```bash
# Push the schema to your PostgreSQL database
pnpm --filter @workspace/db run push
```

### Running the Application

Open **two terminals** and run these simultaneously:

```bash
# Terminal 1 — Backend API server
pnpm --filter @workspace/api-server run dev

# Terminal 2 — Frontend dev server
pnpm --filter @workspace/erp-frontend run dev
```

Open your browser at `http://localhost:5173`

---

## 📁 Project Structure Deep Dive

### API Server (`artifacts/api-server/`)

```
src/
├── app.ts              # Express app setup (middleware, CORS, JSON parsing)
├── index.ts            # Server entry point (port binding, graceful shutdown)
└── routes/
    ├── index.ts        # Central router — mounts all sub-routers
    ├── auth.ts         # Login, logout, /me
    ├── dashboard.ts    # KPI summary, revenue trend, activity feed
    ├── departments.ts  # CRUD
    ├── employees.ts    # CRUD + stats endpoint
    ├── attendance.ts   # CRUD + employee join
    ├── leaves.ts       # CRUD + approval workflow
    ├── payroll.ts      # CRUD + net pay calculation
    ├── products.ts     # CRUD + low-stock stats
    ├── customers.ts    # CRUD
    ├── sales.ts        # CRUD + revenue summary
    ├── invoices.ts     # CRUD + payment tracking
    ├── suppliers.ts    # CRUD
    ├── purchases.ts    # CRUD + supplier join
    ├── leads.ts        # CRUD + assignee join
    ├── projects.ts     # CRUD + task count
    ├── tasks.ts        # CRUD + project + assignee join
    └── tickets.ts      # CRUD + assignee join
```

### Frontend (`artifacts/erp-frontend/src/`)

```
src/
├── App.tsx             # Root component (router + providers)
├── main.tsx            # Entry point
├── lib/
│   ├── auth.tsx        # Auth context, token management
│   └── utils.ts        # cn() helper and shared utilities
├── components/
│   └── ui/             # shadcn/ui components (Button, Badge, Input, Table…)
├── pages/
│   ├── login.tsx       # Split-panel login page
│   ├── dashboard.tsx   # KPI dashboard with charts
│   ├── employees/      # Employee directory
│   ├── departments/    # Department management
│   ├── attendance/     # Attendance with stats + search + filter
│   ├── leaves/         # Leave requests
│   ├── payroll/        # Payroll records
│   ├── inventory/      # Product catalog
│   ├── customers/      # Customer profiles
│   ├── sales/          # Sales orders
│   ├── invoices/       # Invoice management
│   ├── suppliers/      # Supplier directory
│   ├── purchase-orders/# Purchase order tracking
│   ├── crm/            # CRM lead pipeline
│   ├── projects/       # Project tracker
│   ├── tasks/          # Task management
│   └── helpdesk/       # Support tickets
```

---

## 🔑 Key Engineering Decisions

### 1. Contract-First API Design
Rather than writing routes first and documenting after, the OpenAPI spec is the **single source of truth**. All React Query hooks and Zod validators are generated from it via Orval. This eliminates type drift between frontend and backend.

### 2. Monorepo with pnpm Workspaces
All packages share a single `node_modules` and lock file. TypeScript project references enable incremental builds — only changed packages are recompiled. This dramatically speeds up development iteration.

### 3. Type Safety End-to-End
TypeScript 5.9 strict mode is enabled across all packages. The database schema (Drizzle) → API validators (Zod) → frontend hooks (generated) chain means a breaking change at any layer surfaces as a compile error before it reaches production.

### 4. Zod for Input Validation
Every API endpoint validates `req.body`, `req.params`, and `req.query` against generated Zod schemas. Invalid requests return structured 400 responses immediately — no partial data reaches the database.

### 5. Separation of Concerns
- `lib/db` only knows about the database
- `lib/api-spec` only knows about the API contract
- `artifacts/api-server` consumes both
- `artifacts/erp-frontend` consumes only the generated client — it never directly imports the server code

---

## 📊 API Endpoints Summary

| Module | Endpoints |
|---|---|
| **Auth** | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` |
| **Dashboard** | `GET /dashboard/summary`, `GET /dashboard/revenue-trend`, `GET /dashboard/activity` |
| **Departments** | `GET, POST /departments` · `GET, PATCH, DELETE /departments/:id` |
| **Employees** | `GET, POST /employees` · `GET, PATCH, DELETE /employees/:id` · `GET /employees/stats` |
| **Attendance** | `GET, POST /attendance` · `PATCH /attendance/:id` |
| **Leaves** | `GET, POST /leaves` · `GET, PATCH /leaves/:id` |
| **Payroll** | `GET, POST /payroll` · `GET /payroll/:id` |
| **Products** | `GET, POST /products` · `GET, PATCH, DELETE /products/:id` · `GET /products/stats` |
| **Customers** | `GET, POST /customers` · `GET, PATCH, DELETE /customers/:id` |
| **Sales Orders** | `GET, POST /sales-orders` · `GET, PATCH /sales-orders/:id` · `GET /sales-orders/summary` |
| **Invoices** | `GET, POST /invoices` · `GET, PATCH /invoices/:id` |
| **Suppliers** | `GET, POST /suppliers` · `GET, PATCH, DELETE /suppliers/:id` |
| **Purchase Orders** | `GET, POST /purchase-orders` · `GET, PATCH /purchase-orders/:id` |
| **Leads (CRM)** | `GET, POST /leads` · `GET, PATCH, DELETE /leads/:id` |
| **Projects** | `GET, POST /projects` · `GET, PATCH, DELETE /projects/:id` |
| **Tasks** | `GET, POST /tasks` · `GET, PATCH, DELETE /tasks/:id` |
| **Tickets** | `GET, POST /tickets` · `GET, PATCH /tickets/:id` |

---

## 🧰 Development Commands

```bash
# Install all dependencies
pnpm install

# Push database schema
pnpm --filter @workspace/db run push

# Regenerate API hooks + Zod schemas from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen

# Full TypeScript check across all packages
pnpm run typecheck

# Run API server (development)
pnpm --filter @workspace/api-server run dev

# Run frontend (development)
pnpm --filter @workspace/erp-frontend run dev

# Build API server for production
pnpm --filter @workspace/api-server run build

# Build frontend for production
pnpm --filter @workspace/erp-frontend run build
```

---

## 🔮 Future Roadmap

- [ ] **Role-Based Access Control (RBAC)** — Granular permissions per module per role
- [ ] **JWT Authentication** — Replace current token system with signed JWTs + refresh tokens
- [ ] **Email Notifications** — Leave approvals, invoice due-date reminders, ticket updates
- [ ] **File Attachments** — Document uploads for employees, invoices, and tickets
- [ ] **PDF Export** — Generate payslips and invoices as downloadable PDFs
- [ ] **Bulk CSV Import** — Mass import employees, products, and customers from spreadsheets
- [ ] **Audit Log** — Immutable log of every create/update/delete action with user attribution
- [ ] **Multi-tenancy** — Support multiple companies from a single deployment
- [ ] **Mobile App** — React Native companion app for manager approvals on the go
- [ ] **Advanced Analytics** — Cross-module business intelligence dashboard

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

**Built with ❤️ using TypeScript, React, Express, PostgreSQL, and Drizzle ORM**

*If you found this project useful or interesting, please consider giving it a ⭐*

</div>
