/**
 * Intégration Telegram WebApp : SDK, thème et retour haptique.
 */

export const tg = window.Telegram ? window.Telegram.WebApp : null;

/** Palettes de secours si Telegram ne fournit pas themeParams. */
const PALETTES = {
  dark: {
    bg: "#0f172a", surface: "#1a2438", surface2: "#243047",
    text: "#f8fafc", hint: "#94a3b8", link: "#60a5fa",
    accent: "#22c55e", accentText: "#052e16", danger: "#f87171",
    warning: "#f59e0b",
    border: "rgba(148, 163, 184, 0.18)"
  },
  light: {
    bg: "#ffffff", surface: "#f4f5f8", surface2: "#e9ebf1",
    text: "#0f172a", hint: "#5f6b7a", link: "#2563eb",
    accent: "#16a34a", accentText: "#ffffff", danger: "#dc2626",
    warning: "#b45309",
    border: "rgba(15, 23, 42, 0.12)"
  }
};

/** Applique le thème du client (ou la préférence système hors Telegram). */
export function appliquerTheme() {
  const tp = (tg && tg.themeParams) || {};
  const scheme = tg && tg.colorScheme
    ? tg.colorScheme
    : (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  const base = PALETTES[scheme] || PALETTES.dark;

  const vars = {
    "--bg": tp.bg_color || base.bg,
    "--surface": tp.secondary_bg_color || base.surface,
    "--surface-2": tp.section_bg_color || base.surface2,
    "--text": tp.text_color || base.text,
    "--hint": tp.hint_color || base.hint,
    "--link": tp.link_color || base.link,
    "--accent": base.accent,
    "--accent-text": base.accentText,
    "--danger": tp.destructive_text_color || base.danger,
    "--warning": base.warning,
    "--border": base.border
  };

  const root = document.documentElement.style;
  Object.keys(vars).forEach((cle) => root.setProperty(cle, vars[cle]));
  document.documentElement.dataset.scheme = scheme;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", vars["--surface"]);

  if (tg) {
    try {
      if (tg.setHeaderColor) tg.setHeaderColor(tp.secondary_bg_color || base.surface);
      if (tg.setBackgroundColor) tg.setBackgroundColor(tp.bg_color || base.bg);
    } catch (e) {
      /* API non supportée par cette version du client */
    }
  }
}

/** Initialise le SDK ; à appeler une fois au démarrage. */
export function initialiserTelegram() {
  if (!tg) return;
  tg.ready();
  tg.expand();
  appliquerTheme();
  if (typeof tg.onEvent === "function") tg.onEvent("themeChanged", appliquerTheme);
}

/**
 * Retour haptique.
 * @param {"success"|"error"|"impact"|"selection"} type
 */
export function haptique(type) {
  if (!(tg && tg.HapticFeedback)) return;
  try {
    if (type === "success" || type === "error") {
      tg.HapticFeedback.notificationOccurred(type);
    } else if (type === "impact") {
      tg.HapticFeedback.impactOccurred("light");
    } else {
      tg.HapticFeedback.selectionChanged();
    }
  } catch (e) {
    /* API non supportée */
  }
}
