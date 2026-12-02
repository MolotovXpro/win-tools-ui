/**
 * Accueil — écran de démarrage.
 * Placeholder pour l'instant, futur tableau de bord.
 */

import { creerPlaceholder } from "./placeholder.js";

const base = creerPlaceholder({
  id: "accueil",
  label: "Accueil",
  icon: "home",
  desc: "Vue d'ensemble et accès rapides."
});

export const accueil = { ...base, home: true };
