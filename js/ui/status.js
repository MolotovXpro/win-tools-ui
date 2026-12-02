/**
 * Pastille de statut serveur (en-tête).
 * Vérifie /api/ping au démarrage puis toutes les 60 s.
 */

import { API_BASE } from "../config.js";
import { apiFetch } from "../core/api.js";

let intervalle = null;

export function majStatut(etat, texte) {
  const statut = document.getElementById("srv-status");
  const label = document.getElementById("srv-label");
  if (!statut || !label) return;
  statut.dataset.state = etat;
  label.textContent = texte;
  statut.title = texte;
}

export async function verifierServeur() {
  if (!API_BASE) {
    majStatut("auth", "Non configuré");
    return;
  }
  try {
    await apiFetch("/api/ping");
    majStatut("ok", "Connecté");
  } catch (e) {
    const auth = /Session Telegram|autoris/i.test(e.message);
    majStatut(auth ? "auth" : "offline", auth ? "Non autorisé" : "Hors ligne");
  }
}

/** Démarre la vérification périodique (idempotent). */
export function demarrerSurveillanceServeur(intervalMs = 60000) {
  verifierServeur();
  if (intervalle) clearInterval(intervalle);
  intervalle = setInterval(verifierServeur, intervalMs);
}
