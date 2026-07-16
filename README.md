# Task Management and Tracking System

A full-stack web application for software project management. Built with **Django REST Framework** (backend) and **React + Vite** (frontend), using **JWT authentication** and **SQLite** as the database.

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [First-Time Setup (Current Machine)](#first-time-setup-current-machine)
5. [Moving the App to Another Laptop](#moving-the-app-to-another-laptop)
6. [Running the Application](#running-the-application)
7. [Application Pages](#application-pages)
8. [API Reference](#api-reference)
9. [Default Credentials](#default-credentials)
10. [Re-seeding the Database](#re-seeding-the-database)

---

## Features

- **Dashboard** – KPI cards, status donut chart, items-by-type bar chart, priority breakdown, completion rate, **Export to Excel**
- **Kanban Board** – Drag-and-drop board with 4 columns (New, In Progress, Done, Blocked); click cards to edit, drag to change status
- **Work Items** – Create, edit, filter, and track items (User Story, Task, Bug, Test Case)
- **Backlog** – Full backlog view with filtering and bulk management
- **Projects & Sprints** – Organize work into projects and time-boxed sprints
- **Features / Epics** – Group related work items under a feature
- **Audit Log** – Every status change is automatically recorded
- **Comments** – Threaded comments on each work item
- **Notifications** – In-app bell notifications for assignments and comments
- **User Registration & Login** – JWT-based authentication with auto token refresh

---

## Tech Stack

| Layer    | Technology                                              |
|----------|---------------------------------------------------------|
| Backend  | Python 3.x, Django 4.2, Django REST Framework, SimpleJWT, django-cors-headers |
| Frontend | React 18, Vite 5, Material UI v5, Recharts, Axios, xlsx (SheetJS) |
| Database | SQLite (file: `db.sqlite3`)                            |
| Auth     | JWT (JSON Web Tokens) — 8h access / 1d refresh         |

---

## Project Structure

```
issue_tracker/
│
├── backend/                    # Django configuration package
│   ├── settings.py             # All Django settings (DB, JWT, CORS, etc.)
│   ├── urls.py                 # Root URL configuration
│   ├── wsgi.py
│   └── asgi.py
│
├── tracker/                    # Main Django application
│   ├── models.py               # Project, Sprint, Feature, WorkItem, AuditLog, Comment, Notification
│   ├── serializers.py          # DRF serializers for all models
│   ├── views.py                # ViewSets + dashboard_stats + register + me
│   ├── signals.py              # Auto-creates audit log entries on WorkItem changes
│   ├── urls.py                 # API route registrations
│   └── migrations/             # Database migration files
│
├── frontend/                   # React SPA (Single Page Application)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx       # Charts, KPIs, Excel export
│   │   │   ├── KanbanPage.jsx          # Drag-and-drop Kanban board
│   │   │   ├── WorkItemsPage.jsx       # Work items list & management
│   │   │   ├── BacklogPage.jsx         # Backlog view
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── components/
│   │   │   ├── Layout.jsx              # Dark sidebar navigation (no AppBar)
│   │   │   ├── NotificationBell.jsx
│   │   │   └── WorkItemFormFields.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx         # Login / logout / token storage
│   │   ├── services/
│   │   │   └── api.js                  # Axios instance with JWT interceptors
│   │   ├── App.jsx                     # Routes
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js                  # Dev server on :5173, proxy /api -> :8000
│
├── db.sqlite3                  # SQLite database file
├── manage.py                   # Django management CLI
├── seed.py                     # Populates DB with sample projects, sprints, work items
├── start_all.bat               # Start both backend + frontend with one double-click
├── start_backend.bat           # Start Django only
└── start_frontend.bat          # Start React only
```

---

## First-Time Setup (Current Machine)

> Follow these steps only if you have never set up this project before.

### Prerequisites

Make sure the following are installed on the machine:

- **Python 3.10+** — https://www.python.org/downloads/ (check "Add Python to PATH" during install)
- **Node.js 18+** (includes npm) — https://nodejs.org/

Verify installations:
```powershell
python --version
node --version
npm --version
```

---

### Step 1 — Create Python Virtual Environment

Open a terminal in the project root folder (`issue_tracker/`):

```powershell
python -m venv venv
```

### Step 2 — Activate the Virtual Environment

```powershell
venv\Scripts\activate
```

> Your prompt should change to show `(venv)` at the start.

### Step 3 — Install Python Dependencies

```powershell
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers
```

### Step 4 — Run Database Migrations

```powershell
python manage.py migrate
```

### Step 5 — (Optional) Seed the Database with Sample Data

```powershell
python seed.py
```

This creates:
- Superuser `admin` / `admin1234`
- Sample users: `alice`, `bob`, `carol` (password: `pass1234`)
- Sample projects, sprints, features, and work items

### Step 6 — Install Frontend Dependencies

```powershell
cd frontend
npm install
cd ..
```

---

## Moving the App to Another Laptop

Follow these steps to fully transfer and run the application on a new machine.

### Step 1 — Copy the Project

Copy the entire `issue_tracker` folder to the new machine (USB drive, network share, or git clone).

> **Important:** You can include or exclude `db.sqlite3`:
> - **Include it** if you want to keep all existing data.
> - **Exclude it** if you want a fresh database on the new machine.

The `venv/` folder does **not** need to be copied — you will recreate it on the new machine.

### Step 2 — Install Prerequisites on the New Machine

- **Python 3.10+** — https://www.python.org/downloads/
  - During installation: check **"Add Python to PATH"**
- **Node.js 18+** — https://nodejs.org/

Verify:
```powershell
python --version
node --version
npm --version
```

### Step 3 — Open a Terminal in the Project Folder

```powershell
cd C:\path\to\issue_tracker
```

### Step 4 — Create a New Virtual Environment

```powershell
python -m venv venv
```

### Step 5 — Activate the Virtual Environment

```powershell
venv\Scripts\activate
```

### Step 6 — Install Python Dependencies

```powershell
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers
```

### Step 7 — Apply Database Migrations

```powershell
python manage.py migrate
```

### Step 8 — (Optional) Seed Sample Data

If you did not copy `db.sqlite3`, or want a fresh start:

```powershell
python seed.py
```

### Step 9 — Install Frontend Dependencies

```powershell
cd frontend
npm install
cd ..
```

### Step 10 — Start the Application

Double-click `start_all.bat` in File Explorer, or run from terminal:

```powershell
.\start_all.bat
```

---

## Running the Application

### Quickest way — double-click:
```
start_all.bat
```

This opens two terminal windows:
- **Backend** (Django) on `http://localhost:8000`
- **Frontend** (React) on `http://localhost:5173`

### Manual start (separate terminals):

**Terminal 1 — Backend:**
```powershell
cd issue_tracker
venv\Scripts\activate
python manage.py runserver 8000
```

**Terminal 2 — Frontend:**
```powershell
cd issue_tracker\frontend
npm run dev
```

### Access points:

| Service          | URL                           |
|------------------|-------------------------------|
| **App (UI)**     | http://localhost:5173         |
| **Backend API**  | http://localhost:8000/api/    |
| **Django Admin** | http://localhost:8000/admin/  |

---

## Application Pages

| Page          | Route        | Description                                              |
|---------------|--------------|----------------------------------------------------------|
| Login         | `/login`     | JWT login with auto token refresh                        |
| Register      | `/register`  | Create a new user account                                |
| Dashboard     | `/dashboard` | KPI cards, charts by status/type/priority, Excel export  |
| Kanban        | `/kanban`    | Drag-and-drop board; drag cards to change status         |
| Work Items    | `/workitems` | Create, edit, filter, and update work items              |
| Backlog       | `/backlog`   | Full backlog view with filtering                         |

### Dashboard — Excel Export

Click the **"Export Excel"** button (top right of the Dashboard) to download a `.xlsx` file with 4 sheets:

| Sheet                   | Contents                                              |
|-------------------------|-------------------------------------------------------|
| **Summary**             | Projects, Features, Total items, Completion %, status breakdown |
| **Status Distribution** | New / In Progress / Done / Blocked counts and percentages |
| **Items by Type**       | User Story / Task / Bug / Test Case counts            |
| **Items by Priority**   | Critical / High / Medium / Low counts                 |

---

## API Reference

All endpoints are prefixed with `/api/`. Authentication is required — send `Authorization: Bearer <token>` header.

| Method             | Endpoint                    | Description                          |
|--------------------|-----------------------------|--------------------------------------|
| `POST`             | `/api/token/`               | Login — returns access + refresh JWT |
| `POST`             | `/api/token/refresh/`       | Refresh expired access token         |
| `POST`             | `/api/register/`            | Register new user                    |
| `GET`              | `/api/me/`                  | Current user info                    |
| `GET / POST`       | `/api/projects/`            | List / create projects               |
| `GET / POST`       | `/api/sprints/`             | List / create sprints                |
| `GET / POST`       | `/api/features/`            | List / create features               |
| `GET / POST`       | `/api/workitems/`           | List / create work items             |
| `GET/PATCH/DELETE` | `/api/workitems/{id}/`      | Retrieve / update / delete item      |
| `GET`              | `/api/auditlogs/`           | List audit log entries               |
| `GET / POST`       | `/api/comments/`            | List / create comments               |
| `GET`              | `/api/notifications/`       | List notifications for current user  |
| `GET`              | `/api/dashboard-stats/`     | KPI data for the dashboard           |

---

## Default Credentials

| Username | Password    | Role                            |
|----------|-------------|---------------------------------|
| `admin`  | `admin1234` | Superuser (Django Admin access) |
| `alice`  | `pass1234`  | Developer                       |
| `bob`    | `pass1234`  | Developer                       |
| `carol`  | `pass1234`  | Manager                         |

> These accounts are created by `seed.py`. If you skipped the seed step, create the admin manually:
> ```powershell
> python manage.py createsuperuser
> ```

---

## Re-seeding the Database

To fully reset and repopulate with sample data:

```powershell
# With venv active, from the project root:
del db.sqlite3
python manage.py migrate
python seed.py
```

---

## Work Item Reference

**Types:** `User Story`, `Task`, `Bug`, `Test Case`

**Statuses:** `New` → `In Progress` → `Done` / `Blocked`

**Priorities:** `Low`, `Medium`, `High`, `Critical`

---

## Notes

- `db.sqlite3` is the entire database — **back it up** before deleting or replacing it.
- The `venv/` folder is machine-specific. Never copy it between machines — always recreate it with `python -m venv venv`.
- The frontend automatically proxies all `/api/` requests to `http://127.0.0.1:8000` during development (configured in `vite.config.js`).
- JWT access tokens expire after **8 hours**. The app refreshes them automatically using the refresh token (valid for **1 day**).
