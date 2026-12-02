/**
 * Client HTTP de l'API WIN-TOOLS.
 * Ajoute l'initData Telegram (HMAC côté serveur) et gère timeout + erreurs JSON.
 */

import { API_BASE, DEV_TOKEN } from "../config.js";
import { tg } from "./telegram.js";

/** Vrai si l'API est configurée et qu'une authentification est disponible. */
export function apiAutorisee() {
  return Boolean(API_BASE) && Boolean((tg && tg.initData) || DEV_TOKEN);
}

/**
 * @param {string} path chemin commençant par /
 * @param {RequestInit} options
 * @returns {Promise<any>} corps JSON de la réponse
 */
export async function apiFetch(path, options = {}) {
  if (!API_BASE) {
    throw new Error("Serveur non configuré. Ouvre l'app depuis le bouton Telegram.");
  }

  const entetes = new Headers(options.headers || {});
  if (tg && tg.initData) entetes.set("X-Telegram-Init-Data", tg.initData);
  if (DEV_TOKEN) entetes.set("X-Dev-Token", DEV_TOKEN);

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);

  try {
    const reponse = await fetch(API_BASE + path, { ...options, headers: entetes, signal: ctrl.signal });
    const donnees = await reponse.json().catch(() => ({}));
    if (!reponse.ok) throw new Error(donnees.erreur || `Erreur serveur (${reponse.status})`);
    return donnees;
  } catch (e) {
    if (e.name === "AbortError") throw new Error("Délai dépassé, réessaie.");
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
