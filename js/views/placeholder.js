/**
 * Vue placeholder réutilisable (écrans pas encore développés).
 */

import { icone } from "../ui/icons.js";

/**
 * @param {{id:string, label:string, icon:string, desc:string}} meta
 * @returns {{id:string,label:string,icon:string,desc:string,template:()=>string}}
 */
export function creerPlaceholder({ id, label, icon, desc }) {
  return {
    id,
    label,
    icon,
    desc,
    template() {
      return (
        '<div class="panel-head"><h2>' + label + "</h2><p>" + desc + "</p></div>" +
        '<div class="placeholder">' +
          '<div class="placeholder-ico">' + icone(icon) + "</div>" +
          '<p class="placeholder-title">Écran en construction</p>' +
          '<p class="placeholder-text">Il sera rempli à la prochaine étape.</p>' +
        "</div>"
      );
    }
  };
}
