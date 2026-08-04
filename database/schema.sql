-- Cloudflare D1 enforces foreign keys by default.

CREATE TABLE IF NOT EXISTS reservations (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  idempotency_key TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  arrival TEXT NOT NULL,
  departure TEXT NOT NULL,
  guests INTEGER NOT NULL CHECK (guests BETWEEN 1 AND 6),
  room_ids_json TEXT NOT NULL,
  breakfast INTEGER NOT NULL DEFAULT 0 CHECK (breakfast IN (0, 1)),
  estimated_total_cents INTEGER NOT NULL CHECK (estimated_total_cents >= 0),
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_phone TEXT NOT NULL DEFAULT '',
  guest_message TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  expires_at TEXT
);

CREATE TABLE IF NOT EXISTS room_nights (
  room_id TEXT NOT NULL,
  night TEXT NOT NULL,
  reservation_id TEXT NOT NULL,
  PRIMARY KEY (room_id, night),
  FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE
);

CREATE TRIGGER IF NOT EXISTS reservations_release_room_nights
AFTER UPDATE OF status ON reservations
WHEN NEW.status = 'cancelled' AND OLD.status <> 'cancelled'
BEGIN
  DELETE FROM room_nights WHERE reservation_id = NEW.id;
END;

CREATE INDEX IF NOT EXISTS room_nights_night_idx
  ON room_nights(night);

CREATE INDEX IF NOT EXISTS reservations_status_expiry_idx
  ON reservations(status, expires_at);

CREATE INDEX IF NOT EXISTS reservations_status_arrival_idx
  ON reservations(status, arrival);
