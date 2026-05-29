# AI-Powered Resume Builder

A full-stack resume builder that lets users register, create and edit resumes, switch between templates, generate AI-powered content, preview changes live, and export the final result as a PDF.

## Tech Stack

- Frontend: React.js, Tailwind CSS, React Router, html2pdf.js
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Authentication: JWT
- AI: Gemini API with a local fallback when no API key is configured

## Features

- User registration and login
- JWT-protected dashboard and resume routes
- Resume CRUD: create, edit, delete, list
- Personal info, education, skills, projects, experience, and certifications
- Three resume templates
- Live preview while editing
- AI summary, objective, project improvement, and skill suggestions
- Dark mode
- Profile photo upload
- PDF export with A4 formatting
- Responsive layout for mobile, tablet, and desktop

## Project Structure

```text
resume-builder/
├── client/
│   ├── src/
│   ├── components/
│   ├── pages/
│   ├── context/
│   └── services/
├── server/
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   └── config/
├── .env.example
└── package.json
```

## Setup

1. Install dependencies from the repo root:

```bash
npm install
npm install --workspace server
npm install --workspace client
```

2. Create environment variables.

Copy `.env.example` to `.env` and fill in the values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/resume_builder
JWT_SECRET=replace_with_a_secure_secret
GEMINI_API_KEY=your_gemini_api_key
VITE_API_BASE_URL=http://localhost:5000/api
```

If you prefer app-specific env files, use:

- `server/.env.example` for the backend
- `client/.env.example` for the frontend

3. Start MongoDB locally or use MongoDB Atlas.

4. Run the app in development mode:

```bash
npm run dev
```

- Client: Vite dev server
- Server: Express API on port 5000 by default

5. Optional demo seed:

```bash
npm run seed --workspace server
```

This creates a demo user and a starter resume you can use for the Loom walkthrough.

## Continuous Integration

This repository includes a GitHub Actions workflow that builds the frontend on push and pull requests to `main`.

The workflow file is at `.github/workflows/ci.yml` and runs `npm ci` and `npm run build` in the `client/` workspace.

## Quick Deploy (Vercel)

1. Create a Vercel project and point it to this repository.
2. Set the following environment variables in Vercel:
	- `MONGO_URI` (if using serverless functions or a separate backend service)
	- `JWT_SECRET`
	- `GEMINI_API_KEY` (optional)
	- `VITE_API_BASE_URL` -> your backend URL
3. Use the `client` folder as the build output and the default Vite build command `npm run build`.

If you'd like, I can add a basic `vercel.json` or GitHub Action to deploy on push as well.

## Backend API

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Resume

- `GET /api/resume`
- `POST /api/resume`
- `GET /api/resume/:id`
- `PUT /api/resume/:id`
- `DELETE /api/resume/:id`

### AI

- `POST /api/ai/summary`
- `POST /api/ai/objective`
- `POST /api/ai/improve-project`
- `POST /api/ai/suggest-skills`

## Deployment Notes

### Backend

- Set `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, and `PORT` in your hosting environment.
- Deploy the `server/` app to Render, Railway, Fly.io, or similar.

### Frontend

- Set `VITE_API_BASE_URL` to your deployed backend API URL.
- Deploy the `client/` app to Vercel, Netlify, or Cloudflare Pages.

## Loom Demo Flow

1. Introduce yourself and the problem the project solves.
2. Log in or register.
3. Create a resume.
4. Fill in personal, education, skills, and project data.
5. Generate AI summary and objective.
6. Switch templates.
7. Download the PDF.
8. Show the code structure and close with the GitHub repo.

## Notes

- Gemini falls back to safe placeholder text if `GEMINI_API_KEY` is missing.
- The UI is responsive and supports dark mode.
- The app is organized as a monorepo for easier local development.
