# Parul Industries QR Platform

A production-ready QR operations platform for medicinal product tracking.

This project helps teams generate batch-based QR codes, validate records, monitor activity, and quickly retrieve medicine details through scanner workflows, all from a polished admin experience.

## Why This Project

Medicinal operations need fast traceability, strict batch control, and reliable record access. This platform provides:

- High-confidence batch uniqueness enforcement
- QR-driven lookup workflows for desktop and mobile
- Analytics-first dashboard for operational visibility
- Searchable, filterable, exportable records for reporting

## Product Highlights

- Secure admin authentication with protected routes
- Premium SaaS-style dashboard and UI components
- QR generation from exact batch number input
- Duplicate batch rejection at validation and database levels
- Scanner view with direct lookup flow
- Record management with search, date filters, sorting, pagination
- CSV export for all or filtered records
- Toast feedback, skeleton loading states, responsive layouts

## Tech Stack

- Frontend: React, Vite, Recharts
- Backend: Node.js, Express
- Database: PostgreSQL
- QR tooling: qrcode

## Architecture

- Frontend app: [frontend](frontend)
- Backend API: [backend](backend)
- Database schema: [database/schema.sql](database/schema.sql)
- Local DB bootstrap script: [scripts/start-db.ps1](scripts/start-db.ps1)

## Core Modules

### 1. Authentication

- Admin login with validation and loading feedback
- Protected app routes for authenticated users only

### 2. Dashboard

- Summary cards for total QR codes, medicines, batches, recent records
- Activity feed for latest created records
- Visual analytics charts for trend and distribution

### 3. Create QR

- Input medicine name and batch number
- Generates QR based on batch value only
- Saves complete record with timestamp
- iPhone-style success popup with download and copy actions

### 4. View Records

- Modern table with sticky headers and responsive mobile mode
- Search, date filtering, sorting, pagination
- Delete with confirmation modal
- CSV export support

### 5. Scanner View

- Direct lookup by scanned/typed batch number
- Auto-fetches and displays matching medicine details

## Quick Start

### 1. Install dependencies

```powershell
cd backend
npm install
cd ../frontend
npm install
cd ..
npm install
```

### 2. Run the full system (recommended)

From project root:

```powershell
npm run dev
```

This command starts:

- Local PostgreSQL instance on port 5433 (with recovery fallback)
- Backend API on port 4000
- Frontend app on port 5173 (or next available port)

### 3. Initialize schema (first run only)

```powershell
cd backend
npm run db:init
```

## Access URLs

- Frontend: http://localhost:5173
- Backend health: http://localhost:4000/api/health

## Default Admin Credentials

- Username: admin
- Password: admin123

For production deployment, replace all default credentials and secrets in environment variables.

## API Overview

- POST /api/auth/login
- GET /api/auth/me
- GET /api/dashboard/overview
- POST /api/records
- GET /api/records
- GET /api/records/:id
- GET /api/records/batch/:batchNumber
- DELETE /api/records/:id
- GET /api/records/export/csv

## Scripts

### Root

- npm run dev: start backend and frontend together
- npm run start:db: start local PostgreSQL helper

### Backend

- npm run dev: ensure DB and run nodemon
- npm run db:init: apply schema

### Frontend

- npm run dev: run Vite dev server
- npm run dev:https: run Vite in HTTPS mode
- npm run build: production build

## Production Notes

- Replace hardcoded development credentials and JWT secret
- Use managed PostgreSQL with backups and monitoring
- Configure HTTPS and secure cookie/token handling
- Enable observability (logs, metrics, uptime checks)

## Contributing

Contributions are welcome. For major features, open an issue first with the proposed scope and expected behavior.

## License

Use according to your organization requirements. Add a license file before public distribution.
