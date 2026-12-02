/**
 * Accès à sessionStorage tolérant aux erreurs (mode privé, quota, JSON invalide).
 */

export function lire(cle, defaut = null) {
  try {
    const brut = sessionStorage.getItem(cle);
    return brut === null ? defaut : brut;
  } catch (e) {
    return defaut;
  }
}

export function ecrire(cle, valeur) {
  try {
    sessionStorage.setItem(cle, valeur);
  } catch (e) {
    /* quota / navigation privée : on ignore */
  }
}

export function lireJson(cle, defaut) {
  const brut = lire(cle);
  if (brut === null) return defaut;
  try {
    return JSON.parse(brut);
  } catch (e) {
    return defaut;
  }
}

export function ecrireJson(cle, valeur) {
  try {
    ecrire(cle, JSON.stringify(valeur));
  } catch (e) {
    /* valeur non sérialisable : on ignore */
  }
}
