import { sessionUser, profileFor } from './auth.js';
const keys = new Set(['administration', 'building', 'events', 'personnel', 'members', 'finance', 'outdoor', 'kitchen']);
export function validatePortalPreferences(value) {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Object.keys(value).some((k) => !['order', 'favorites', 'version'].includes(k))
  )
    throw Error('Ungültige Einstellungen.');
  for (const field of ['order', 'favorites'])
    if (
      !Array.isArray(value[field]) ||
      value[field].length > keys.size ||
      value[field].some((k) => !keys.has(k)) ||
      new Set(value[field]).size !== value[field].length
    )
      throw Error('Ungültige Bereichsauswahl.');
  if (!Number.isSafeInteger(value.version) || value.version < 0) throw Error('Ungültige Version.');
  return { order: value.order, favorites: value.favorites, version: value.version };
}
export async function portalPreferences(req, res, sql) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (!['GET', 'PATCH'].includes(req.method)) return res.status(405).json({ error: 'Methode nicht erlaubt.' });
  const user = await sessionUser(req, sql);
  if (!user) return res.status(401).json({ error: 'Bitte anmelden.' });
  const rows =
    await sql`SELECT item AS profile FROM app_state CROSS JOIN LATERAL jsonb_array_elements(data->'users') item WHERE id='main' AND item->>'id'=${user.app_user_id} LIMIT 2`;
  const profile = profileFor({ users: rows.map((r) => r.profile) }, user);
  if (!profile || profile.active === false || user.must_change_password)
    return res.status(403).json({ error: 'Zugriff gesperrt.' });
  if (req.headers['x-ecg-user-id'] !== profile.id)
    return res.status(409).json({ error: 'Konto gewechselt. Seite neu laden.' });
  if (req.method === 'GET') {
    const [row] =
      await sql`SELECT data->'portalPreferences'->${profile.id} AS preferences FROM app_state WHERE id='main'`;
    return res.json({ preferences: row?.preferences || { order: [], favorites: [], version: 0 } });
  }
  let value;
  try {
    value = validatePortalPreferences(req.body);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
  const next = { ...value, version: value.version + 1 };
  const result = await sql`UPDATE app_state SET
        data=jsonb_set(data,'{portalPreferences}',COALESCE(data->'portalPreferences','{}'::jsonb)||jsonb_build_object(${profile.id}::text,
        ${JSON.stringify(next)}::jsonb)),revision=revision+1,updated_at=now() WHERE id='main' AND
        COALESCE((data->'portalPreferences'->${profile.id}->>'version')::bigint,0)=${value.version} RETURNING revision`;
  if (!result.length)
    return res.status(409).json({ error: 'Die Anordnung wurde auf einem anderen Gerät geändert. Bitte neu laden.' });
  return res.json({ preferences: next });
}
