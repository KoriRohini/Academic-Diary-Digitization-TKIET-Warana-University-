<div align="center">

<img src="frontend/public/warana-logo.jpg" alt="Warana University" height="90" />

# Ledger — Academic Diary Digitization System

**An online, role-based Academic Diary that replaces the handwritten faculty diary with structured, searchable and auditable records.**

*TKIET, Warananagar · Department of Computer Applications · SY MCA Major Project 2026–27*

<br/>

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0-D71F00?style=for-the-badge&logo=sqlalchemy&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

![Status](https://img.shields.io/badge/status-in%20development-orange?style=flat-square)
![Academic Project](https://img.shields.io/badge/type-academic%20project-2D5F45?style=flat-square)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)

</div>

---

## Table of Contents

- [The Problem](#the-problem)
- [The Solution](#the-solution)
- [Key Features](#key-features)
- [Who Uses It](#who-uses-it)
- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Overview](#api-overview)
- [Security](#security)
- [Project Status & Roadmap](#project-status--roadmap)
- [Screenshots](#screenshots)
- [Team](#team)
- [License](#license)

---

## The Problem

Every faculty member at TKIET keeps a printed **Academic Diary** each term. It is the primary evidence of teaching delivery and is reviewed in internal audits and during **NBA / NAAC** accreditation visits. Because it is handwritten:

| Pain point | Impact |
|---|---|
| Data is scattered over many handwritten pages per faculty per term | Finding last year's attendance for one course means manual page-by-page search |
| No aggregated view for HOD or Dean | Pending lesson plans and low attendance are discovered at audit time, not while the term is running |
| Physical diaries can be lost, damaged or filled inconsistently | No backup, no continuity |
| Percentages, defaulter lists and CO–PO strengths are tallied by hand | Error-prone and slow |
| Signed entries can be overwritten | No audit trail, weak accreditation evidence |

Existing tools only partly help: the Faculty e-Course Book (Walchand Institute, Solapur) is document-based, the Moodle Attendance plugin covers attendance only, and commercial Academic ERPs are proprietary and do not follow a specific institute's diary layout. **No single system keeps lesson plans, attendance, laboratory, project and CO–PO records in one relational database, alerts the HOD automatically, and maintains a timestamped audit trail.** This project fills that gap.

## The Solution

**Ledger** digitizes the entire 34-page paper diary into database-backed forms that **keep the layout faculty already know**, then adds what paper cannot: automatic calculation, role-based dashboards, alerts, reports and an audit trail.

| Aspect | Physical diary | Ledger |
|---|---|---|
| Retrieval | Manual page search | Search and filter by faculty, course, year |
| Aggregation | None across faculty | Dashboards for HOD and Dean |
| Calculations | Tallied by hand | Automatic percentage, defaulters, pending lectures |
| Safety | Can be lost or damaged | Central database with access control |
| Audit | Overwriting is untraceable | Audit log and sign-off timestamps |
| Reports | Manual compilation | Generated PDF / Excel / CSV reports |

## Key Features

- **Role-based login** for Faculty, HOD, Dean Academic / Principal and Admin (self-registration limited to Faculty)
- **Faculty dashboard** — today's timetable, pending lesson plans, attendance to mark, upcoming project meetings
- **Timetable & semester planner** — weekly Hours × Mon–Sat grid and academic calendar
- **Lesson plan & course delivery** — lecture-wise plan with teaching method/aid, planned vs conducted dates, digital sign-off, content beyond syllabus, Course Outcomes, CO–PO/PSO matrix, result analysis
- **Attendance register** — click-to-toggle P / A grid, auto percentage, **defaulter detection (< 75 %)**, per-student remarks, CSV export
- **Laboratory records** — experiment-wise and batch-wise plan, practical attendance, performance and journal marks
- **Projects, seminars & activities** — project roster, meeting log with sign-offs, seminars, research papers, achievements
- **HOD / Dean monitoring** — department totals, faculty-wise performance, alerts, read-only drill-down, audit comments, meeting scheduler
- **Reports** — lesson plan, attendance, course completion, laboratory, project progress and the full diary as an audit booklet
- **Audit trail** — who changed which signed entry, and when

## Who Uses It

| Role | Access | Main functionality |
|---|---|---|
| **Faculty** | Own courses and records (read / write) | Lesson plans, attendance, lab records, project meetings, seminars, own dashboard and reports |
| **HOD** | Own department (read-only drill-down) | Department dashboard, alerts, faculty-wise performance, audit comments |
| **Dean / Principal** | Institute-wide (read) | Cross-department reports, calendar compliance, audit comments |
| **Admin** | Setup and users | Create accounts, academic year, courses, class/batch, calendar, faculty–course allocation |

## System Architecture

A three-tier client–server system. The browser talks to the server only through REST APIs, sending a JWT with every request.

```mermaid
flowchart LR
    subgraph Client["Presentation tier"]
        UI["React + TypeScript SPA<br/>(Vite)"]
    end

    subgraph Server["Application tier — FastAPI"]
        direction TB
        CORS["CORS middleware"] --> AUTH["JWT auth + role check"]
        AUTH --> API["REST routers"]
        API --> VAL["Pydantic validation"]
        VAL --> ORM["SQLAlchemy ORM"]
    end

    DB[("Data tier<br/>SQLite (dev) · PostgreSQL (planned)")]

    UI -- "REST / JSON + Bearer token" --> CORS
    ORM --> DB
```

## Tech Stack

<div align="center">

<img src="https://skillicons.dev/icons?i=react,ts,vite,html,css,py,fastapi,sqlite,postgres,git,vscode,npm&perline=12" alt="Tech stack icons" />

</div>

| Layer | Technology | Why |
|---|---|---|
| **Frontend** | React, TypeScript, Vite, CSS | Data-entry-heavy screens need reusable stateful components; TypeScript catches data-shape errors early; Vite gives fast start-up |
| **Backend** | Python 3, FastAPI, Uvicorn, Pydantic | Quick to build, built-in validation, automatic Swagger docs |
| **ORM / Database** | SQLAlchemy, SQLite (dev), PostgreSQL (production, planned) | One model works with both databases |
| **Security** | JWT (python-jose), passlib + bcrypt, role-check dependency, CORS | Stateless auth for a SPA; hashed passwords; roles enforced at the API |
| **Reports** | CSV today; ReportLab / openpyxl planned | PDF and Excel export of reports and the full diary |
| **Tooling** | VS Code, Git, npm, pip / venv, Swagger UI, Alembic (planned) | Development, API testing, migrations |

Everything is open source — no licence cost for the institute.

## Project Structure

```text
academic-diary/
├── frontend/                       # React + TypeScript (Vite)
│   ├── public/
│   │   └── warana-logo.jpg
│   └── src/
│       ├── App.tsx                 # role-aware shell + tab navigation
│       ├── components/
│       │   ├── Sidebar.tsx         # role-based navigation
│       │   └── Header.tsx
│       └── pages/
│           ├── Login.tsx
│           ├── Dashboard.tsx
│           ├── Timetable.tsx
│           ├── LessonPlan.tsx
│           ├── Attendance.tsx
│           ├── Laboratory.tsx
│           ├── Projects.tsx
│           ├── HodDashboard.tsx
│           └── Reports.tsx
│
└── backend/                        # FastAPI
    ├── requirements.txt
    ├── .env.example
    └── app/
        ├── main.py                 # app, CORS, startup + seed
        ├── seed.py                 # demo data
        ├── core/                   # config, security (JWT, bcrypt), constants
        ├── db/                     # engine, session, Base
        ├── models/                 # SQLAlchemy models
        └── api/
            ├── deps.py             # current user + role guards
            └── v1/
                ├── router.py
                ├── helpers.py      # shared % / defaulter logic
                └── endpoints/      # auth, dashboard, timetable, lesson_plans,
                                    # attendance, lab, projects, hod, reports
```

## Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.11+
- Git

### 1. Clone

```bash
git clone https://github.com/<your-username>/academic-diary.git
cd academic-diary
```

### 2. Backend

<details open>
<summary><b>Windows (PowerShell)</b></summary>

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```
</details>

<details>
<summary><b>macOS / Linux</b></summary>

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```
</details>

The API runs at **http://localhost:8000** — interactive docs at **http://localhost:8000/docs**.
Demo data is seeded automatically on the first start.

> **Changed the models?** SQLite tables are created once and not altered afterwards. During development, delete `academic_diary.db` and restart to recreate it. Alembic migrations are planned before deployment.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at **http://localhost:5173** (already allowed by the backend's CORS settings).

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Faculty | `patil.sb@tkietwarana.ac.in` | `password123` |
| HOD | `hod.mca@tkietwarana.ac.in` | `password123` |
| Dean | `dean.academics@tkietwarana.ac.in` | `password123` |

> These are seeded **demo** credentials. Change `SECRET_KEY` in `.env` and remove the seed before any real deployment.

### Environment variables (`backend/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `PROJECT_NAME` | `Ledger Academic Diary API` | API title |
| `SECRET_KEY` | `dev-secret-change-me` | JWT signing key — **change in production** |
| `DATABASE_URL` | `sqlite:///./academic_diary.db` | Switch to a PostgreSQL URL for production |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `720` | Token lifetime |

## API Overview

All routes are under `/api/v1`. Full interactive documentation is generated at `/docs`.

| Area | Endpoints |
|---|---|
| **Auth** | `POST /auth/login`, `GET /auth/me` |
| **Dashboard** | `GET /dashboard/stats`, `/dashboard/alerts`, `/dashboard/today` |
| **Timetable** | `GET /timetable`, `PUT /timetable/slot`, `DELETE /timetable/slot` |
| **Lesson plan** | `GET / POST /lesson-plans`, `PATCH /lesson-plans/{id}`, `POST /lesson-plans/{id}/toggle-sign` |
| **Attendance** | `GET /attendance`, `POST /attendance/sessions`, `PUT /attendance/cell`, `GET /attendance/export.csv` |
| **Laboratory** | `GET /lab`, `PATCH /lab/experiments/{id}`, `PATCH /lab/marks/{roll_no}` |
| **Projects** | `GET /projects`, `POST /projects/{code}/logs` |
| **HOD / Dean** | `GET /hod/departments`, `GET / POST /hod/meetings` |
| **Reports** | `GET /reports`, `GET /reports/{id}/csv` |

## Security

- **JWT** bearer authentication; the role travels with the account and is verified at login
- **Role-based access control** enforced at the API: faculty edit only their own records; HOD and Dean are read-only on faculty data
- Passwords stored only as **bcrypt** hashes
- Self-registration always creates the **Faculty** role
- Signed entries are tracked through sign-off timestamps and an audit log

## Project Status & Roadmap

> Ledger is an **academic project under active development.**

**Completed**
- [x] Requirements (PRD), study of existing systems, system design (architecture, use case, ER and activity diagrams)
- [x] Relational data model (SQLAlchemy)
- [x] JWT authentication with role-verified login
- [x] Lesson plan API
- [x] Frontend screens: Login, Dashboard, Timetable, Lesson Plan, Attendance, Laboratory, Projects, HOD Dashboard, Reports

**In progress / next**
- [ ] Faculty registration page with validation
- [ ] Route protection and JWT session handling in the frontend
- [ ] Connect the UI screens to the backend APIs (replace sample data)

**Planned**
- [ ] CO, CO–PO matrix and result analysis completion
- [ ] PDF / Excel report generation
- [ ] Audit-trail views for HOD and Dean
- [ ] PostgreSQL migration with Alembic
- [ ] Automated tests and deployment

**Future scope:** student-facing module and mobile app, ERP / examination-system integration, biometric / RFID attendance hooks, offline-first attendance entry, automatic reminders, CO-attainment analytics.

## Screenshots

> Add screenshots to `docs/screenshots/` and reference them here.

| Login | Faculty Dashboard |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Attendance Register | HOD Oversight |
|---|---|
| ![Attendance](docs/screenshots/attendance.png) | ![HOD](docs/screenshots/hod.png) |

## Team

**SY MCA — Major Project, Academic Year 2026–27**
Department of Computer Applications, Tatyasaheb Kore Institute of Engineering & Technology (An Autonomous Institute), Warananagar

| Name | Roll No. |
|---|---|
| Shweta Sachin Koik | 136 |
| Rohini Kalappa Kori | 141 |
| Mrunal Umesh Magar | 149 |
| Sanika Jotiram Mane | 155 |

**Guide:** Prof. Omkar Pethkar

## License

This is an academic project. Add a `LICENSE` file (for example MIT) before making the repository public for reuse.

---

<div align="center">
<sub>Built for TKIET, Warananagar — from handwritten diary to structured, auditable records.</sub>
</div>
