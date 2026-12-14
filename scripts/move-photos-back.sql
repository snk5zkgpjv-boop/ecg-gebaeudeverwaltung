-- Run under a verified write freeze, with psql -X -v ON_ERROR_STOP=1.
BEGIN;
SET LOCAL lock_timeout='5s';
LOCK TABLE app_state, ecg_issue_media, ecg_kitchen_media IN SHARE ROW EXCLUSIVE MODE;
DO $migration$
DECLARE
  original jsonb;
  result jsonb;
  persisted jsonb;
  ref record;
  content text;
  stored text;
  issue_count integer := 0;
  kitchen_count integer := 0;
  seen text[] := '{}';
BEGIN
  SELECT data INTO STRICT original FROM app_state WHERE id='main' FOR UPDATE;
  result := original;
  -- Archive keys are disjoint from routable issue identifiers. Never serve them.
  FOR ref IN
    SELECT item->>'id' AS id, item AS obj, ARRAY['issues',(pos-1)::text] AS path
      FROM jsonb_array_elements(original->'issues') WITH ORDINALITY AS i(item,pos)
    UNION ALL
    SELECT 'deleted:'||key, value->'issue', ARRAY['deletedIssues',key,'issue']
      FROM jsonb_each(original->'deletedIssues') WHERE value ? 'issue'
  LOOP
    IF ref.id IS NULL OR ref.id=ANY(seen) OR
       (ref.path[1]='issues' AND ref.id !~ '^[-_a-zA-Z0-9]{1,160}$') OR
       (ref.path[1]='deletedIssues' AND ref.obj->>'id' IS DISTINCT FROM ref.path[2]) THEN
      RAISE EXCEPTION 'Missing, duplicate or invalid issue reference';
    END IF;
    seen := array_append(seen,ref.id);
    content := ref.obj->>'photo';
    IF content IS NULL AND (ref.obj->'hasPhoto') IS DISTINCT FROM 'true'::jsonb THEN CONTINUE; END IF;
    issue_count := issue_count+1;
    IF content IS NOT NULL AND (content !~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' OR ref.obj ? 'hasPhoto') THEN
      RAISE EXCEPTION 'Invalid or ambiguous inline issue image';
    END IF;
    SELECT image_data_url INTO stored FROM ecg_issue_media WHERE issue_id=ref.id;
    IF (stored IS NULL AND content IS NULL) OR
       (stored IS NOT NULL AND content IS NOT NULL AND md5(stored)<>md5(content)) THEN
      RAISE EXCEPTION 'Missing or conflicting issue image';
    END IF;
    IF stored IS NULL THEN issue_count := issue_count-1; END IF;
    result := jsonb_set(result,ref.path,(ref.obj-'hasPhoto')||jsonb_build_object('photo',coalesce(stored,content)));
    IF md5(result #>> (ref.path||ARRAY['photo'])) IS DISTINCT FROM md5(coalesce(stored,content)) THEN
      RAISE EXCEPTION 'Issue restore hash mismatch';
    END IF;
  END LOOP;
  FOR ref IN SELECT key,value FROM jsonb_each(original->'kitchenPhotos') LOOP
    kitchen_count := kitchen_count+1;
    content := CASE WHEN jsonb_typeof(ref.value)='string' THEN ref.value #>> '{}' END;
    IF ref.key='' OR (content IS NULL AND ref.value<>'true'::jsonb) OR content !~ '^[A-Za-z0-9+/=]+$' THEN
      RAISE EXCEPTION 'Invalid kitchen image';
    END IF;
    SELECT jpeg_base64 INTO stored FROM ecg_kitchen_media WHERE photo_key=ref.key;
    IF (stored IS NULL AND content IS NULL) OR
       (stored IS NOT NULL AND content IS NOT NULL AND md5(stored)<>md5(content)) THEN
      RAISE EXCEPTION 'Missing or conflicting kitchen image';
    END IF;
    IF stored IS NULL THEN kitchen_count := kitchen_count-1; END IF;
    result := jsonb_set(result,ARRAY['kitchenPhotos',ref.key],to_jsonb(coalesce(stored,content)));
    IF md5(result->'kitchenPhotos'->>ref.key) IS DISTINCT FROM md5(coalesce(stored,content)) THEN
      RAISE EXCEPTION 'Kitchen restore hash mismatch';
    END IF;
  END LOOP;
  IF issue_count<>(SELECT count(*) FROM ecg_issue_media) OR kitchen_count<>(SELECT count(*) FROM ecg_kitchen_media) THEN
    RAISE EXCEPTION 'Media count mismatch or unreferenced media';
  END IF;
  RAISE NOTICE 'Verified issue media %, kitchen media %',issue_count,kitchen_count;
  IF result IS DISTINCT FROM original THEN
    UPDATE app_state SET data=result,revision=revision+1,updated_at=now() WHERE id='main'
      RETURNING data INTO STRICT persisted;
    IF persisted IS DISTINCT FROM result THEN RAISE EXCEPTION 'State verification failed'; END IF;
  END IF;
  DELETE FROM ecg_issue_media;
  DELETE FROM ecg_kitchen_media;
END
$migration$;
COMMIT;
