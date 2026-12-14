// For trusted maintenance/import code only. No browser role has an upload route.
// JSON carries keys only. Require the exact revision observed by the caller.
export async function writeKitchenPhoto(sql, key, jpeg, revision) {
  if (
    typeof key !== 'string' ||
    !key ||
    !(jpeg === null || (typeof jpeg === 'string' && /^[A-Za-z0-9+/=]+$/.test(jpeg)))
  )
    throw Error('Ungültiges Küchenfoto');
  const rows = await sql`WITH saved AS (
    UPDATE app_state SET data=jsonb_set(data,'{kitchenPhotos}',
      CASE WHEN ${jpeg === null}::boolean THEN COALESCE(data->'kitchenPhotos','{}') - ${key}::text
      ELSE COALESCE(data->'kitchenPhotos','{}') || jsonb_build_object(${key}::text,true) END),
      revision=revision+1,updated_at=now() WHERE id='main' AND revision=${revision} RETURNING revision
    ), removed AS (
      DELETE FROM ecg_kitchen_media USING saved WHERE photo_key=${key} AND ${jpeg === null}::boolean
    ), added AS (
      INSERT INTO ecg_kitchen_media(photo_key,jpeg_base64)
      SELECT ${key},${jpeg} FROM saved WHERE ${jpeg !== null}::boolean
      ON CONFLICT(photo_key) DO UPDATE SET jpeg_base64=EXCLUDED.jpeg_base64,created_at=now()
    ) SELECT revision FROM saved`;
  return rows[0]?.revision;
}
