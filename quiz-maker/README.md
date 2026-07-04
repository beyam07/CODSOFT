# QuizMaker

A simple, clean online quiz platform where users can create quizzes and take quizzes made by others, with instant scoring.

**Stack:** React + Vite + Tailwind CSS (frontend), Node.js + Express (backend), MongoDB (database).

## Features

- Home page with welcome message and "Create Quiz" / "Take Quiz" options
- Quiz creation: dynamic form to add questions, multiple-choice options (2–6 each), and mark the correct answer
- Quiz taking: one question at a time with a progress bar, previous/next navigation
- Quiz results: instant score + a full review showing which answers were right/wrong and what the correct answer was
- Quiz listing page with search by title/category + pagination
- User registration & login (JWT-based), so each user has their own dashboard
- Dashboard: quizzes you've created (with delete) and a history of quizzes you've taken with your scores
- Mobile responsive (Tailwind)

## Project Structure

```
quiz-maker/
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
- `MONGO_URI` — your MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/quizmaker`)
- `JWT_SECRET` — any long random string

Start the server:

```bash
npm run dev      # with nodemon (auto-restart)
# or
npm start
```

The API runs on `http://localhost:5000` by default.

## 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app runs on `http://localhost:5173` by default and talks to the API at the URL set in `VITE_API_URL`.

## 3. Try it out

1. Register an account.
2. Click "Create a Quiz" and build one with a few questions and multiple-choice options.
3. Go to "Browse Quizzes", open your quiz, click "Start Quiz", answer each question, and submit to see your instant score and a full answer review.
4. Check "My Dashboard" to see all quizzes you've created and every quiz you've taken with your score.

## How correct answers stay hidden while taking a quiz

The `GET /api/quizzes/:id` endpoint strips out `correctOptionIndex` from the response unless the requester is the quiz's creator, so answers can't be seen by inspecting network requests while taking someone else's quiz. Scoring happens entirely on the server in `POST /api/quizzes/:id/submit`.

## Notes on production readiness

This project is intentionally kept simple and easy to read. Before deploying for real use, you'd want to add: rate limiting, stronger input validation/sanitization, refresh tokens, a time limit per quiz/question, and tests.
