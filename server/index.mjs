import 'dotenv/config'
import crypto from 'node:crypto'
import cors from 'cors'
import express from 'express'
import session from 'express-session'

const PORT = Number(process.env.PORT) || 3001
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'
const WHOOP_API = 'https://api.prod.whoop.com/developer/v2'
const WHOOP_AUTH = 'https://api.prod.whoop.com/oauth/oauth2/auth'
const WHOOP_TOKEN = 'https://api.prod.whoop.com/oauth/oauth2/token'

const SCOPES = [
  'read:recovery',
  'read:cycles',
  'read:sleep',
  'read:profile',
  'read:workout',
  'read:body_measurement',
].join(' ')

const app = express()
app.set('trust proxy', 1)

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  }),
)

app.use(
  session({
    name: 'whoop.sid',
    secret: process.env.SESSION_SECRET || 'change-me-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 14 * 24 * 60 * 60 * 1000,
    },
  }),
)

app.use(express.json())

function requireEnv(name) {
  const v = process.env[name]
  if (!v) throw new Error(`Missing required env: ${name}`)
  return v
}

function randomState() {
  return crypto.randomBytes(16).toString('hex')
}

async function exchangeCodeForTokens(code) {
  const clientId = requireEnv('WHOOP_CLIENT_ID')
  const clientSecret = requireEnv('WHOOP_CLIENT_SECRET')
  const redirectUri = requireEnv('WHOOP_REDIRECT_URI')

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    client_id: clientId,
    client_secret: clientSecret,
  })

  const res = await fetch(WHOOP_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })

  const text = await res.text()
  if (!res.ok) {
    console.error('WHOOP token exchange failed:', res.status, text)
    throw new Error(`Token exchange failed (${res.status})`)
  }
  return JSON.parse(text)
}

async function refreshTokens(refreshToken) {
  const clientId = requireEnv('WHOOP_CLIENT_ID')
  const clientSecret = requireEnv('WHOOP_CLIENT_SECRET')

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
  })

  const res = await fetch(WHOOP_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })

  const text = await res.text()
  if (!res.ok) {
    console.error('WHOOP refresh failed:', res.status, text)
    return null
  }
  return JSON.parse(text)
}

function applyTokenPayload(sessionWhoop, payload) {
  const expiresIn = typeof payload.expires_in === 'number' ? payload.expires_in : 3600
  return {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token ?? sessionWhoop?.refreshToken,
    expiresAt: Date.now() + expiresIn * 1000 - 60_000,
  }
}

async function getAccessToken(req) {
  const w = req.session.whoop
  if (!w?.accessToken) return null
  if (w.expiresAt && Date.now() < w.expiresAt) return w.accessToken
  if (!w.refreshToken) return null
  const payload = await refreshTokens(w.refreshToken)
  if (!payload?.access_token) {
    delete req.session.whoop
    return null
  }
  req.session.whoop = applyTokenPayload(w, payload)
  return req.session.whoop.accessToken
}

async function whoopRequest(req, pathWithQuery, didRetry = false) {
  const token = await getAccessToken(req)
  if (!token) return { status: 401, body: { error: 'not_connected' } }

  const url = `${WHOOP_API}${pathWithQuery}`
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const text = await res.text()
  let json
  try {
    json = text ? JSON.parse(text) : {}
  } catch {
    json = { raw: text }
  }

  if (
    res.status === 401 &&
    !didRetry &&
    req.session.whoop?.refreshToken
  ) {
    const payload = await refreshTokens(req.session.whoop.refreshToken)
    if (payload?.access_token) {
      req.session.whoop = applyTokenPayload(req.session.whoop, payload)
      return whoopRequest(req, pathWithQuery, true)
    }
    delete req.session.whoop
    return { status: 401, body: { error: 'session_expired' } }
  }

  return { status: res.status, body: json }
}

/** Start OAuth — browser must navigate here (same site as Vite proxy in dev). */
app.get('/api/auth/whoop/start', (req, res) => {
  try {
    const clientId = requireEnv('WHOOP_CLIENT_ID')
    const redirectUri = requireEnv('WHOOP_REDIRECT_URI')
    const state = randomState()
    req.session.oauthState = state

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: SCOPES,
      state,
    })

    res.redirect(`${WHOOP_AUTH}?${params.toString()}`)
  } catch (e) {
    console.error(e)
    res.status(500).send(String(e?.message ?? e))
  }
})

app.get('/api/auth/whoop/callback', async (req, res) => {
  const { code, state, error, error_description: errDesc } = req.query

  if (error) {
    const msg = errDesc || error
    return res.redirect(`${FRONTEND_URL}/whoop?error=${encodeURIComponent(String(msg))}`)
  }

  if (!code || typeof code !== 'string') {
    return res.redirect(`${FRONTEND_URL}/whoop?error=${encodeURIComponent('missing_code')}`)
  }

  if (!state || state !== req.session.oauthState) {
    return res.status(400).send('Invalid OAuth state')
  }

  delete req.session.oauthState

  try {
    const payload = await exchangeCodeForTokens(code)
    req.session.whoop = applyTokenPayload(null, payload)
  } catch {
    return res.redirect(`${FRONTEND_URL}/whoop?error=${encodeURIComponent('token_exchange')}`)
  }

  res.redirect(`${FRONTEND_URL}/whoop`)
})

app.get('/api/auth/whoop/status', (req, res) => {
  const connected = Boolean(req.session.whoop?.accessToken)
  res.json({ connected })
})

app.post('/api/auth/whoop/disconnect', (req, res) => {
  delete req.session.whoop
  res.json({ ok: true })
})

app.get('/api/whoop/profile', async (req, res) => {
  const r = await whoopRequest(req, '/user/profile/basic')
  res.status(r.status).json(r.body)
})

app.get('/api/whoop/recovery', async (req, res) => {
  const limit = req.query.limit ?? '10'
  const r = await whoopRequest(req, `/recovery?limit=${encodeURIComponent(String(limit))}`)
  res.status(r.status).json(r.body)
})

app.get('/api/whoop/cycles', async (req, res) => {
  const limit = req.query.limit ?? '10'
  const r = await whoopRequest(req, `/cycle?limit=${encodeURIComponent(String(limit))}`)
  res.status(r.status).json(r.body)
})

app.get('/api/whoop/sleep', async (req, res) => {
  const limit = req.query.limit ?? '10'
  const r = await whoopRequest(req, `/activity/sleep?limit=${encodeURIComponent(String(limit))}`)
  res.status(r.status).json(r.body)
})

app.get('/api/whoop/workouts', async (req, res) => {
  const limit = req.query.limit ?? '10'
  const r = await whoopRequest(req, `/activity/workout?limit=${encodeURIComponent(String(limit))}`)
  res.status(r.status).json(r.body)
})

app.get('/health', (_req, res) => {
  res.json({ ok: true })
})

app.listen(PORT, () => {
  console.log(`WHOOP API server listening on http://localhost:${PORT}`)
})
