# WHOOP integration setup

This app pulls [WHOOP API](https://developer.whoop.com/api/) data (recovery, sleep, strain cycles, workouts, profile) into the **WHOOP** screen. OAuth and your **client secret** stay on the small **Express** server in `server/`—they are never embedded in the Vite frontend.

## 1. Create a WHOOP developer application

1. Open the [WHOOP developer site](https://developer.whoop.com/) and sign in.
2. In the **Dashboard**, create an **OAuth** application.
3. Add this **Redirect URI** (must match **exactly** later in `.env`):

   `http://localhost:5173/api/auth/whoop/callback`

4. Copy the **Client ID** and **Client Secret**.

## 2. Configure environment variables

1. Copy `.env.example` to `.env` in the project root (same folder as `package.json`).
2. Fill in:

| Variable | Purpose |
|----------|---------|
| `WHOOP_CLIENT_ID` | From the WHOOP dashboard |
| `WHOOP_CLIENT_SECRET` | From the WHOOP dashboard |
| `WHOOP_REDIRECT_URI` | Same URI you registered (default in `.env.example` matches local dev) |
| `FRONTEND_URL` | Where the React app runs (default `http://localhost:5173`) |
| `PORT` | API server port (default `3001`; must match Vite proxy in `vite.config.ts`) |
| `SESSION_SECRET` | Long random string to sign session cookies |

`.env` is gitignored; do not commit secrets.

## 3. Run the app (development)

From the project root:

```bash
npm install
npm run dev
```

This runs **two** processes:

- **Vite** on port **5173** (React UI)
- **Express** on port **3001** (WHOOP OAuth + API proxy)

Vite proxies `/api/*` to `http://localhost:3001`, so the browser only talks to **5173** and cookies stay on the same origin.

## 4. Connect WHOOP in the UI

1. Open `http://localhost:5173`.
2. Go to **WHOOP** in the nav.
3. Click **Connect WHOOP**, approve access on WHOOP, and you will return to `/whoop` with data loaded.

Scopes requested by the server match the [WHOOP OAuth documentation](https://developer.whoop.com/api/): `read:recovery`, `read:cycles`, `read:sleep`, `read:profile`, `read:workout`, `read:body_measurement`.

## 5. Terminology

WHOOP’s **“cycle”** in the API is a **physiological strain cycle** (roughly your day on WHOOP), **not** the menstrual cycle used elsewhere in this app. The WHOOP page labels this clearly.

## 6. Production deployment

- Host the **Express** server behind HTTPS and set `FRONTEND_URL` and `WHOOP_REDIRECT_URI` to your real URLs (WHOOP dashboard must list the same redirect URI).
- Use a strong `SESSION_SECRET` and `secure: true` cookies (already tied to `NODE_ENV=production` in `server/index.mjs`).
- Point your frontend’s API base at the same host or configure a reverse proxy so `/api` reaches the Express app.

## 7. Troubleshooting

| Issue | What to check |
|-------|----------------|
| `Missing required env` | `.env` exists and all required variables are set. |
| Redirect mismatch | WHOOP app redirect URI equals `WHOOP_REDIRECT_URI` character-for-character. |
| `token_exchange` | Client ID/secret correct; redirect URI matches authorization request. |
| Empty data | WHOOP account has recent data; scopes approved. |
| API not reached | `npm run dev` runs **both** servers; `PORT` matches Vite proxy (`vite.config.ts`). |
