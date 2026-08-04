const ROOMS = [
  { id: "zimmer-1", name: "Doppelzimmer 1", capacity: 2 },
  { id: "zimmer-2", name: "Doppelzimmer 2", capacity: 2 },
  { id: "zimmer-3", name: "Doppelzimmer 3", capacity: 2 },
];
const DAY = 86_400_000;
const DEFAULT_HOLD_HOURS = 48;
const BERLIN_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Berlin",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function berlinDateValue(date = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.valueOf())) throw new Error("Ungültiger Zeitpunkt.");
  const parts = Object.fromEntries(
    BERLIN_DATE_FORMATTER.formatToParts(date)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function epochDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) throw new Error("Ungültiges Datum.");
  const [year, month, day] = value.split("-").map(Number);
  const milliseconds = Date.UTC(year, month - 1, day);
  const canonical = new Date(milliseconds).toISOString().slice(0, 10);
  if (canonical !== value) throw new Error("Ungültiges Datum.");
  return Math.trunc(milliseconds / DAY);
}

function dateValueFromEpochDay(value) {
  return new Date(value * DAY).toISOString().slice(0, 10);
}

export function nightsBetween(arrivalValue, departureValue, todayValue = berlinDateValue()) {
  const arrival = epochDay(arrivalValue);
  const departure = epochDay(departureValue);
  const today = epochDay(todayValue);
  if (arrival < today) throw new Error("Die Anreise liegt in der Vergangenheit.");
  const count = departure - arrival;
  if (count < 1 || count > 31) throw new Error("Erlaubt sind 1 bis 31 Nächte.");
  return Array.from({ length: count }, (_, index) => dateValueFromEpochDay(arrival + index));
}

export function normalizeGuests(value) {
  const guests = Number(value);
  if (!Number.isInteger(guests) || guests < 1 || guests > 6) throw new Error("Erlaubt sind 1 bis 6 Gäste.");
  return guests;
}

export function estimateTotalCents(guests, nights, breakfast) {
  return guests * nights * (4000 + (breakfast ? 1000 : 0));
}

