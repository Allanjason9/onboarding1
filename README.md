# Nexus Platform — React + Express

A full-stack user onboarding and admin dashboard application.

```
nexus-app/
├── backend/
│   ├── src/
│   │   ├── server.js              ← Express entry point
│   │   ├── db.js                  ← JSON file persistence layer
│   │   ├── routes/
│   │   │   ├── submissions.js     ← CRUD for form submissions
│   │   │   └── misc.js            ← stats, prompt-logs, CSV export, health
│   │   └── middleware/
│   │       └── errorHandler.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── index.js               ← React entry point
    │   ├── App.jsx                ← BrowserRouter + Routes
    │   ├── api.js                 ← All fetch() calls to backend
    │   ├── index.css              ← Global CSS variables & utilities
    │   ├── context/
    │   │   └── ToastContext.jsx   ← Global toast notifications
    │   ├── components/
    │   │   ├── Icons.jsx          ← SVG icon components
    │   │   ├── Field.jsx          ← Reusable form field wrapper
    │   │   └── Field.css
    │   └── pages/
    │       ├── OnboardPage.jsx    ← 4-step onboarding form
    │       ├── OnboardPage.css
    │       ├── AdminPage.jsx      ← Admin dashboard
    │       └── AdminPage.css
    ├── package.json
    └── .env.example
```

---

## Quick Start

### 1 — Install dependencies

```bash
# Backend
cd backend && npm install

# Frontend (new terminal)
cd frontend && npm install
```

### 2 — Configure environment

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

### 3 — Run both servers

```bash
# Terminal 1 — API server (port 4000)
cd backend && npm run dev

# Terminal 2 — React dev server (port 3000)
cd frontend && npm start
```

Open **http://localhost:3000** in your browser.

- Onboarding form → http://localhost:3000/onboard
- Admin dashboard → http://localhost:3000/admin

> The React app proxies `/api/*` requests to `localhost:4000` automatically via the `"proxy"` field in `frontend/package.json`.

---

## API Reference

| Method   | Path                         | Description                          |
|----------|------------------------------|--------------------------------------|
| GET      | `/api/health`                | Health check + uptime                |
| GET      | `/api/stats`                 | Totals, this-week count, top country/referral |
| GET      | `/api/submissions`           | List all (query: `search`, `country`) |
| GET      | `/api/submissions/:id`       | Single submission by UUID            |
| POST     | `/api/submissions`           | Create — validates all required fields |
| DELETE   | `/api/submissions/:id`       | Delete one submission                |
| DELETE   | `/api/submissions`           | Clear all submissions                |
| GET      | `/api/prompt-logs`           | Get prompt documentation log         |
| GET      | `/api/export/csv`            | Download all submissions as CSV      |

### POST `/api/submissions` — body

```json
{
  "firstName":      "Jane",
  "lastName":       "Doe",
  "email":          "jane@example.com",
  "phone":          "+91 98765 43210",
  "dob":            "1992-05-14",
  "country":        "India",
  "company":        "Acme Corp",
  "jobTitle":       "Product Manager",
  "department":     "Product",
  "referral":       "LinkedIn",
  "bio":            "...",
  "username":       "janedoe_92",
  "password":       "SecurePass123!",
  "timezone":       "IST",
  "goals":          "Improve team collaboration",
  "agreeTerms":     true,
  "agreeMarketing": false,
  "notif_product":  true,
  "notif_news":     true,
  "notif_security": false
}
```

### Success response `201`

```json
{ "success": true, "referenceId": "NX-M9X2K3", "id": "uuid-here" }
```

### Error response `400`

```json
{ "error": "Missing required field: company" }
```

---

## Production Build

```bash
# Build the React app
cd frontend && npm run build

# Set NODE_ENV=production in backend/.env, then:
cd backend && npm start
# → serves React build + API from http://localhost:4000
```

---

## Prompt Documentation Log

| ID         | Category | Title                 | Description |
|------------|----------|-----------------------|-------------|
| PROMPT-001 | Design   | Form Architecture     | 4-step wizard with Personal, Professional, Security, Preferences sections |
| PROMPT-002 | UI/UX    | UI Design Direction   | Warm editorial aesthetic, Syne + DM Sans, terracotta accent, CSS variables |
| PROMPT-003 | Logic    | Validation Logic      | Per-step validation, email regex, password strength meter, confirm match |
| PROMPT-004 | Data     | Backend Persistence   | Express REST API, JSON file db, UUID, server-side validation, password redaction |
| PROMPT-005 | System   | Admin Dashboard       | Live stats, search/filter table, detail modal, CSV export, API status badge |

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 18, React Router v6, CSS Modules  |
| State      | useState / useEffect / useCallback      |
| API client | Native fetch() with proxy               |
| Backend    | Node.js 18+, Express 4                  |
| Database   | JSON flat file (`db.json`)              |
| Dev tools  | nodemon, concurrently, CRA              |
