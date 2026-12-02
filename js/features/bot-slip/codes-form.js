/**
 * Formulaire Bot_slip : lignes de codes, validation auto, doublons et fusion.
 * Le module est monté une seule fois dans la section #tab-botslip et conserve son état.
 */

import { API_BASE, CODE_RE, MAX_CODES, STORAGE_KEYS } from "../../config.js";
import { apiAutorisee, apiFetch } from "../../core/api.js";
import { escapeHtml, extraireCode, formatCote, defilerVers } from "../../core/dom.js";
import { haptique } from "../../core/telegram.js";
import { lireJson, ecrireJson } from "../../core/storage.js";
import { copierTexte } from "../../core/clipboard.js";
import { icone } from "../../ui/icons.js";
import { toast } from "../../ui/toast.js";
import { rendreAttente, afficherResultat, afficherErreur } from "../../components/result-card.js";

/** État local du formulaire (une instance par montage). */
const etat = {
  lignes: [],
  fusionEnCours: false,
  compteur: 0
};

/* ---------- Lecture de l'état ---------- */

function codesSaisis() {
  return etat.lignes
    .map((ligne) => ligne.input.value.trim().toUpperCase())
    .filter(Boolean);
}

function codesUniquesValides() {
  return [...new Set(codesSaisis().filter((code) => CODE_RE.test(code)))];
}

function codeExisteAilleurs(code, sauf) {
  return etat.lignes.some((ligne) => (
    ligne !== sauf && ligne.input.value.trim().toUpperCase() === code
  ));
}

/* ---------- Persistance ---------- */

function sauverCodes() {
  ecrireJson(STORAGE_KEYS.codes, codesSaisis());
}

function chargerCodes() {
  const brut = lireJson(STORAGE_KEYS.codes, []);
  if (!Array.isArray(brut)) return [];
  return brut
    .filter((code) => typeof code === "string")
    .map((code) => code.trim().toUpperCase())
    .slice(0, MAX_CODES);
}

/* ---------- Rendu du CTA ---------- */

function majCTA() {
  const root = etat.root;
  const bouton = root.querySelector("#btn-fusionner");
  const libelle = root.querySelector("#btn-fusionner-lbl");
  const hint = root.querySelector("#fusion-hint");
  const ajouter = root.querySelector("#btn-ajouter");
  if (!bouton || !libelle || !hint) return;

  const saisies = codesSaisis();
  const valides = saisies.filter((code) => CODE_RE.test(code));
  const uniques = [...new Set(valides)];
  const doublons = valides.length - uniques.length;
  const autorise = apiAutorisee();
  const pret = autorise && uniques.length >= 2 && !etat.fusionEnCours;

  bouton.disabled = !pret;
  bouton.setAttribute("aria-busy", etat.fusionEnCours ? "true" : "false");

  if (etat.fusionEnCours) {
    libelle.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>Fusion en cours…</span>';
  } else if (uniques.length >= 2) {
    libelle.innerHTML = icone("refresh") + "<span>Fusionner · " + uniques.length + " codes</span>";
  } else {
    libelle.innerHTML = icone("refresh") + "<span>Fusionner</span>";
  }

  if (!autorise) {
    hint.textContent = API_BASE
      ? "Ouvre l'app depuis Telegram pour autoriser l'accès."
      : "Serveur non configuré : ouvre l'app depuis Telegram.";
  } else if (etat.fusionEnCours) {
    hint.textContent = "Création du ticket chez Winner.bet…";
  } else if (uniques.length < 2) {
    hint.textContent = "Ajoute au moins 2 codes différents.";
  } else if (valides.length < saisies.length) {
    hint.textContent = "Un code n'a pas le bon format (B + chiffres).";
  } else if (doublons > 0) {
    hint.textContent = "Les doublons seront fusionnés une seule fois.";
  } else {
    hint.textContent = "Vérifie les codes puis lance la fusion.";
  }

  if (ajouter) {
    ajouter.disabled = etat.lignes.length >= MAX_CODES || etat.fusionEnCours;
  }

  etat.lignes.forEach((ligne) => {
    ligne.input.disabled = etat.fusionEnCours;
    const retirer = ligne.el.querySelector(".remove-btn");
    const coller = ligne.el.querySelector('[data-action="coller"]');
    if (retirer) retirer.disabled = etat.fusionEnCours;
    if (coller) coller.disabled = etat.fusionEnCours;
  });

  sauverCodes();
}

