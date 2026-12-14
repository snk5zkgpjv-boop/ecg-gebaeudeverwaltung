import { neon } from '../../lib/db.js';
import {
  verifyPassword, hashPassword, createSession,
  appState, profileFor, publicUser,
} from '../../lib/auth.js';
import {
  consumeAuthAttempt, clearLoginAttempts,
  clientIpFromRequest,
} from '../../lib/auth-rate-limit.js';

// The same scrypt verification is performed for non-existent and inactive
// accounts; timing must not disclose whether an address has a credential.
const DUMMY_PASSWORD_HASH = hashPassword('no-account-matches-this-credential');

export async function loginWithSql(req, res, sql, verify = verifyPassword) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Methode nicht erlaubt' });

  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!email || email.length > 254) {
    return res.status(401).json({ error: 'E-Mail-Adresse oder Kennwort ist falsch.' });
  }

  // Reserve before looking up credentials, including dummy checks. A blocked
  // request must never test a password or advance the fixed window start.
  const attempt = await consumeAuthAttempt(sql, 'login-ip', email, 5, 15, clientIpFromRequest(req), 30);
  if (!attempt.allowed) {
    res.setHeader('Retry-After', String(attempt.retryAfter));
    return res.status(429).json({ error: 'Zu viele Anmeldeversuche. Bitte später erneut versuchen.' });
  }

  const rows = await sql`SELECT * FROM ecg_app_users WHERE lower(email)=${email} AND active=true LIMIT 1`;
  const user = rows[0];
  const passwordMatches = verify(password, user?.password_hash || DUMMY_PASSWORD_HASH);
  if (!user || !passwordMatches) {
    return res.status(401).json({ error: 'E-Mail-Adresse oder Kennwort ist falsch.' });
  }

  const state = await appState(sql, { usersOnly: true });
  const profile = profileFor(state, user);
  if (!profile || profile.active === false) {
    return res.status(403).json({ error: 'Dieses Konto ist nicht freigeschaltet.' });
  }

  if (!await createSession(res, sql, user.id, user.password_hash)) {
    return res.status(401).json({ error: 'Der Zugang wurde zwischenzeitlich geändert. Bitte erneut anmelden.' });
  }

  await clearLoginAttempts(sql, email);
  return res.status(200).json({ ok: true, user: publicUser(user, profile) });
}

export default async function handler(req, res) {
  if (!process.env.DATABASE_URL) return res.status(500).json({ error: 'DATABASE_URL fehlt' });
  return loginWithSql(req, res, neon(process.env.DATABASE_URL));
}
