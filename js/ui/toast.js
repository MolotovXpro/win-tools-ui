/**
 * Toasts empilés en bas de l'écran (succès / erreur / info).
 */

import { escapeHtml } from "../core/dom.js";
import { icone } from "./icons.js";

const MAX_TOASTS = 3;
const DUREE_DEFAUT = 3400;

/**
 * @param {string} message
 * @param {"info"|"success"|"error"} type
 * @param {number} duree en ms
 */
export function toast(message, type = "info", duree = DUREE_DEFAUT) {
  const zone = document.getElementById("toasts");
  if (!zone) return;

  while (zone.children.length >= MAX_TOASTS) zone.firstElementChild.remove();

  const el = document.createElement("div");
  el.className = "toast";
  el.dataset.type = type;
  el.setAttribute("role", type === "error" ? "alert" : "status");
  el.innerHTML = icone(type === "success" ? "check-circle" : type === "error" ? "alert" : "info") +
    "<span>" + escapeHtml(message) + "</span>";

  const retirer = () => {
    if (!el.isConnected) return;
    el.classList.add("toast--sortie");
    setTimeout(() => el.remove(), 180);
  };

  el.addEventListener("click", retirer);
  zone.appendChild(el);
  setTimeout(retirer, duree);
}
