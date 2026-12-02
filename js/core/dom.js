/**
 * Petits utilitaires DOM et formatage.
 */

/** Échappe une valeur avant injection dans du HTML. */
export function escapeHtml(valeur) {
  return String(valeur).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

/** Extrait le premier code B… d'un texte (collage, presse-papiers). */
export function extraireCode(texte) {
  const trouve = String(texte || "").toUpperCase().match(/\bB\d{4,20}\b/);
  return trouve ? trouve[0] : "";
}

/** Formate une cote sans zéros inutiles (12.40 → 12.4). */
export function formatCote(valeur) {
  const nombre = Number(valeur);
  return Number.isFinite(nombre) ? String(parseFloat(nombre.toFixed(2))) : String(valeur);
}

/** Raccourci querySelector. */
export function $(selecteur, racine = document) {
  return racine.querySelector(selecteur);
}

/** Raccourci querySelectorAll sous forme de tableau. */
export function $$(selecteur, racine = document) {
  return Array.from(racine.querySelectorAll(selecteur));
}

/** Fait défiler doucement un élément dans la vue, sans casser si non supporté. */
export function defilerVers(el, block = "nearest") {
  if (!el) return;
  try {
    el.scrollIntoView({ behavior: "smooth", block });
  } catch (e) {
    /* environnement sans scrollIntoView */
  }
}
