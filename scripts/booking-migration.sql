CREATE TABLE IF NOT EXISTS ecg_bookings(
 id uuid PRIMARY KEY, owner_id text NOT NULL, room_id text NOT NULL, title text NOT NULL,
 starts timestamptz NOT NULL, ends timestamptz NOT NULL CHECK(ends>starts),
 status text NOT NULL DEFAULT 'pending', note text NOT NULL DEFAULT '',
 version int NOT NULL DEFAULT 0, updated timestamptz NOT NULL DEFAULT now(),
 history jsonb NOT NULL DEFAULT '[]', calendar text, event_id text,
 EXCLUDE USING gist (int8range(hashtext(room_id)::bigint,hashtext(room_id)::bigint,'[]') WITH &&,
 tstzrange(starts,ends,'[)') WITH &&) WHERE(status IN ('syncing','failed','confirmed'))
 );
ALTER TABLE ecg_bookings ADD COLUMN IF NOT EXISTS party jsonb NOT NULL DEFAULT '{}'::jsonb;
