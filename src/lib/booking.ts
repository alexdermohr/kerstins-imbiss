const rawMode = (import.meta.env.PUBLIC_BOOKING_MODE || "demo").toLowerCase();
export type BookingMode = "demo" | "direct" | "off";
export const booking = {
  mode: (["demo", "direct", "off"].includes(rawMode) ? rawMode : "demo") as BookingMode,
  isDemo: rawMode !== "direct",
} as const;
