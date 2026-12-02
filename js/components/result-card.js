/**
 * Carte de résultat / erreur de fusion (Bot_slip).
 * Toutes les fonctions reçoivent le conteneur cible pour éviter les sélecteurs globaux.
 */

import { escapeHtml, formatCote, defilerVers } from "../core/dom.js";
import { icone } from "../ui/icons.js";

/** État d'attente pendant l'appel de fusion. */
export function rendreAttente(box) {
  if (!box) return;
  box.innerHTML =
    '<div class="result-card" aria-busy="true">' +
      '<div class="result-top">' +
        '<div class="result-badge"><span class="spinner" aria-hidden="true"></span></div>' +
        '<div class="result-body">' +
          '<div class="result-eyebrow">Fusion</div>' +
          '<p class="result-meta result-meta--tight"><b>Création du ticket…</b></p>' +
          '<p class="result-meta">Cela prend quelques secondes.</p>' +
        "</div>" +
      "</div>" +
    "</div>";
}

/** Carte de succès : code final, stats, copie et détails des alertes. */
export function afficherResultat(box, donnees) {
  if (!box) return;

  const alertes = Array.isArray(donnees.alertes) ? donnees.alertes : [];
  const cote = formatCote(donnees.cote_totale);
  const validite = donnees.validite_heures ? donnees.validite_heures + " h" : "48 h";

  const details = alertes.length
    ? '<details class="alertes">' +
        "<summary>" + alertes.length + " match" + (alertes.length > 1 ? "s" : "") +
          " ignoré" + (alertes.length > 1 ? "s" : "") + "</summary>" +
        "<ul>" + alertes.map((a) => "<li>" + escapeHtml(a) + "</li>").join("") + "</ul>" +
      "</details>"
    : "";

  box.innerHTML =
    '<div class="result-card">' +
      '<div class="result-top">' +
        '<div class="result-badge">' + icone("check-circle") + "</div>" +
        '<div class="result-body">' +
          '<div class="result-eyebrow">Ticket fusionné</div>' +
          '<p class="result-code">' + escapeHtml(donnees.code_final) + "</p>" +
          '<p class="result-meta">' +
            "<span><b>" + escapeHtml(donnees.nb_matchs) + "</b> matchs</span>" +
            "<span>Cote <b>" + escapeHtml(cote) + "</b></span>" +
            "<span>Valable <b>" + escapeHtml(validite) + "</b></span>" +
          "</p>" +
        "</div>" +
      "</div>" +
      '<div class="result-actions">' +
        '<button type="button" class="btn-secondary btn-secondary--accent" data-action="copier-resultat">' +
          icone("copy") + "<span>Copier</span>" +
        "</button>" +
        (alertes.length
          ? '<button type="button" class="btn-secondary" data-action="details-resultat" ' +
            'aria-expanded="false">Détails (' + alertes.length + ")</button>"
          : "") +
      "</div>" +
      details +
    "</div>";

  defilerVers(box.querySelector(".result-card"), "start");
}

/** Carte d'erreur avec bouton Réessayer. */
export function afficherErreur(box, message, alertes) {
  if (!box) return;

  const liste = Array.isArray(alertes) ? alertes : [];
  const details = liste.length
    ? '<details class="alertes"><summary>' + liste.length + " match(s) ignoré(s)</summary><ul>" +
        liste.map((a) => "<li>" + escapeHtml(a) + "</li>").join("") + "</ul></details>"
    : "";

  box.innerHTML =
    '<div class="result-card result-card--erreur" role="alert">' +
      '<div class="result-top">' +
        '<div class="result-badge">' + icone("alert") + "</div>" +
        '<div class="result-body">' +
          '<div class="result-eyebrow">Fusion impossible</div>' +
          '<p class="result-meta result-meta--erreur">' + escapeHtml(message) + "</p>" +
        "</div>" +
      "</div>" +
      '<div class="result-actions">' +
        '<button type="button" class="btn-secondary" data-action="reessayer">' +
          icone("refresh") + "<span>Réessayer</span>" +
        "</button>" +
      "</div>" +
      details +
    "</div>";

  defilerVers(box.querySelector(".result-card"), "nearest");
}
