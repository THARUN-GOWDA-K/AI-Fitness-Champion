<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/e2f09917-2134-467a-9d49-e7a1f1ec2d01

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Quality Checks

- Type-check: `npm run lint`
- Run tests (watch mode): `npm test`
- Run tests once: `npm run test:run`
- Production build (includes lint + tests): `npm run build`

## Full-Stack (SQL) Mode

This project now includes a SQLite backend API.

1. Start backend API only:
   `npm run dev:api`
2. Start frontend only:
   `npm run dev`
3. Or run both together:
   `npm run dev:full`

### Backend API

- Base URL: `http://localhost:5000/api`
- Health check: `GET /api/health`

### Database Location

- SQLite database file: `data/fitness.db`

You can inspect data with any SQLite viewer (DB Browser for SQLite, VS Code SQLite extensions, etc.).

## Deployment Checklist

1. Use Node.js version `20.19+` (or `22.12+`)
2. Set production environment variables:
   - `GEMINI_API_KEY`
   - `API_PORT` (optional, defaults to `5000`)
3. Run `npm ci`
4. Run `npm run build`
5. Start API service with `npm run dev:api`
6. Serve frontend from `dist/` using your static host or edge/CDN provider
