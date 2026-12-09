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

/**
 * Published dimensions in metres (length, wingspan, height).
 * F-22: Lockheed Martin product card · Concorde: Smithsonian NASM ·
 * SR-71: National Museum of the USAF · B-2: USAF fact sheet · X-1: Smithsonian NASM.
 */
export const SPECS: Record<AircraftKind, { length: number; span: number; height: number }> = {
  raptor: { length: 18.9, span: 13.56, height: 5.08 },
  concorde: { length: 61.66, span: 25.56, height: 11.3 },
  sr71: { length: 32.74, span: 16.94, height: 5.64 },
  b2: { length: 20.9, span: 52.12, height: 5.1 },
  x1: { length: 9.42, span: 8.53, height: 3.3 },
};
