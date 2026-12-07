import express from 'express'
import { createHash, createHmac, randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { promisify } from 'node:util'
import { verificationMailer } from './verification-mail.mjs'

const derive = promisify(scrypt)
const COOKIE = 'prepverse_session'
const SESSION_MS = 30 * 24 * 60 * 60 * 1000
const AUTH_WINDOW = 15 * 60 * 1000
const OTP_LIFETIME = 10 * 60 * 1000
const OTP_RESEND_DELAY = 60 * 1000
const OTP_MAX_TRIES = 5
const OTP_MAX_SENDS = 4
const hashToken = (token) => createHash('sha256').update(token).digest('hex')

export function openDatabase() {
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
    CREATE TABLE IF NOT EXISTS user_profiles (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, name TEXT NOT NULL,
      upsc_attempts INTEGER, optional_subject TEXT, email_verified_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS email_challenges (
      email TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, code_hash TEXT NOT NULL,
      account TEXT NOT NULL, sent_at INTEGER NOT NULL, expires_at INTEGER NOT NULL,
      attempts INTEGER NOT NULL, sends INTEGER NOT NULL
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

function readProfile(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const subject = typeof body?.optionalSubject === 'string' ? body.optionalSubject.trim() : ''
  const attempts = body?.upscAttempts === '' || body?.upscAttempts == null ? null : Number(body.upscAttempts)
  if (!name || name.length > 100 || subject.length > 100 ||
      (attempts !== null && (!Number.isInteger(attempts) || attempts < 0 || attempts > 99))) return null
  return { name, upscAttempts: attempts, optionalSubject: subject || null }
}

function publicAccount(row) {
  return {
    id: row.id, email: row.email, name: row.name, upscAttempts: row.upscAttempts,
    optionalSubject: row.optionalSubject, emailVerified: true,
  }
}

const PROFILE_COLUMNS = `users.id, users.email, user_profiles.name,
  user_profiles.upsc_attempts AS upscAttempts, user_profiles.optional_subject AS optionalSubject,
  user_profiles.email_verified_at AS verifiedAt`
const codeHash = (challenge, code) => createHmac('sha256', challenge).update(code).digest('hex')


export function accounts() {
  const app = express()
  app.disable('x-powered-by')
  let database
  let mail
  const db = () => database ??= openDatabase()
  const authLimits = new Map()
  let activeAuth = 0

  const token = (req) => req.headers.cookie?.match(/(?:^|;\s*)prepverse_session=([a-f0-9]{64})(?:;|$)/)?.[1]
  const user = (req) => {
    const current = token(req)
    return current && db().prepare(`
      SELECT ${PROFILE_COLUMNS} FROM sessions JOIN users ON users.id = sessions.user_id
      JOIN user_profiles ON user_profiles.user_id = users.id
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
    res.json({ user: publicAccount(account), practice: practice(account.id) })
  }

  app.use('/api', express.json({ limit: '256kb' }), (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (req.method !== 'GET' && req.get('X-Prepverse-Request') !== '1') {
      return res.status(403).json({ error: 'This request must come from UPSCAtlas.' })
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

  const findChallenge = (challenge) => typeof challenge === 'string' && /^[a-f0-9]{64}$/.test(challenge)
    ? db().prepare('SELECT * FROM email_challenges WHERE token_hash = ?').get(hashToken(challenge))
    : null

  async function sendCode(res, email, account, challenge, existing) {
    mail ??= verificationMailer()
    if (!mail) return res.status(503).json({ error: 'Email verification is unavailable until the server has an email sender configured.' })
    const now = Date.now()
    if (existing && now - existing.sent_at < OTP_RESEND_DELAY) {
      return res.status(429).json({ error: 'Wait one minute before requesting another code.' })
    }
    if (existing?.sends >= OTP_MAX_SENDS && existing.expires_at > now) {
      return res.status(429).json({ error: 'Too many codes requested. Wait until the current code expires.' })
    }
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
    const digest = codeHash(challenge, code)
    const sends = existing && existing.expires_at > now ? existing.sends + 1 : 1
    db().prepare(`INSERT INTO email_challenges VALUES (?, ?, ?, ?, ?, ?, 0, ?)
      ON CONFLICT(email) DO UPDATE SET token_hash = excluded.token_hash, code_hash = excluded.code_hash,
      account = excluded.account, sent_at = excluded.sent_at, expires_at = excluded.expires_at,
      attempts = 0, sends = excluded.sends`).run(
      email, hashToken(challenge), digest, JSON.stringify(account), now, now + OTP_LIFETIME, sends,
    )
    try {
      await mail(email, code)
    } catch {
      db().prepare('UPDATE email_challenges SET sent_at = 0, expires_at = 0 WHERE email = ? AND code_hash = ?').run(email, digest)
      return res.status(503).json({ error: 'We could not send the verification email. Try again.' })
    }
    res.json({ verification: { email, challenge, needsProfile: !account.profile } })
  }

  async function requestVerification(res, email, account) {
    db().prepare('DELETE FROM email_challenges WHERE expires_at <= ? AND sent_at <= ?').run(Date.now() - AUTH_WINDOW, Date.now() - AUTH_WINDOW)
    const existing = db().prepare('SELECT * FROM email_challenges WHERE email = ?').get(email)
    return sendCode(res, email, account, randomBytes(32).toString('hex'), existing)
  }

  for (const action of ['signup', 'signin']) {
    app.post(`/api/auth/${action}`, limitAuth, async (req, res) => {
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
      const password = req.body?.password
      if (!/^[a-z0-9.!#$%&'*+/=?^_{|}~-]+@[a-z0-9.-]+\.[a-z]{2,63}$/.test(email) || email.length > 254 ||
          typeof password !== 'string' || password.length > 128 || password.length < (action === 'signup' ? 8 : 1)) {
        return res.status(400).json({ error: 'Enter a valid email address and password. New passwords need at least 8 characters.' })
      }
      const account = db().prepare(`SELECT ${PROFILE_COLUMNS}, users.salt, users.password_hash
        FROM users LEFT JOIN user_profiles ON user_profiles.user_id = users.id WHERE users.email = ?`).get(email)
      if (action === 'signup') {
        const profile = readProfile(req.body)
        if (!profile) return res.status(400).json({ error: 'Enter your name and, if supplied, a valid number of UPSC attempts.' })
        if (account) return res.status(409).json({ error: 'An account already exists for this email. Sign in to continue.' })
        const salt = randomBytes(16).toString('hex')
        const passwordHash = (await hashPassword(password, salt)).toString('hex')
        return requestVerification(res, email, { id: randomUUID(), salt, passwordHash, profile })
      }
      const hash = await hashPassword(password, account?.salt ?? '00000000000000000000000000000000')
      if (!account || !timingSafeEqual(hash, Buffer.from(account.password_hash, 'hex'))) {
        return res.status(401).json({ error: 'The email or password is incorrect.' })
      }
      if (!account.verifiedAt) return requestVerification(res, email, { id: account.id })
      startSession(req, res, account)
    })
  }

  app.post('/api/auth/resend', limitAuth, async (req, res) => {
    const challenge = req.body?.challenge
    const pending = findChallenge(challenge)
    if (!pending) return res.status(400).json({ error: 'Start sign-up or sign-in again to request a code.' })
    return sendCode(res, pending.email, JSON.parse(pending.account), challenge, pending)
  })

  app.post('/api/auth/verify', limitAuth, (req, res) => {
    const { challenge, code } = req.body ?? {}
    const pending = findChallenge(challenge)
    if (!pending || pending.expires_at <= Date.now() || pending.attempts >= OTP_MAX_TRIES) {
      return res.status(400).json({ error: 'This code has expired or had too many guesses. Request a new code.' })
    }
    if (typeof code !== 'string' || !/^\d{6}$/.test(code)) {
      return res.status(400).json({ error: 'Enter the six-digit code from your email.' })
    }
    if (!timingSafeEqual(Buffer.from(codeHash(challenge, code), 'hex'), Buffer.from(pending.code_hash, 'hex'))) {
      db().prepare('UPDATE email_challenges SET attempts = attempts + 1 WHERE token_hash = ?').run(pending.token_hash)
      return res.status(400).json({ error: 'The verification code is incorrect.' })
    }
    const account = JSON.parse(pending.account)
    const profile = account.profile ?? readProfile(req.body)
    if (!profile) return res.status(400).json({ error: 'Enter your name and, if supplied, a valid number of UPSC attempts.' })
    db().exec('BEGIN IMMEDIATE')
    try {
      if (!db().prepare('DELETE FROM email_challenges WHERE token_hash = ? AND code_hash = ?')
        .run(pending.token_hash, pending.code_hash).changes) {
        db().exec('ROLLBACK')
        return res.status(400).json({ error: 'This code has already been used or replaced.' })
      }
      if (account.passwordHash) {
        db().prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(account.id, pending.email, account.salt, account.passwordHash)
      }
      db().prepare('INSERT INTO user_profiles VALUES (?, ?, ?, ?, ?)').run(
        account.id, profile.name, profile.upscAttempts, profile.optionalSubject, Date.now(),
      )
      db().exec('COMMIT')
    } catch (error) {
      db().exec('ROLLBACK')
      throw error
    }
    startSession(req, res, { id: account.id, email: pending.email, ...profile })
  })

  app.get('/api/auth/session', (req, res) => {
    const account = user(req)
    res.json({ user: account ? publicAccount(account) : null, practice: account ? practice(account.id) : {} })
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
    const validId = (id) => typeof id === 'string' && /^(?:(?:csat-)?\d{4}-[A-D]|cds-(?:gs|csat)-\d{4}-[12]|nda-gs-\d{4}-[12]|(?:capf|cisf)-(?:gs|csat)-\d{4})-\d{3}$/.test(id)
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
