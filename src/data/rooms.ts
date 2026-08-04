export const rooms = [
  {
    id: "zimmer-1",
    name: "Doppelzimmer 1",
    bed: "zwei Einzelbetten",
    guests: 2,
    price: "ab 40 € pro Person",
    facts: ["eigenes Bad", "Gemeinschaftsküche", "Frühstück zubuchbar"],
  },
  {
    id: "zimmer-2",
    name: "Doppelzimmer 2",
    bed: "zwei Einzelbetten",
    guests: 2,
    price: "ab 40 € pro Person",
    facts: ["eigenes Bad", "Gemeinschaftsküche", "geeignet für Monteure"],
  },
  {
    id: "zimmer-3",
    name: "Doppelzimmer 3",
    bed: "ein Doppelbett",
    guests: 2,
    price: "ab 40 € pro Person",
    facts: ["eigenes Bad", "Gemeinschaftsküche", "ruhige Übernachtung"],
  },
] as const;
