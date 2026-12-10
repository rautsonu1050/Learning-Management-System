# EduLearn – Learning Management System (LMS)

A modern, responsive SaaS Learning Management System built with **React 19**, **Vite**, **Tailwind CSS v4**, **React Router**, **React Hook Form**, **Recharts**, and **Lucide React**.

---

## Features

### Instructor Studio
- **Dashboard Overview:** KPI cards (Total Courses, Students, Enrollments, Average Rating), Student Enrollment trend chart (`6M` / `12M` + accessible Table view), Course Performance chart, Popular Courses, Recent Enrollments, and Quick Actions.
- **Course & Curriculum Management:** Create, edit, search, filter, sort, and delete courses; organize modules, upload/preview lesson videos, and attach learning resources.
- **Assessments & Grading:** Build multi-question quizzes with passing thresholds and time limits; review and grade student assignment submissions.
- **Student Monitoring & Operations:** Inspect student rosters and individual progress profiles, track revenue & category analytics, reply to course reviews, respond to student messages, and configure instructor settings.

### Student Learning Portal
- **Dashboard & Catalog:** Personalized learning overview, catalog search with category/level filters, sorting, pagination, and one-click enrollment.
- **Interactive Learning:** Video lesson player with module syllabus navigation, lesson completion tracking, downloadable resource indicators, and live progress bars.
- **Quizzes & Progress Analytics:** Interactive multiple-choice quizzes, instant score calculation, detailed answer explanations, and overall progress breakdown charts.

---

## Tech Stack

- **Frontend:** React 19, Vite, React Router DOM
- **Styling & Design System:** Tailwind CSS v4 (`@theme`), centralized CSS variables, `Plus Jakarta Sans` typography
- **Forms & Validation:** React Hook Form
- **Icons & Charts:** Lucide React, Recharts
- **Testing:** Vitest, React Testing Library, Playwright

---

## Demo Mode Credentials

By default, `.env` runs with `VITE_USE_MOCK_DATA=true` using seeded data and `localStorage` persistence:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Instructor** | `instructor@edulearn.com` | `Password@123` |
| **Student** | `student@edulearn.com` | `Password@123` |

*(You can also register new Instructor or Student accounts on `/register`.)*

---

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

3. **Build for production**
   ```bash
   npm run build
   npm run preview
   ```

---

## Running Tests

- **Unit, Component & Integration Tests (Vitest + React Testing Library)**
  ```bash
  npm run test:run
  ```

- **End-to-End Tests (Playwright — Desktop & 375px Mobile)**
  ```bash
  npx playwright install chromium
  npm run test:e2e
  ```

---

## Connecting a Node.js + Express + MongoDB Backend

Service modules in `src/services/` (`authService.js`, `courseService.js`, `studentService.js`, `analyticsService.js`, `quizService.js`) isolate all data access. To connect a live API:

1. Update `.env`:
   ```env
   VITE_USE_MOCK_DATA=false
   VITE_API_BASE_URL=http://localhost:5000/api
   ```
2. Implement the matching REST endpoints (`/auth/*`, `/courses/*`, `/enrollments`, `/students`, `/analytics/instructor`) on your Express + MongoDB server.