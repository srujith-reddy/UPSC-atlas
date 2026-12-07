import express from 'express'
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { promisify } from 'node:util'

const derive = promisify(scrypt)
const COOKIE = 'prepverse_session'
const SESSION_MS = 30 * 24 * 60 * 60 * 1000
const AUTH_WINDOW = 15 * 60 * 1000
const hashToken = (token) => createHash('sha256').update(token).digest('hex')

function openDatabase() {
  const file = resolve(process.env.PREPVERSE_DB ?? '.prepverse/accounts.sqlite')
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(file)
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS practice (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id TEXT NOT NULL, answer TEXT NOT NULL, PRIMARY KEY (user_id, question_id)
    );
    CREATE TABLE IF NOT EXISTS tests (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, id TEXT NOT NULL, paper TEXT NOT NULL,
      total INTEGER NOT NULL, attempted INTEGER NOT NULL, correct INTEGER NOT NULL, incorrect INTEGER NOT NULL,
      elapsed INTEGER, completed_at INTEGER NOT NULL, PRIMARY KEY (user_id, id)
    );
  `)
  return db
}

async function derivePassword(password, salt) {
  return derive(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 })
}

export function accounts() {
  const app = express()
  app.disable('x-powered-by')
  let database
  const db = () => database ??= openDatabase()
  const authLimits = new Map()
  let activeAuth = 0

  const token = (req) => req.headers.cookie?.match(/(?:^|;\s*)prepverse_session=([a-f0-9]{64})(?:;|$)/)?.[1]
  const user = (req) => {
    const current = token(req)
    return current && db().prepare(`
      SELECT users.id, users.email FROM sessions JOIN users ON users.id = sessions.user_id
      WHERE token_hash = ? AND expires_at > ?
    `).get(hashToken(current), Date.now())
  }
  const practice = (id) => Object.fromEntries(db().prepare(
    'SELECT question_id, answer FROM practice WHERE user_id = ?',
  ).all(id).map((row) => [row.question_id, row.answer]))

  const cookieOptions = (req) => ({
    httpOnly: true, sameSite: 'lax', path: '/',
    secure: process.env.PREPVERSE_SECURE_COOKIES === '1' || req.secure || req.get('x-forwarded-proto') === 'https',
  })
  function startSession(req, res, account) {
    const secret = randomBytes(32).toString('hex')
    const previous = token(req)
    if (previous) db().prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(previous))
    db().prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now())
    db().prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(hashToken(secret), account.id, Date.now() + SESSION_MS)
    res.cookie(COOKIE, secret, { ...cookieOptions(req), maxAge: SESSION_MS })
    res.json({ user: { id: account.id, email: account.email }, practice: practice(account.id) })
  }

  app.use('/api', express.json({ limit: '256kb' }), (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (req.method !== 'GET' && req.get('X-Prepverse-Request') !== '1') {
      return res.status(403).json({ error: 'This request must come from Prepverse.' })
    }
    next()
  })

  function limitAuth(req, res, next) {
    const now = Date.now()
    for (const [key, entry] of authLimits) if (entry.until <= now) authLimits.delete(key)
    const entry = authLimits.get(req.ip) ?? { count: 0, until: now + AUTH_WINDOW }
    if (entry.count >= 20 || activeAuth >= 4 || authLimits.size >= 10000) {
      return res.status(429).json({ error: 'Too many attempts. Try again later.' })
    }
    entry.count += 1
    authLimits.set(req.ip, entry)
    next()
  }

  async function hashPassword(password, salt) {
    activeAuth += 1
    try { return await derivePassword(password, salt) } finally { activeAuth -= 1 }
  }

  for (const action of ['signup', 'signin']) {
    app.post(`/api/auth/${action}`, limitAuth, async (req, res) => {
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
      const password = req.body?.password
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
          typeof password !== 'string' || password.length > 128 || password.length < (action === 'signup' ? 8 : 1)) {
        return res.status(400).json({ error: 'Enter a valid email address and password. New passwords need at least 8 characters.' })
      }
      if (action === 'signup') {
        const id = randomUUID()
        const salt = randomBytes(16).toString('hex')
        const hash = (await hashPassword(password, salt)).toString('hex')
        const result = db().prepare('INSERT OR IGNORE INTO users VALUES (?, ?, ?, ?)').run(id, email, salt, hash)
        if (!result.changes) return res.status(409).json({ error: 'An account already exists for this email.' })
        return startSession(req, res, { id, email })
      }
      const account = db().prepare('SELECT * FROM users WHERE email = ?').get(email)
      const hash = await hashPassword(password, account?.salt ?? '00000000000000000000000000000000')
      if (!account || !timingSafeEqual(hash, Buffer.from(account.password_hash, 'hex'))) {
        return res.status(401).json({ error: 'The email or password is incorrect.' })
      }
      startSession(req, res, account)
    })
  }

  app.get('/api/auth/session', (req, res) => {
    const account = user(req)
    res.json({ user: account || null, practice: account ? practice(account.id) : {} })
  })
  app.post('/api/auth/signout', (req, res) => {
    const current = token(req)
    if (current) db().prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(current))
    res.clearCookie(COOKIE, cookieOptions(req)).json({})
  })

  app.use('/api/progress', (req, res, next) => {
    req.account = user(req)
    if (!req.account) return res.status(401).json({ error: 'Sign in to access account progress.' })
    if (req.method !== 'GET' && req.get('X-Prepverse-Account') !== req.account.id) {
      return res.status(409).json({ error: 'The signed-in account changed. Reload to continue.' })
    }
    next()
  })

  app.post('/api/progress/practice', (req, res) => {
    const { questionId, answer, reset } = req.body ?? {}
    const validId = (id) => typeof id === 'string' && /^(?:csat-)?\d{4}-[A-D]-\d{3}$/.test(id)
    const id = req.account.id
    if (Array.isArray(reset) && reset.length <= 3000 && reset.every(validId)) {
      const remove = db().prepare('DELETE FROM practice WHERE user_id = ? AND question_id = ?')
      db().exec('BEGIN')
      try {
        for (const q of reset) remove.run(id, q)
        db().exec('COMMIT')
      } catch (error) {
        db().exec('ROLLBACK')
        throw error
      }
    } else if (validId(questionId) && ['a', 'b', 'c', 'd'].includes(answer)) {
      db().prepare(`INSERT INTO practice VALUES (?, ?, ?)
        ON CONFLICT(user_id, question_id) DO UPDATE SET answer = excluded.answer`).run(id, questionId, answer)
    } else {
      return res.status(400).json({ error: 'Invalid practice progress.' })
    }
    res.json({ practice: practice(id) })
  })
  app.get('/api/progress/tests', (req, res) => {
    res.json({ tests: db().prepare(`SELECT id, paper, total, attempted, correct, incorrect, elapsed, completed_at AS completedAt
      FROM tests WHERE user_id = ? ORDER BY completed_at DESC LIMIT 50`).all(req.account.id) })
  })
  app.post('/api/progress/tests', (req, res) => {
    const { id, paper, total, attempted, correct, incorrect, elapsed } = req.body ?? {}
    const count = (value) => Number.isInteger(value) && value >= 0 && value <= 3000
    if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/.test(id) || !['gs', 'csat'].includes(paper) ||
        ![total, attempted, correct, incorrect].every(count) || !total || attempted > total ||
        correct + incorrect > attempted || !(elapsed === null || (Number.isInteger(elapsed) && elapsed >= 0 && elapsed <= total * 90))) {
      return res.status(400).json({ error: 'Invalid test results.' })
    }
    db().prepare('INSERT OR IGNORE INTO tests VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
      req.account.id, id, paper, total, attempted, correct, incorrect, elapsed, Date.now(),
    )
    res.json({})
  })

  app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint unavailable.' }))
  app.use((error, _req, res, _next) => {
    if (error.status === 400 || error.status === 413) return res.status(error.status).json({ error: 'Invalid request.' })
    console.error('Account request failed:', error.message)
    res.status(500).json({ error: 'Account service temporarily unavailable.' })
  })
  return app
}