/* ---------- Statut d'une ligne ---------- */

function majStatutLigne(ligne, statut, message) {
  ligne.statut = statut;
  ligne.status.dataset.state = statut;
  ligne.input.setAttribute("aria-invalid", statut === "error" ? "true" : "false");

  if (statut === "loading") {
    ligne.status.innerHTML =
      '<span class="spinner" aria-hidden="true"></span><span>' + escapeHtml(message) + "</span>";
  } else if (statut === "ok") {
    ligne.status.innerHTML = icone("check-circle") + "<span>" + escapeHtml(message) + "</span>";
  } else if (statut === "error" || statut === "duplicate") {
    ligne.status.innerHTML = icone("alert") + "<span>" + escapeHtml(message) + "</span>";
  } else {
    ligne.status.innerHTML = "";
  }
}

function rafraichirDoublons() {
  const comptes = new Map();
  etat.lignes.forEach((ligne) => {
    const code = ligne.input.value.trim().toUpperCase();
    if (code) comptes.set(code, (comptes.get(code) || 0) + 1);
  });

  etat.lignes.forEach((ligne) => {
    const code = ligne.input.value.trim().toUpperCase();
    if (!code || ligne.statut === "loading") return;
    const duplique = (comptes.get(code) || 0) > 1;
    if (duplique && ligne.statut !== "duplicate") {
      majStatutLigne(ligne, "duplicate", "Ce code est déjà présent dans la liste.");
    } else if (!duplique && ligne.statut === "duplicate") {
      majStatutLigne(ligne, "idle", "");
    }
  });
}

function renumerer() {
  etat.lignes.forEach((ligne, index) => {
    ligne.el.querySelector(".code-lbl").textContent = "Code " + (index + 1);
  });
}

/* ---------- Validation d'une ligne ---------- */

async function verifierLigne(ligne) {
  const code = ligne.input.value.trim().toUpperCase();
  if (!code) {
    majStatutLigne(ligne, "idle", "");
    majCTA();
    return;
  }
  ligne.input.value = code;

  if (!CODE_RE.test(code)) {
    majStatutLigne(ligne, "error", "Format attendu : B suivi de chiffres (ex. B699485873).");
    majCTA();
    return;
  }
  if (codeExisteAilleurs(code, ligne)) {
    majStatutLigne(ligne, "duplicate", "Ce code est déjà présent dans la liste.");
    majCTA();
    return;
  }
  if (!apiAutorisee()) {
    majStatutLigne(ligne, "idle", "");
    majCTA();
    return;
  }

  const seq = ++ligne.seq;
  majStatutLigne(ligne, "loading", "Vérification…");
  majCTA();

  try {
    const reponse = await apiFetch("/api/botslip/valider", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code })
    });

    if (seq !== ligne.seq) return;

    if (reponse.ok) {
      ligne.nb = reponse.nb_matchs;
      ligne.cote = reponse.cote;
      majStatutLigne(
        ligne,
        "ok",
        "Valide · " + reponse.nb_matchs + " match" + (reponse.nb_matchs > 1 ? "s" : "") +
        " · cote " + formatCote(reponse.cote)
      );
    } else {
      majStatutLigne(ligne, "error", reponse.erreur || "Code invalide.");
    }
  } catch (e) {
    if (seq !== ligne.seq) return;
    majStatutLigne(ligne, "error", e.message);
  }

  majCTA();
}

/* ---------- Saisie / collage / suppression ---------- */

