/**
 * Build Bet — combinés sur un même match (placeholder).
 */

import { creerPlaceholder } from "./placeholder.js";

const base = creerPlaceholder({
  id: "buildbet",
  label: "Build Bet",
  icon: "tool",
  desc: "Combinés sur un même match."
});

export const buildbet = { ...base };