export function pendingExpiry(now = new Date(), rawHours = DEFAULT_HOLD_HOURS) {
  const hours = Number(rawHours);
  const boundedHours = Number.isInteger(hours) && hours >= 1 && hours <= 168 ? hours : DEFAULT_HOLD_HOURS;
  if (!(now instanceof Date) || Number.isNaN(now.valueOf())) throw new Error("Ungültiger Zeitpunkt.");
  return new Date(now.valueOf() + boundedHours * 60 * 60 * 1000).toISOString();
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

async function expirePendingReservations(db, nowValue) {
  await db.prepare(
    "UPDATE reservations SET status = 'cancelled' WHERE status = 'pending' AND expires_at IS NOT NULL AND expires_at <= ?",
  ).bind(nowValue).run();
}

async function occupiedRooms(db, nights, nowValue) {
  const marks = nights.map(() => "?").join(",");
  const result = await db.prepare(
    `SELECT DISTINCT rn.room_id
       FROM room_nights AS rn
       JOIN reservations AS r ON r.id = rn.reservation_id
      WHERE rn.night IN (${marks})
        AND (r.status = 'confirmed' OR (r.status = 'pending' AND (r.expires_at IS NULL OR r.expires_at > ?)))`,
  ).bind(...nights, nowValue).all();
  return new Set((result.results || []).map((row) => row.room_id));
}

function availableSelection(occupied, guests) {
  const selected = [];
  let capacity = 0;
  for (const room of ROOMS) {
    if (occupied.has(room.id)) continue;
    selected.push(room.id);
    capacity += room.capacity;
    if (capacity >= guests) return selected;
  }
  return [];
}

function safeText(value, max) {
  return typeof value === "string" ? value.trim().replace(/\s+/gu, " ").slice(0, max) : "";
}

export function trustedWriteRequest(request) {
  const expectedOrigin = new URL(request.url).origin;
  const origin = request.headers.get("origin");
  if (origin) return origin === expectedOrigin;
  return request.headers.get("sec-fetch-site") === "same-origin";
}

export async function onRequestGet({ request, env }) {
  try {
    if (!env.DB) throw new Error("Buchungsdatenbank nicht eingerichtet.");
    const url = new URL(request.url);
    const arrival = url.searchParams.get("arrival") || "";
    const departure = url.searchParams.get("departure") || "";
    const guests = normalizeGuests(url.searchParams.get("guests"));
    const nights = nightsBetween(arrival, departure);
    const nowValue = new Date().toISOString();
    const occupied = await occupiedRooms(env.DB, nights, nowValue);
    const suggestedRoomIds = availableSelection(occupied, guests);
    return json({
      ok: true,
      nights: nights.length,
      rooms: ROOMS.map((room) => ({ ...room, available: !occupied.has(room.id) })),
      suggestedRoomIds,
      canAccommodate: suggestedRoomIds.length > 0,
    });
  } catch (error) {
    return json({ ok: false, error: error instanceof Error ? error.message : "Prüfung fehlgeschlagen." }, 400);
  }
}

export async function onRequestPost({ request, env }) {
  try {
    if (!trustedWriteRequest(request)) return json({ ok: false, error: "Fremde Herkunft abgelehnt." }, 403);
    if (!env.DB) throw new Error("Buchungsdatenbank nicht eingerichtet.");
    if (!(request.headers.get("content-type") || "").includes("application/json")) {
      return json({ ok: false, error: "JSON erforderlich." }, 415);
    }
    const text = await request.text();
    if (new TextEncoder().encode(text).byteLength > 16_384) return json({ ok: false, error: "Anfrage zu groß." }, 413);
    const body = JSON.parse(text);
    if (body.reservationContext) throw new Error("Anfrage abgelehnt.");
    const started = Number(body.formStartedAt);
    if (!Number.isFinite(started) || Date.now() - started < 1500) throw new Error("Formular zu schnell abgeschickt.");

    const guests = normalizeGuests(body.guests);
    const nights = nightsBetween(body.arrival, body.departure);
    const now = new Date();
    const nowValue = now.toISOString();
    await expirePendingReservations(env.DB, nowValue);
    const occupied = await occupiedRooms(env.DB, nights, nowValue);
    const selected = Array.isArray(body.roomIds) ? [...new Set(body.roomIds)] : [];
    const roomMap = new Map(ROOMS.map((room) => [room.id, room]));
    let capacity = 0;
    for (const id of selected) {
      const room = roomMap.get(id);
      if (!room || occupied.has(id)) throw new Error("Ein Zimmer ist nicht mehr frei.");
      capacity += room.capacity;
    }
    if (!selected.length || capacity < guests) throw new Error("Bitte passende freie Zimmer wählen.");

    const name = safeText(body.guest?.name, 100);
    const email = safeText(body.guest?.email, 180).toLowerCase();
    const phone = safeText(body.guest?.phone, 60);
    const message = safeText(body.guest?.message, 1000);
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) throw new Error("Name oder E-Mail ungültig.");
    const idempotencyKey = safeText(body.idempotencyKey, 100);
    if (!/^[a-zA-Z0-9_-]{16,100}$/u.test(idempotencyKey)) throw new Error("Wiederholungsschutz ungültig.");

    const previous = await env.DB.prepare(
      "SELECT reference, status, estimated_total_cents, expires_at FROM reservations WHERE idempotency_key = ?",
    ).bind(idempotencyKey).first();
    if (previous) {
      return json({
        ok: true,
        duplicate: true,
        reference: previous.reference,
        status: previous.status,
        estimatedTotalCents: previous.estimated_total_cents,
        expiresAt: previous.expires_at,
        payment: "Überweisung oder Zahlung vor Ort",
      });
    }

    const id = crypto.randomUUID();
    const reference = `KI-${berlinDateValue(now).replaceAll("-", "")}-${id.slice(0, 8).toUpperCase()}`;
    const status = "pending";
    const breakfast = body.breakfast === true;
    const total = estimateTotalCents(guests, nights.length, breakfast);
    const expiresAt = pendingExpiry(now, env.PENDING_HOLD_HOURS);

    const statements = [
      env.DB.prepare(`INSERT INTO reservations (
        id, reference, idempotency_key, status, arrival, departure, guests, room_ids_json,
        breakfast, estimated_total_cents, guest_name, guest_email, guest_phone, guest_message,
        created_at, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
        id, reference, idempotencyKey, status, body.arrival, body.departure, guests,
        JSON.stringify(selected), breakfast ? 1 : 0, total, name, email, phone, message,
        nowValue, expiresAt,
      ),
      ...selected.flatMap((roomId) => nights.map((night) =>
        env.DB.prepare("INSERT INTO room_nights (room_id, night, reservation_id) VALUES (?, ?, ?)")
          .bind(roomId, night, id),
      )),
    ];
    try {
      await env.DB.batch(statements);
    } catch (error) {
      if (/UNIQUE|constraint/iu.test(error instanceof Error ? error.message : "")) {
        return json({ ok: false, error: "Ein Zimmer wurde gerade anderweitig belegt. Bitte erneut prüfen." }, 409);
      }
      throw error;
    }
    return json({
      ok: true,
      reference,
      status,
      estimatedTotalCents: total,
      expiresAt,
      payment: "Überweisung oder Zahlung vor Ort",
    }, 201);
  } catch (error) {
    return json({ ok: false, error: error instanceof Error ? error.message : "Reservierung fehlgeschlagen." }, 400);
  }
}
