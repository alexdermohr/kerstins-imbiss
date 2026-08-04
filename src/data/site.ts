export const site = {
  name: "Kerstins B169er Imbiss & Pension",
  shortName: "Kerstins B169er",
  founded: 1993,
  description:
    "Persönlich übernachten und gut essen in Jahnatal bei Döbeln – direkt an B169 und nahe der A14.",
  owner: "Kerstin Seifert",
  address: {
    street: "Am Wolfsgut 2",
    postalCode: "04749",
    city: "Jahnatal",
    country: "DE",
  },
  phoneDisplay: "034324 23252",
  phoneHref: "+493432423252",
  mobileDisplay: "0157 54502014",
  mobileHref: "+4915754502014",
  email: "Kerstin-privat@gmx.com",
  openingHours: [
    { days: "Montag–Donnerstag", times: ["06:00–13:30", "16:00–22:00"] },
    { days: "Freitag", times: ["06:00–13:30"] },
    { days: "Samstag–Sonntag", times: ["nach Vereinbarung / geschlossen"] },
  ],
  directions:
    "Von der A14 an der Abfahrt Döbeln-Nord abfahren. Nach etwa drei Kilometern Richtung Riesa liegt der Betrieb rechts an der B169.",
} as const;
