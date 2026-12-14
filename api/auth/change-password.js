import { neon } from '../../lib/db.js';
import { sessionUser, verifyPassword, hashPassword } from '../../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Methode nicht erlaubt' });
  if (!process.env.DATABASE_URL) return res.status(500).json({ error: 'DATABASE_URL fehlt' });
  const sql = neon(process.env.DATABASE_URL),
    user = await sessionUser(req, sql);
  if (!user) return res.status(401).json({ error: 'Anmeldung erforderlich' });
  const current = String(req.body?.currentPassword || ''),
    next = String(req.body?.newPassword || '');
  if (next.length < 10) return res.status(400).json({ error: 'Das neue Kennwort muss mindestens 10 Zeichen haben.' });
  const rows = await sql`SELECT password_hash FROM ecg_app_users WHERE id=${user.id}`;
  if (!rows[0] || !verifyPassword(current, rows[0].password_hash))
    return res.status(400).json({ error: 'Das bisherige Kennwort ist falsch.' });
  const changed = await sql`WITH changed AS (
    UPDATE ecg_app_users SET password_hash=${hashPassword(next)},must_change_password=false,updated_at=now()
    WHERE id=${user.id} AND active=true AND password_hash=${rows[0].password_hash} RETURNING id
  ), revoked AS (
    DELETE FROM ecg_app_sessions WHERE user_id IN (SELECT id FROM changed)
  ) SELECT id FROM changed`;
  if (!changed[0])
    return res.status(409).json({ error: 'Das Kennwort wurde zwischenzeitlich geändert. Bitte neu anmelden.' });
  return res.status(200).json({ ok: true, message: 'Kennwort geändert. Bitte neu anmelden.' });
}
