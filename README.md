# ⚖️ Court of Appeal — IT Service Management System

A clean, production-ready ITSM portal for the Court of Appeal, built with Next.js 14, TypeScript, Tailwind CSS, and Supabase.

---

## 🚀 Quick Start

### Windows
Double-click `start.bat`

### Mac / Linux
```bash
chmod +x start.sh
./start.sh
```

The app opens at **http://localhost:3000**

---

## 📋 Prerequisites

| Tool | Version | Download |
|------|---------|----------|
| Node.js | 18+ | https://nodejs.org |
| npm | 9+ | Included with Node.js |
| Supabase account | — | https://supabase.com |

---

## ⚙️ Setup Guide

### Step 1 — Clone and install

```bash
git clone <repo-url>
cd court-itsm
npm install
```

### Step 2 — Create Supabase project

1. Go to [https://app.supabase.com](https://app.supabase.com) and create a new project
2. Note your **Project URL** and **anon/public key** from Settings → API

### Step 3 — Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

### Step 4 — Run the database schema

1. Open your Supabase project
2. Go to **SQL Editor**
3. Copy and run `supabase/schema.sql`

### Step 5 — Create demo users

1. Go to **Authentication → Users → Add User** in Supabase
2. Create these three accounts:

| Email | Password | Role |
|-------|----------|------|
| admin@court.gov.ng | password123 | admin |
| itstaff@court.gov.ng | password123 | it_staff |
| staff@court.gov.ng | password123 | court_staff |

3. Run `supabase/seed.sql` in the SQL Editor to assign roles and names.

### Step 6 — Start the app

```bash
npm run dev
```

---

## 🏗️ Project Structure

```
court-itsm/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/
│   │   │   ├── tickets/        # GET all, POST create
│   │   │   │   └── [id]/       # GET one, PUT update
│   │   │   ├── staff/          # GET IT staff list
│   │   │   └── dashboard/      # GET stats
│   │   ├── login/              # /login
│   │   ├── dashboard/          # /dashboard
│   │   ├── tickets/            # /tickets
│   │   │   └── [id]/           # /tickets/:id
│   │   └── create-ticket/      # /create-ticket
│   ├── components/
│   │   ├── ui/                 # Button, Input, Select, Card, Badge...
│   │   ├── layout/             # Sidebar, AppLayout, PageHeader
│   │   ├── tickets/            # TicketTable, TicketFilters
│   │   └── dashboard/          # StatCard
│   ├── hooks/
│   │   └── useAuth.tsx         # Auth context + hook
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts       # Browser client
│   │   │   └── server.ts       # Server client
│   │   └── utils.ts            # Helpers, formatters, constants
│   └── types/
│       └── index.ts            # TypeScript interfaces
├── supabase/
│   ├── schema.sql              # Full DB schema + RLS policies
│   └── seed.sql                # Demo data
├── .env.example
├── .env.local                  # Your credentials (not committed)
├── start.bat                   # Windows launcher
├── start.sh                    # Mac/Linux launcher
└── README.md
```

---

## 🔐 Roles & Permissions

| Feature | Court Staff | IT Staff | Admin |
|---------|------------|----------|-------|
| Create ticket | ✅ | ✅ | ✅ |
| View own tickets | ✅ | ✅ | ✅ |
| View all tickets | ❌ | ✅ | ✅ |
| Assign ticket | ❌ | ✅ | ✅ |
| Update status | ❌ | ✅ | ✅ |
| Add notes | ❌ | ✅ | ✅ |

---

## 🛎️ Service Categories

| # | Category |
|---|----------|
| 1 | 🌐 Network & Internet |
| 2 | 💻 Computer Support |
| 3 | ⚖️ Case Management System |
| 4 | 🖨️ Printing & Scanning |
| 5 | 🔐 Account & Access |

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/tickets` | Fetch tickets (role-filtered) |
| `POST` | `/api/tickets` | Create a new ticket |
| `GET` | `/api/tickets/:id` | Fetch single ticket + comments |
| `PUT` | `/api/tickets/:id` | Update status, assignee, or add note |
| `GET` | `/api/staff` | Get IT staff list (for assignment) |
| `GET` | `/api/dashboard` | Get dashboard statistics |

---

## 🎨 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + DM Serif Display / DM Sans fonts
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth (email + password)
- **Icons**: Lucide React

---

## 🛠️ Development

```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Lint code
```

---

## 📝 Notes

- All routes are protected — unauthenticated users are redirected to `/login`
- Row Level Security (RLS) is enabled on all tables in Supabase
- Court staff can only see tickets they created
- The `updated_at` field is automatically updated via a Supabase trigger
