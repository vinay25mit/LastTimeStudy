# BPSC Daily MCQ

A React + Express app for BPSC/UPSC-style daily MCQ practice. It includes quiz generation, current-affairs feeds, job updates, an admin question-bank panel, and optional GitHub sync for saved questions.

## Tech Stack

- React 19
- Vite 7
- Express 5
- RSS Parser
- Render deployment support through `render.yaml`

## Run Locally

Install dependencies:

```bash
npm install
```

Start the local development app:

```bash
npm run dev
```

This runs both services:

- Frontend: Vite dev server, usually `http://localhost:5173`
- Backend API: Express server on `http://localhost:5000`

The frontend uses relative API paths by default, so local development works without setting `VITE_API_BASE` when both commands are started through `npm run dev`.

## Run Local Production Build

Build the frontend:

```bash
npm run build
```

Start the Express server:

```bash
npm start
```

Open:

```text
http://localhost:5000
```

In production mode, Express serves the built `dist` folder and API routes from the same server.

## Deploy And Run On Render

This repository includes `render.yaml`, so Render can deploy it as a Blueprint.

### Option 1: Blueprint Deploy

1. Push the repository to GitHub.
2. Open Render Dashboard.
3. Choose **New +** -> **Blueprint**.
4. Select this repository.
5. Render will read `render.yaml` and create the web service.
6. Add the secret value for `GITHUB_TOKEN` if GitHub question-bank sync is needed.
7. Deploy the service.

### Option 2: Manual Render Web Service

Use these settings:

```text
Runtime: Node
Build Command: npm ci && npm run build
Start Command: npm start
Health Check Path: /api/health
```

Render automatically provides `PORT`, so do not hard-code a port in the dashboard.

After deployment, open your Render URL:

```text
https://your-service-name.onrender.com
```

Check API health:

```text
https://your-service-name.onrender.com/api/health
```

## Environment Variables

The main variables are:

```text
NODE_ENV=production
DATA_DIR=/var/data
ADMIN_EMAIL=admin@123
ADMIN_PASSWORD=1234567
GITHUB_REPO=vinay25mit/LastTimeStudy
GITHUB_BRANCH=daily-mcq
GITHUB_TOKEN=your_github_token
```

Notes:

- `ADMIN_EMAIL` and `ADMIN_PASSWORD` control access to admin question-bank actions.
- `DATA_DIR` controls where question-bank files are stored.
- On Render, `DATA_DIR=/var/data` works with the persistent disk configured in `render.yaml`.
- `GITHUB_TOKEN` is optional, but required for syncing admin question-bank changes back to GitHub.
- Keep `GITHUB_TOKEN` secret. Do not commit it to the repository.

## Persistent Data

Question-bank data is stored in:

```text
data/question-bank.json
data/question-bank/
```

On Render, the app uses the persistent disk mounted at:

```text
/var/data
```

If the persistent disk is not available, the server falls back to a temporary directory. Temporary storage may be lost after redeploys or restarts, so keep the Render disk enabled for production.

## Admin Access

Default admin credentials from `render.yaml`:

```text
Email: admin@123
Password: 1234567
```

For a real deployment, update these values in Render environment variables.

Admin-only actions include:

- Add or update question-bank items
- Import questions
- Sync question-bank data to GitHub

## Important API Routes

```text
GET  /api/health
GET  /api/subjects
GET  /api/current-affairs?limit=16
GET  /api/jobs?limit=12&q=keyword
GET  /api/question-bank
POST /api/quiz
POST /api/admin/login
POST /api/question-bank
POST /api/question-bank/import
POST /api/question-bank/github-sync
```

## Useful Scripts

```bash
npm run dev      # Run frontend and backend together for development
npm run client   # Run only the Vite frontend
npm run server   # Run only the Express API
npm run build    # Build frontend into dist
npm start        # Start production Express server
```

## Troubleshooting

- If the deployed site opens but API data is missing, check `/api/health`.
- If GitHub sync fails, confirm `GITHUB_TOKEN`, `GITHUB_REPO`, and `GITHUB_BRANCH`.
- If saved questions disappear on Render, confirm the persistent disk is attached and `DATA_DIR=/var/data`.
- If local frontend cannot reach the API when running separately, set `VITE_API_BASE=http://localhost:5000` before starting the client.
