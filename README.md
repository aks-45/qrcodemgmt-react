# Parul Industries QR Management System

Full-stack medicinal company admin system for QR code generation and record management.

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL

## Features

- Create QR codes using exact batch number
- Strict duplicate batch prevention
- Store medicine name, batch number, QR image data, and timestamp
- View records in admin table with:
  - global search
  - date range filter
  - sorting
  - pagination
  - delete action with confirmation
- Export records to CSV (all or filtered)

## Project Structure

- `frontend/` React admin dashboard
- `backend/` Express API and business logic
- `database/schema.sql` PostgreSQL schema

## Setup

1. Install dependencies:

```powershell
cd backend
npm install
cd ../frontend
npm install
cd ..
npm install
```

2. Create PostgreSQL database (if not exists):

```powershell
createdb -U postgres parul_industries
```

3. Initialize schema:

```powershell
cd backend
npm run db:init
```

4. Run everything with one command (recommended):

```powershell
cd ..
npm run dev
```

This command will:

- start local PostgreSQL on port 5433 (if not already running)
- start backend in watch mode
- start frontend dev server

5. Run services separately (optional):

```powershell
cd backend
npm run dev

cd ../frontend
npm run dev
```

6. Open:

- Frontend: http://localhost:5173
- Backend health: http://localhost:4000/api/health

## API Endpoints

- `POST /api/records` Create QR record
- `GET /api/records` List records (search/filter/sort/paginate)
- `GET /api/records/:id` Fetch single record
- `DELETE /api/records/:id` Delete record
- `GET /api/records/export/csv` Export CSV
