/**
 * Point d'entrée de la Mini App WIN-TOOLS.
 * Assemble les modules : thème Telegram, navigation, bannière et statut serveur.
 */

import { initialiserTelegram } from "./core/telegram.js";
import { demarrerNavigation } from "./ui/navigation.js";
import { afficherBanniereSiNecessaire } from "./ui/banner.js";
import { demarrerSurveillanceServeur } from "./ui/status.js";

function demarrer() {
  initialiserTelegram();
  demarrerNavigation();
  afficherBanniereSiNecessaire();
  demarrerSurveillanceServeur();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", demarrer, { once: true });
} else {
  demarrer();
}
