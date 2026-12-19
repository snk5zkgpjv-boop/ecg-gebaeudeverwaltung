CREATE TABLE IF NOT EXISTS ecg_booking_oauth (
 calendar_id text PRIMARY KEY, connected_by text NOT NULL,
 encrypted_token text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now()
);
