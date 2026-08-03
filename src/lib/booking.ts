const rawProvider = (import.meta.env.PUBLIC_BOOKING_PROVIDER || "demo").toLowerCase();

export type BookingProvider = "demo" | "sirvoy" | "beds24" | "off";

const provider: BookingProvider = ["demo", "sirvoy", "beds24", "off"].includes(rawProvider)
  ? (rawProvider as BookingProvider)
  : "demo";

export const booking = {
  provider,
  enabled: provider !== "off",
  url: import.meta.env.PUBLIC_BOOKING_URL || "",
  embedUrl: import.meta.env.PUBLIC_BOOKING_EMBED_URL || "",
  isDemo: provider === "demo" || (!import.meta.env.PUBLIC_BOOKING_URL && !import.meta.env.PUBLIC_BOOKING_EMBED_URL),
} as const;
