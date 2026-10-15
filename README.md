# Raseel Travels

Vue 3 + Vite storefront and admin (`/`), Laravel 12 API (`backend/`).

## Run locally

```bash
# API (port 8000)
cd backend && composer install && cp .env.example .env && php artisan key:generate
php artisan migrate --seed && php artisan serve

# SPA (port 5173, proxies /api, /robots.txt and /sitemap.xml to the API)
npm install && npm run dev
```

See `.env.example` (frontend) and `backend/.env.example` for the available settings.

## Tests

All three suites use throwaway data; none of them touches the database configured in `backend/.env`.

| Suite | Command | What it uses |
| --- | --- | --- |
| Backend feature/unit | `cd backend && php artisan test` | in-memory SQLite, fresh + seeded per test |
| Frontend unit/component | `npm test` | Vitest + jsdom, API mocked |
| HTTP end-to-end | `cd backend && bash tests/e2e/run.sh` | temporary SQLite file + `artisan serve`, deleted afterwards |
