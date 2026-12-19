ALTER TABLE ecg_bookings ADD COLUMN IF NOT EXISTS extra_rooms text[] NOT NULL DEFAULT '{}';
CREATE OR REPLACE FUNCTION ecg_room_ranges(ids text[]) RETURNS int8multirange
LANGUAGE sql IMMUTABLE STRICT AS $$
 SELECT range_agg(int8range(hashtext(r)::bigint,hashtext(r)::bigint,'[]')) FROM unnest(ids) AS t(r)
$$;
DO $$
BEGIN
 IF NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='ecg_bookings'::regclass AND conname='ecg_booking_rooms_overlap') THEN
  ALTER TABLE ecg_bookings ADD CONSTRAINT ecg_booking_rooms_overlap EXCLUDE USING gist
   (ecg_room_ranges(array_prepend(room_id,extra_rooms)) WITH &&, tstzrange(starts,ends,'[)') WITH &&)
   WHERE (status IN ('syncing','failed','confirmed'));
 END IF;
END $$;
