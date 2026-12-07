import { openDatabase } from './accounts.mjs'

const db = openDatabase()
try {
  const users = db.prepare(`
    SELECT users.email, user_profiles.name, user_profiles.upsc_attempts AS upscAttempts,
      user_profiles.optional_subject AS optionalSubject, user_profiles.email_verified_at AS verifiedAt
    FROM users LEFT JOIN user_profiles ON user_profiles.user_id = users.id ORDER BY users.email
  `).all()
  console.table(users.map((row) => ({
    ...row, verifiedAt: row.verifiedAt ? new Date(row.verifiedAt).toISOString() : 'Unverified',
  })))
} finally {
  db.close()
}
