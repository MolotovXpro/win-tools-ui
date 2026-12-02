/**
 * Historique — derniers tickets fusionnés (placeholder).
 */

import { creerPlaceholder } from "./placeholder.js";

const base = creerPlaceholder({
  id: "historique",
  label: "Historique",
  icon: "history",
  desc: "Tes derniers tickets fusionnés."
});

export const historique = { ...base };
