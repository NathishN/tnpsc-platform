# TNPSC Academy 🎓
### AI-Powered Bilingual TNPSC Examination Preparation Ecosystem
> **Learn Smart. Practice Daily. Achieve Your Government Job Dream.**  
> **புத்திசாலித்தனமாகப் படியுங்கள். தினமும் பயிற்சி செய்யுங்கள். அரசுப் பணி கனவை வெல்லுங்கள்.**

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI_0.115-009688.svg?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/Frontend-React_18_TypeScript-61DAFB.svg?style=flat&logo=react)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Bundler-Vite_5-646CFF.svg?style=flat&logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styles-Tailwind_CSS-38B2AC.svg?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Database](https://img.shields.io/badge/Database-PostgreSQL_%7C_SQLite-336791.svg?style=flat&logo=postgresql)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Tests](https://img.shields.io/badge/Tests-18%2F18%20Passing-brightgreen.svg)]()
[![PWA](https://img.shields.io/badge/PWA-Ready-orange.svg)]()

---

## 🌟 Executive Overview

**TNPSC Academy** is an enterprise-grade, production-ready, bilingual educational SaaS platform designed specifically for aspirants preparing for the **Tamil Nadu Public Service Commission (TNPSC)** examinations:
- **Primary Focus**: Group 4, Village Administrative Officer (VAO), Junior Assistant, Typist, and Steno-Typist.
- **Extensible Architecture**: Built-in dynamic database schema support for Group 1, Group 2, and Group 2A.

Unlike traditional static question portals, **TNPSC Academy** provides an end-to-end digital preparation ecosystem:
1. **Official Syllabus & Examination Management**: Version-controlled syllabus tracking for TNPSC Group 4 (Syllabus Code 496) organized across official 10 units.
2. **Authentic PYQ Management & Practice Zone**: 2011–2024 verified previous year questions with bilingual explanations and mandatory TNPSC Option E ("விடை தெரியவில்லை / Answer not known") support.
3. **Advanced CBT Mock Examination Engine**: 200 Questions / 300 Marks / 180 Minutes with 5-color question palette, dynamic custom mock test generator, real-time response persistence, and server-side anti-cheat grading with the official 40% (60 marks) General Tamil qualification rule.
4. **Intelligent Spaced Repetition (SuperMemo SM-2)**: Personalized revision engine with automated intervals (1, 3, 7, 15, 30+ days) and targeted revision quizzes.
5. **AI Study Mentor & Question Generator**: Dual-engine AI Tutor (Gemini & Groq with offline grounded fallback) and an authentic 5-option MCQ generator for teachers and students.
6. **Student Gamification & Community Leaderboard**: Experience points (XP), dynamic student leveling, achievement badge showcases, and statewide leaderboards.
7. **Digital LMS & Student Notes**: Chapter-wise digital reader with personal markdown notes, text highlighting, and one-click PDF export.
8. **Admin Verification Workflow**: Review and approve AI-generated and imported questions before publishing to the live question bank.
9. **Progressive Web App (PWA)**: Installable on Android, iOS, and desktop with service worker offline caching.

---

## 🏛️ System Architecture

```
                       BROWSER & MOBILE PWA CLIENT
         ┌────────────────────────────────────────────────────────┐
         │              React 18 + TypeScript + Vite              │
         │   Tailwind CSS  •  Lucide Icons  •  Recharts           │
         │   PWA Service Worker  •  Vite Vendor Chunk Splitting   │
         │   LanguageContext (EN ↔ TA) • AuthContext (JWT + SM)   │
         └───────────────────────────┬────────────────────────────┘
                                     │ REST API (JSON)
                                     ▼
                          FASTAPI APPLICATION (v1)
         ┌────────────────────────────────────────────────────────┐
         │ ┌──────────────────────┐    ┌────────────────────────┐ │
         │ │ JWT & Refresh Tokens │    │ CBT Examination Engine │ │
         │ │ (HS256 + Rotation)   │    │ (Server-Side Grading)  │ │
         │ └──────────────────────┘    └────────────────────────┘ │
         │ ┌──────────────────────┐    ┌────────────────────────┐ │
         │ │ SuperMemo SM-2 Engine│    │ AI Study Mentor (RAG)  │ │
         │ │ (Spaced Repetition)  │    │ & Question Generator   │ │
         │ └──────────────────────┘    └────────────────────────┘ │
         │ ┌──────────────────────┐    ┌────────────────────────┐ │
         │ │ Gamification & XP    │    │ Admin Verification &   │ │
         │ │ Leaderboard Engine   │    │ Audit Log System       │ │
         │ └──────────────────────┘    └────────────────────────┘ │
         └───────────────┬────────────────────────┬───────────────┘
                         │                        │
                         ▼                        ▼
             ┌────────────────────────┐ ┌──────────────────────┐
             │ SQLAlchemy 2.0 ORM     │ │ AI Provider Layer    │
             │ PostgreSQL / SQLite    │ │ Gemini API / Groq    │
             │ Auto-Migration Helper  │ │ (Grounded Fallback)  │
             └────────────────────────┘ └──────────────────────┘
```

---

## 📚 Official TNPSC Group 4 Examination Blueprint (Code 496)

The platform's exam engines, question banks, and mock tests strictly adhere to the official revised scheme:

| Section | Component | Questions | Marks | Duration | Official Marking & Qualifying Rules |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Part A** | **General Tamil Eligibility & Scoring Test**<br>*(கட்டாயத் தமிழ் மொழித் தகுதி மற்றும் மதிப்பீட்டுத் தேர்வு)* | **100** | **150** | \multirow{2}{*}{**3 Hours**<br>*(180 mins)*} | **Mandatory 40% (60/150 marks)** qualifying threshold. Evaluated first. Marks count toward statewide ranking. |
| **Part B** | **General Studies** (75 Qs) + **Aptitude & Mental Ability** (25 Qs) | **100** | **150** | | Evaluated only if candidate qualifies in Part A. |
| **Total** | **Combined Objective Paper (OMR / CBT)** | **200** | **300** | **180 Mins** | **No Negative Marking**. Shading Option (E) required for unattempted questions (0 marks). |

---

## 🗂️ Project Directory Layout

```
tnpsc-platform/
├── backend/
│   ├── app/
│   │   ├── api/             # REST API Endpoints
│   │   │   ├── auth.py          # JWT, Refresh Tokens & Profiles
│   │   │   ├── syllabus.py      # Syllabus Units, Subjects, Topics
│   │   │   ├── mock_tests.py    # CBT Engine, Custom Mock, Comparison
│   │   │   ├── revision.py      # SuperMemo SM-2 Spaced Repetition
│   │   │   ├── gamification.py  # XP, Levels, Badges, Leaderboard
│   │   │   ├── notes.py         # Student Chapter Notes
│   │   │   ├── ai.py            # AI Tutor, MCQ Generator, Recommendations
│   │   │   ├── questions.py     # Practice Zone, Bookmarks, Reporting
│   │   │   ├── pyq.py           # Previous Year Questions Filter
│   │   │   ├── current_affairs.py# Bilingual News & Daily Quizzes
│   │   │   ├── admin.py         # Admin Stats, Approval & Audit Logs
│   │   │   └── deps.py          # FastAPI Auth & RBAC Dependencies
│   │   ├── core/            # Security, Settings & DB Migrations
│   │   │   ├── config.py        # Pydantic Settings
│   │   │   ├── database.py      # SQLAlchemy Engine & Session
│   │   │   ├── security.py      # Bcrypt & JWT Generator
│   │   │   └── migrate.py       # Non-destructive DB Schema Migration
│   │   ├── data/            # Official Seed Data (Code 496 & Questions)
│   │   │   └── seed.py
│   │   ├── models/          # Declarative SQLAlchemy 2.0 Models
│   │   │   └── models.py
│   │   ├── schemas/         # Pydantic v2 Validation Schemas
│   │   │   └── schemas.py
│   │   ├── services/        # Business Logic Services
│   │   │   ├── exam_service.py  # Grading, Custom Mock & Cutoffs
│   │   │   └── ai_service.py    # RAG, LLM Integration & Recommendations
│   │   └── main.py          # Application Lifespan & Dual Routing
│   ├── tests/               # Pytest Test Suite
│   │   └── test_api.py      # 18 Comprehensive Integration Tests
│   ├── requirements.txt     # Python Dependencies
│   └── Dockerfile           # Backend Container
├── frontend/
│   ├── public/              # Static Assets & PWA Manifest
│   │   ├── manifest.json    # Progressive Web App Configuration
│   │   ├── sw.js            # Offline Service Worker
│   │   └── favicon.svg      # Platform Emblem
│   ├── src/
│   │   ├── components/      # UI Components (Navbar, Sidebar, Timer)
│   │   ├── context/         # AuthContext & LanguageContext
│   │   ├── layouts/         # StudentLayout & AdminLayout
│   │   ├── pages/           # Application Views
│   │   │   ├── ExamEnginePage.tsx     # Full 200Q CBT Exam Simulator
│   │   │   ├── MockTestsPage.tsx      # Mock Tests & Custom Generator
│   │   │   ├── RevisionPage.tsx       # SM-2 Spaced Repetition Dashboard
│   │   │   ├── LeaderboardPage.tsx    # Gamification & Badges
│   │   │   ├── StudyMaterialsPage.tsx # Digital Reader & Notes
│   │   │   ├── PracticeZonePage.tsx   # Instant Feedback Practice
│   │   │   ├── PYQPage.tsx            # Filterable PYQs
│   │   │   ├── AITutorPage.tsx        # Bilingual AI Mentor
│   │   │   ├── AnalyticsPage.tsx      # Performance Graphs & Insights
│   │   │   └── admin/                 # Admin Verification & Management
│   │   ├── services/        # API Client Service (`api.ts`)
│   │   └── types/           # Full TypeScript Interfaces
│   ├── vite.config.ts       # Vendor Chunk Splitting Configuration
│   ├── package.json         # Frontend Dependencies
│   └── Dockerfile           # Multi-stage Nginx Container
├── docker-compose.yml       # Production Orchestration
├── PROJECT_AUDIT.md         # Full Codebase Audit
├── IMPLEMENTATION_ROADMAP.md# Priority Implementation Roadmap
├── DATABASE_SCHEMA.md       # Comprehensive Database Schema Documentation
├── API_DOCUMENTATION.md     # Complete REST API Reference
├── SECURITY.md              # Security Architecture & Policies
├── DEPLOYMENT.md            # Production Deployment & Backup Guide
└── CHANGELOG.md             # Version History & Upgrade Log
```

---

## ⚡ Quick Start (Local Development)

### Prerequisites
- Python 3.11+
- Node.js 18+ & npm
- Git

### 1. Backend Setup
```bash
cd backend

# Create and activate virtual environment
python -m venv venv
# Windows:
.\venv\Scripts\Activate.ps1
# Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations and seed official Group 4 syllabus and questions
python -c "from app.core.database import init_db; init_db()"
python -m app.data.seed

# Launch FastAPI development server
uvicorn app.main:app --reload --port 8000
```
Backend API will be running at `http://localhost:8000`. Interactive docs at `http://localhost:8000/docs`.

### 2. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
Frontend will be running at `http://localhost:5173`.

---

## 🔑 Demo Access Credentials

The database seeder automatically creates pre-configured accounts:

| Role | Email | Password | Access Privileges |
|---|---|---|---|
| **Aspirant / Student** | `aspirant@tnpscacademy.in` | `Aspirant@2026` | Full access to CBT exams, practice zone, revision engine, AI mentor, notes, and leaderboard. |
| **Administrator** | `admin@tnpscacademy.in` | `Admin@2026` | Full administrative access to question verification, mock test creation, student accounts, and audit logs. |

*(Instant one-click demo login buttons are also available on the Login screen).*

---

## 🧪 Testing & Verification

### Running Backend Automated Tests
Execute the comprehensive integration test suite via Pytest:
```bash
cd backend
$env:PYTHONPATH="."
pytest
```
*Current Suite Status*: **18 passed, 0 failed** in 3.5s.

### Running Frontend Production Build & TypeScript Verification
```bash
cd frontend
npm run build
```
*Current Build Status*: **0 errors, cleanly bundled with vendor chunk splitting**.

---

## 🐳 Docker Deployment

To launch the full production stack (PostgreSQL + FastAPI + Nginx React Frontend):
```bash
# Copy example environment configuration
cp .env.example .env

# Launch containers
docker compose up -d --build
```
Access the application at `http://localhost:3000`.

---

## 📖 Additional Documentation

- [Project Audit (PROJECT_AUDIT.md)](file:///d:/tnpsc-platform/PROJECT_AUDIT.md)
- [Implementation Roadmap (IMPLEMENTATION_ROADMAP.md)](file:///d:/tnpsc-platform/IMPLEMENTATION_ROADMAP.md)
- [Database Schema Documentation (DATABASE_SCHEMA.md)](file:///d:/tnpsc-platform/DATABASE_SCHEMA.md)
- [REST API Reference (API_DOCUMENTATION.md)](file:///d:/tnpsc-platform/API_DOCUMENTATION.md)
- [Security Architecture & Policies (SECURITY.md)](file:///d:/tnpsc-platform/SECURITY.md)
- [Production Deployment & Disaster Recovery (DEPLOYMENT.md)](file:///d:/tnpsc-platform/DEPLOYMENT.md)
- [Changelog & Version History (CHANGELOG.md)](file:///d:/tnpsc-platform/CHANGELOG.md)

---

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
