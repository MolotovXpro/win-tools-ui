/**
 * Copie dans le presse-papiers avec repli sur execCommand.
 */

import { haptique } from "./telegram.js";
import { toast } from "../ui/toast.js";

export async function copierTexte(texte) {
  const valeur = String(texte || "");
  if (!valeur) return;

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(valeur);
    } else {
      const zone = document.createElement("textarea");
      zone.value = valeur;
      zone.setAttribute("readonly", "");
      zone.style.position = "fixed";
      zone.style.opacity = "0";
      document.body.appendChild(zone);
      zone.select();
      const ok = document.execCommand && document.execCommand("copy");
      zone.remove();
      if (!ok) throw new Error("copy");
    }
    haptique("success");
    toast("Code copié.", "success");
  } catch (e) {
    haptique("error");
    toast("Copie impossible. Sélectionne le code manuellement.", "error");
  }
}
