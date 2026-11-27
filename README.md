# QuizMaster

QuizMaster is a full-stack quiz platform built with React, TypeScript, Express, and MongoDB. Quiz answers are scored by the API; answer keys and explanations are withheld from question requests until a submission has been accepted.

## Features

- Email/password registration and login, bcrypt password hashing, signed JWT in an HTTP-only cookie, protected API routes, and rate-limited authentication endpoints.
- Eight quiz categories with Easy, Moderate, and Difficult quizzes. Each seeded quiz contains ten multiple-choice questions.
- Timed quiz sessions with question navigation, secure server-side scoring, answer explanations, and saved results.
- Private dashboard, profile, performance summaries, and quiz history.
- Responsive interface, accessible controls, loading/empty/error states, and a results review.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB Atlas cluster (or a compatible MongoDB deployment)

## Setup

1. Install root and workspace dependencies:

   ```sh
   npm install
   npm --prefix backend install
   npm --prefix frontend install
   ```

2. Copy `backend/.env.example` to `backend/.env`. Set `MONGODB_URI` to your MongoDB connection string and replace `JWT_SECRET` with a random value of at least 32 characters. The database is configured as `quizmaster_db`.

3. Optionally copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL` if the API is not at `http://localhost:4000/api`.

4. Seed the quiz library:

   ```sh
   npm run seed
   ```

5. Start the frontend and backend together:

   ```sh
   npm run dev
   ```

   Open `http://localhost:5173`. The API listens on `http://localhost:4000`.

6. Create a production build:

   ```sh
   npm run build
   ```

   Start the compiled API with `npm --prefix backend start`; serve the compiled frontend in `frontend/dist` from a static host. Set `CLIENT_ORIGIN` to the deployed frontend origin and use HTTPS in production.

## Deploying the API to Render and frontend to Vercel

The root `render.yaml` defines a free Render web service rooted at `backend`, with production build and start commands, a health check, the Vercel CORS origin, and a generated JWT secret.

1. In Render, create a Blueprint from this repository and provide `MONGODB_URI` when prompted. Use a rotated Atlas credential; do not reuse a URI whose password has been shared publicly.
2. Wait for the Render service health check at `/api/health` to pass, then copy the service URL.
3. In the Vercel project settings, add `VITE_API_URL` with the value `https://<your-render-service>.onrender.com/api` for Production, then redeploy the frontend. Vite embeds this value at build time.
4. The frontend uses `http://localhost:4000/api` only in development. A production build without `VITE_API_URL` shows a configuration error instead of sending API requests to the visitor's localhost.

Production authentication uses an HttpOnly, Secure, `SameSite=None` cookie so the Vercel frontend can send credentials to the Render API. Local development keeps `SameSite=Lax`.

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/quizzes`, `GET /api/quizzes/categories`, `GET /api/quizzes/:id`, `GET /api/quizzes/:id/questions`, `POST /api/quizzes/:id/submit`
- `GET /api/results/my-results`, `GET /api/results/:id`
- `GET /api/users/profile`, `PUT /api/users/profile`, `GET /api/users/dashboard-stats`

Quiz question retrieval and result/profile endpoints require authentication. The submission API validates the quiz's question IDs and computes the result from database-held answers; client-submitted scores are not accepted. Result lookups are scoped to the authenticated user.

## Configuration and security notes

- The API validates its required environment variables at startup. Never commit `.env` files.
- The API uses an HTTP-only, same-site cookie; in production it marks the cookie secure. Configure the frontend and backend on compatible HTTPS origins.
- `CLIENT_ORIGIN` must exactly match the frontend origin. The API does not expose MongoDB connection details to the browser.