function surSaisie(ligne) {
  const brut = ligne.input.value;
  const majuscule = brut.toUpperCase();
  if (majuscule !== brut) {
    const curseur = ligne.input.selectionStart;
    ligne.input.value = majuscule;
    try { ligne.input.setSelectionRange(curseur, curseur); } catch (e) { /* ignore */ }
  }

  clearTimeout(ligne.timer);
  ligne.seq += 1; // invalide une vérification en cours
  ligne.nb = null;
  ligne.cote = null;
  majStatutLigne(ligne, "idle", "");
  rafraichirDoublons();
  majCTA();

  const code = ligne.input.value.trim().toUpperCase();
  if (code && CODE_RE.test(code)) {
    ligne.timer = setTimeout(() => verifierLigne(ligne), 600);
  }
}

function surPerteFocus(ligne) {
  const code = ligne.input.value.trim().toUpperCase();
  if (!code) return;
  ligne.input.value = code;

  if (!CODE_RE.test(code)) {
    majStatutLigne(ligne, "error", "Format attendu : B suivi de chiffres (ex. B699485873).");
    majCTA();
    return;
  }
  if (ligne.statut === "idle") {
    clearTimeout(ligne.timer);
    verifierLigne(ligne);
  }
}

async function collerDans(ligne) {
  try {
    const texte = await navigator.clipboard.readText();
    const code = extraireCode(texte);
    if (!code) {
      toast("Aucun code B… trouvé dans le presse-papiers.", "info");
      ligne.input.focus();
      return;
    }
    ligne.input.value = code;
    surSaisie(ligne);
    clearTimeout(ligne.timer);
    verifierLigne(ligne);
    haptique("selection");
  } catch (e) {
    ligne.input.focus();
    toast("Colle le code manuellement (appui long → Coller).", "info");
  }
}

function supprimerLigne(ligne) {
  clearTimeout(ligne.timer);
  ligne.seq += 1;
  etat.lignes = etat.lignes.filter((l) => l !== ligne);
  ligne.el.remove();

  if (!etat.lignes.length) ajouterLigne();

  renumerer();
  rafraichirDoublons();
  majCTA();
  haptique("selection");
}

/* ---------- Création d'une ligne ---------- */

function ajouterLigne(valeur = "", options = {}) {
  if (etat.lignes.length >= MAX_CODES) {
    toast("Maximum " + MAX_CODES + " codes par fusion.", "info");
    return null;
  }

  const ligne = {
    id: ++etat.compteur,
    statut: "idle",
    seq: 0,
    timer: null,
    nb: null,
    cote: null
  };

  const el = document.createElement("div");
  el.className = "code-row";
  el.dataset.ligne = String(ligne.id);
  el.innerHTML =
    '<div class="code-row-head"><span class="code-lbl">Code</span></div>' +
    '<button type="button" class="remove-btn" aria-label="Retirer ce code">' + icone("x") + "</button>" +
    '<div class="field">' +
      '<input type="text" inputmode="text" autocomplete="off" autocapitalize="characters" ' +
        'spellcheck="false" placeholder="B699485873" aria-label="Code Winner.bet" maxlength="24">' +
      '<button type="button" class="icon-btn" data-action="coller" ' +
        'aria-label="Coller depuis le presse-papiers" title="Coller">' +
        icone("paste") +
      "</button>" +
    "</div>" +
    '<div class="code-status" data-state="idle" role="status"></div>';

  ligne.el = el;
  ligne.input = el.querySelector("input");
  ligne.status = el.querySelector(".code-status");

  if (valeur) ligne.input.value = String(valeur).toUpperCase();

  el.querySelector(".remove-btn").addEventListener("click", () => supprimerLigne(ligne));
  el.querySelector('[data-action="coller"]').addEventListener("click", () => collerDans(ligne));

  ligne.input.addEventListener("input", () => surSaisie(ligne));
  ligne.input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !(e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      clearTimeout(ligne.timer);
      verifierLigne(ligne);
    }
  });
  ligne.input.addEventListener("blur", () => surPerteFocus(ligne));
  ligne.input.addEventListener("paste", (e) => {
    const texte = (e.clipboardData && e.clipboardData.getData("text")) || "";
    const code = extraireCode(texte);
    if (!code) return;
    e.preventDefault();
    ligne.input.value = code;
    surSaisie(ligne);
    clearTimeout(ligne.timer);
    verifierLigne(ligne);
  });

  etat.lignes.push(ligne);
  etat.root.querySelector("#codes-container").appendChild(el);
  renumerer();
  rafraichirDoublons();
  majCTA();

  if (options.focus) ligne.input.focus();
  return ligne;
}

