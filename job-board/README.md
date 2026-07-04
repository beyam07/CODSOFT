# JobBoard

A simple, clean job board where employers can post jobs and job seekers can search & apply.

**Stack:** React + Vite + Tailwind CSS (frontend), Node.js + Express (backend), MongoDB (database).

## Features

- Home page with welcome banner + featured jobs
- Job listings page with search & filters (keyword, location, job type) + pagination
- Job detail page
- Employer dashboard: post/edit/delete jobs, view & manage applicants, edit company profile
- Candidate dashboard: edit profile (skills, headline), track application statuses
- Job application form with resume upload (PDF/DOC/DOCX)
- Email notifications on application submission and status updates (logs to console if SMTP isn't configured)
- JWT-based authentication, password hashing with bcrypt
- Mobile responsive (Tailwind)

## Project Structure

```
job-board/
  backend/     Express API + MongoDB models
  frontend/    React + Tailwind app
```

## Prerequisites

- Node.js 18+
- A MongoDB database (local install, or a free cluster from MongoDB Atlas)

## 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
- `MONGO_URI` — your MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/jobboard`)
- `JWT_SECRET` — any long random string
- `SMTP_*` — optional. If left blank, emails are just logged to the console instead of sent.

Start the server:

```bash
npm run dev      # with nodemon (auto-restart)
# or
npm start
```

The API runs on `http://localhost:5000` by default. Uploaded resumes are served from `http://localhost:5000/uploads/resumes/...`.

## 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app runs on `http://localhost:5173` by default and talks to the API at the URL set in `VITE_API_URL`.

## 3. Try it out

1. Register an **Employer** account, post a job (check "Feature this job" to have it show on the homepage).
2. Register a **Candidate** account (or open an incognito window), browse jobs, and apply with a resume.
3. Log back in as the employer to view applicants and update their status — the candidate gets an email (or console log) notification.

## Notes on production readiness

This project is intentionally kept simple and easy to read. Before deploying for real use, you'd want to add: rate limiting, input validation/sanitization libraries, refresh tokens, resume storage on cloud storage (S3) instead of local disk, pagination on the applicant list, and tests.
