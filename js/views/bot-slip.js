/**
 * Bot_slip — fusion de codes de partage Winner.bet.
 */

import { icone } from "../ui/icons.js";
import { initialiserFormulaire } from "../features/bot-slip/codes-form.js";

export const botslip = {
  id: "botslip",
  label: "Bot_slip",
  icon: "ticket",
  desc: "Fusion de codes de partage Winner.bet.",

  template() {
    return (
      '<div class="panel-head">' +
        "<h2>Fusionner des tickets</h2>" +
        "<p>Combine plusieurs codes de partage Winner.bet en un seul ticket.</p>" +
      "</div>" +
      '<div id="botslip-resultat" aria-live="polite"></div>' +
      '<div class="form-card"><div id="codes-container"></div></div>' +
      '<button type="button" class="add-btn" id="btn-ajouter">' +
        icone("plus") + "<span>Ajouter un code</span>" +
      "</button>" +
      '<div class="actions">' +
        '<button type="button" class="btn-primary" id="btn-fusionner" disabled aria-busy="false">' +
          '<span id="btn-fusionner-lbl">Fusionner</span>' +
        "</button>" +
        '<p class="actions-hint" id="fusion-hint">Ajoute au moins 2 codes différents.</p>' +
      "</div>"
    );
  },

  /** Monté une seule fois : l'état des codes survit aux changements d'onglet. */
  monter(section) {
    initialiserFormulaire(section);
  }
};