/* ---------- Fusion ---------- */

async function lancerFusion() {
  if (etat.fusionEnCours) return;

  const codes = codesUniquesValides();
  if (codes.length < 2) {
    toast("Ajoute au moins 2 codes différents.", "info");
    return;
  }

  const malForme = etat.lignes.find((ligne) => {
    const code = ligne.input.value.trim().toUpperCase();
    return code && !CODE_RE.test(code);
  });
  if (malForme) {
    malForme.input.focus();
    toast("Un code a un format invalide.", "error");
    return;
  }
  if (!apiAutorisee()) {
    toast(
      API_BASE ? "Ouvre l'app depuis Telegram pour autoriser l'accès." : "Serveur non configuré.",
      "error"
    );
    return;
  }

  const box = etat.root.querySelector("#botslip-resultat");

  etat.fusionEnCours = true;
  majCTA();
  rendreAttente(box);
  haptique("impact");

  try {
    const reponse = await apiFetch("/api/botslip/fusionner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codes })
    });

    if (reponse.ok) {
      afficherResultat(box, reponse);
      haptique("success");
      toast("Ticket fusionné.", "success");
    } else {
      afficherErreur(box, reponse.erreur || "Fusion impossible.", reponse.alertes);
      haptique("error");
      toast(reponse.erreur || "Fusion impossible.", "error");
    }
  } catch (e) {
    afficherErreur(box, e.message, []);
    haptique("error");
    toast(e.message, "error");
  } finally {
    etat.fusionEnCours = false;
    majCTA();
  }
}

function basculerDetails(bouton) {
  const root = etat.root;
  const details = root.querySelector("#botslip-resultat .alertes");
  if (!details) return;
  details.open = !details.open;
  bouton.setAttribute("aria-expanded", details.open ? "true" : "false");
  const nombre = details.querySelectorAll("li").length;
  bouton.textContent = details.open ? "Masquer les détails" : "Détails (" + nombre + ")";
}

/* ---------- Montage ---------- */

/**
 * Initialise le formulaire dans sa section.
 * @param {HTMLElement} root section#tab-botslip
 */
export function initialiserFormulaire(root) {
  if (!root || !root.querySelector("#codes-container")) return;

  etat.root = root;
  etat.lignes = [];
  etat.fusionEnCours = false;
  etat.compteur = 0;

  root.querySelector("#btn-ajouter").addEventListener("click", () => {
    const ligne = ajouterLigne("", { focus: true });
    if (ligne) {
      haptique("selection");
      defilerVers(ligne.el, "nearest");
    }
  });

  root.querySelector("#btn-fusionner").addEventListener("click", lancerFusion);

  root.querySelector("#botslip-resultat").addEventListener("click", (e) => {
    const bouton = e.target.closest("[data-action]");
    if (!bouton) return;

    if (bouton.dataset.action === "copier-resultat") {
      const code = root.querySelector("#botslip-resultat .result-code");
      copierTexte(code ? code.textContent : "");
    } else if (bouton.dataset.action === "details-resultat") {
      basculerDetails(bouton);
    } else if (bouton.dataset.action === "reessayer") {
      lancerFusion();
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      if (!root.hidden) {
        e.preventDefault();
        lancerFusion();
      }
    }
  });

  const sauves = chargerCodes();
  const depart = sauves.length ? sauves : ["", ""];
  if (depart.length === 1) depart.push("");
  depart.slice(0, MAX_CODES).forEach((code) => ajouterLigne(code));

  majCTA();
}
