/**
 * Tipster — pronostics et sélections du jour (placeholder).
 */

import { creerPlaceholder } from "./placeholder.js";

const base = creerPlaceholder({
  id: "tipster",
  label: "Tipster",
  icon: "trophy",
  desc: "Pronostics et sélections du jour."
});

export const tipster = { ...base };
