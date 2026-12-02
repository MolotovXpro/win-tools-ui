/**
 * Navigation SPA par onglets.
 * - Chaque vue est montée une seule fois (les panneaux sont masqués/affichés).
 * - Bottom bar sur mobile, sidebar dès 720 px.
 * - Onglet actif mémorisé dans sessionStorage.
 */

import { VUES, VUE_ACCUEIL, ordreSidebar } from "../views/index.js";
import { STORAGE_KEYS } from "../config.js";
import { lire, ecrire } from "../core/storage.js";
import { icone } from "../ui/icons.js";
import { haptique } from "../core/telegram.js";

/** Construit un bouton d'onglet. */
function creerBouton(vue, prefixe) {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "tab" + (vue.home ? " tab--home" : "");
  bouton.id = prefixe + vue.id;
  bouton.dataset.tab = vue.id;
  bouton.setAttribute("role", "tab");
  bouton.setAttribute("aria-selected", "false");
  bouton.setAttribute("aria-controls", "tab-" + vue.id);
  bouton.tabIndex = -1;
  bouton.innerHTML =
    '<span class="ico-wrap">' + icone(vue.icon) + "</span>" +
    '<span class="lbl">' + vue.label + "</span>";
  return bouton;
}

function rendreNav(conteneur, prefixe, vues) {
  if (!conteneur) return;
  conteneur.innerHTML = "";
  vues.forEach((vue) => conteneur.appendChild(creerBouton(vue, prefixe)));
}

/** Crée les panneaux et monte les vues qui ont besoin d'initialisation. */
function rendrePanneaux(content) {
  VUES.forEach((vue) => {
    const section = document.createElement("section");
    section.className = "panel";
    section.id = "tab-" + vue.id;
    section.setAttribute("role", "tabpanel");
    section.setAttribute("aria-label", vue.label);
    section.hidden = true;
    section.innerHTML = vue.template();
    content.appendChild(section);
    if (typeof vue.monter === "function") vue.monter(section);
  });
}

function surClicOnglet(e) {
  const bouton = e.target.closest('[role="tab"]');
  if (!bouton) return;
  switchTab(bouton.dataset.tab);
}

/** Navigation clavier flèches / Home / End dans une tablist. */
function activerClavier(nav) {
  nav.addEventListener("keydown", (e) => {
    const bouton = e.target.closest('[role="tab"]');
    if (!bouton) return;

    const items = Array.from(nav.querySelectorAll('[role="tab"]'));
    const index = items.indexOf(bouton);
    let suivant = null;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") suivant = (index + 1) % items.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") suivant = (index - 1 + items.length) % items.length;
    else if (e.key === "Home") suivant = 0;
    else if (e.key === "End") suivant = items.length - 1;
    if (suivant === null) return;

    e.preventDefault();
    const destination = items[suivant];
    switchTab(destination.dataset.tab);
    destination.focus();
  });
}

/**
 * Active un onglet.
 * @param {string} id
 * @param {{silent?: boolean}} options silent = pas de vibration
 */
export function switchTab(id, options = {}) {
  const cible = VUES.find((v) => v.id === id) || VUE_ACCUEIL;

  document.querySelectorAll('[role="tab"]').forEach((bouton) => {
    const actif = bouton.dataset.tab === cible.id;
    bouton.setAttribute("aria-selected", actif ? "true" : "false");
    bouton.tabIndex = actif ? 0 : -1;
  });

  document.querySelectorAll('[role="tabpanel"]').forEach((panneau) => {
    panneau.hidden = panneau.id !== "tab-" + cible.id;
  });

  const titre = document.getElementById("topbar-title");
  if (titre) titre.textContent = cible.label;
  document.title = "WIN-TOOLS — " + cible.label;

  ecrire(STORAGE_KEYS.tab, cible.id);

  if (!options.silent) haptique("selection");
}

/** Initialise la navigation complète. */
export function demarrerNavigation() {
  const content = document.getElementById("content");
  if (!content) return;

  rendreNav(document.getElementById("nav-side"), "side-", ordreSidebar());
  rendreNav(document.getElementById("nav-bottom"), "bottom-", VUES);
  rendrePanneaux(content);

  document.querySelectorAll('[role="tablist"]').forEach(activerClavier);
  document.addEventListener("click", surClicOnglet);

  switchTab(lire(STORAGE_KEYS.tab, VUE_ACCUEIL.id), { silent: true });
}
