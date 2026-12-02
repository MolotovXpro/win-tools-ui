/**
 * Registre des vues.
 * L'ordre du tableau = ordre de la bottom bar (avec Accueil au centre).
 */

import { botslip } from "./bot-slip.js";
import { tipster } from "./tipster.js";
import { accueil } from "./home.js";
import { buildbet } from "./build-bet.js";
import { historique } from "./history.js";

export const VUES = [botslip, tipster, accueil, buildbet, historique];

/** Vue d'accueil (utilisée comme repli si l'id est inconnu). */
export const VUE_ACCUEIL = VUES.find((v) => v.home) || VUES[0];

/** Ordre de la sidebar : Accueil d'abord, puis les autres. */
export function ordreSidebar() {
  return VUES.filter((v) => v.home).concat(VUES.filter((v) => !v.home));
}
