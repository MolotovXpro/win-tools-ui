/**
 * Bannière d'alerte affichée quand l'API ou l'authentification manque.
 */

import { API_BASE, DEV_TOKEN } from "../config.js";
import { tg } from "../core/telegram.js";

export function afficherBanniereSiNecessaire() {
  const banniere = document.getElementById("banner");
  if (!banniere) return;

  let message = "";
  if (!API_BASE) {
    message = "⚠️ Serveur non configuré : ouvre la Mini App depuis le bouton du bot Telegram.";
  } else if (!(tg && tg.initData) && !DEV_TOKEN) {
    message = "🔒 Ouvre cette Mini App depuis le bouton du bot Telegram pour autoriser l'accès.";
  }

  banniere.hidden = !message;
  banniere.textContent = message;
}
