import "server-only";
import type { Locale } from "./config";
import type { Dict } from "./dictionaries/en";

// Each dictionary is a separate chunk and never ships to the browser.
// Client components receive only the slice they need as props.
const dictionaries: Record<Locale, () => Promise<Dict>> = {
  en: () => import("./dictionaries/en").then((m) => m.en),
  fr: () => import("./dictionaries/fr").then((m) => m.fr),
};

export const getDictionary = async (locale: Locale): Promise<Dict> => dictionaries[locale]();

export type { Dict };
