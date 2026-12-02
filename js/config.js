/**
 * Configuration dérivée de l'URL et de sessionStorage.
 * L'URL de l'API et le jeton de dev sont mémorisés pour survivre au reload de la WebView.
 */

import { lire, ecrire } from "./core/storage.js";

const PARAMS = new URLSearchParams(window.location.search);

const API_PARAM = PARAMS.get("api");
if (API_PARAM) ecrire("win_api", API_PARAM);

const API_BASE = (API_PARAM || lire("win_api", "") || "").replace(/\/+$/, "");

const DEV_PARAM = PARAMS.get("dev");
if (DEV_PARAM) ecrire("win_dev", DEV_PARAM);

const DEV_TOKEN = lire("win_dev", "") || "";

/* Validation des codes de partage Winner.bet */
const CODE_RE = /^B\d{4,20}$/;
const MAX_CODES = 20;

/* Clés de sessionStorage */
const STORAGE_KEYS = {
  tab: "win_tab",
  codes: "win_codes",
  api: "win_api",
  dev: "win_dev"
};

export { API_BASE, DEV_TOKEN, CODE_RE, MAX_CODES, STORAGE_KEYS };
