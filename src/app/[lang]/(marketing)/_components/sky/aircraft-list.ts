/** Aircraft the visitor can fly in the hero (no three.js here, so it's cheap to import). */
export const AIRCRAFT = [
  { id: "raptor", name: "F-22 Raptor" },
  { id: "concorde", name: "Concorde" },
  { id: "sr71", name: "SR-71 Blackbird" },
  { id: "b2", name: "B-2 Spirit" },
  { id: "x1", name: "Bell X-1" },
] as const;
export type AircraftKind = (typeof AIRCRAFT)[number]["id"];
export const isAircraft = (v: unknown): v is AircraftKind => AIRCRAFT.some((a) => a.id === v);
export const AIRCRAFT_KEY = "mol-aircraft";
