# win-tools-ui — Mini App Telegram WIN-TOOLS RDC

Frontend statique (HTML/CSS/JS) de la Mini App, déployé via GitHub Pages :
**https://molotovxpro.github.io/win-tools-ui/**

## Architecture

Aucun build : modules ES natifs + feuilles CSS séparées, directement servis par GitHub Pages.

```
win-tools-ui/
├── index.html                 coquille : header, navigation, conteneurs
├── assets/
│   └── favicon.svg
├── css/
│   ├── tokens.css             variables (couleurs, typo, espacements, rayons)
│   ├── base.css               reset, accessibilité, focus
│   ├── layout.css             shell responsive (topbar, sidebar, bottom bar)
│   ├── components.css         onglets, placeholders, toasts
│   └── views/
│       └── bot-slip.css       styles de l'écran Bot_slip
└── js/
    ├── app.js                 point d'entrée
    ├── config.js              URL API, jeton dev, constantes
    ├── core/
    │   ├── api.js             apiFetch + contrôle d'autorisation
    │   ├── clipboard.js       copie avec repli
    │   ├── dom.js             helpers DOM et formatage
    │   ├── storage.js         sessionStorage tolérant aux erreurs
    │   └── telegram.js        SDK, thème, haptique
    ├── components/
    │   └── result-card.js     carte résultat / erreur
    ├── features/
    │   └── bot-slip/
    │       └── codes-form.js  lignes, validation, doublons, fusion
    ├── ui/
    │   ├── banner.js          bannière de configuration
    │   ├── icons.js           icônes SVG
    │   ├── navigation.js      onglets SPA + clavier
    │   ├── status.js          pastille serveur
    │   └── toast.js           notifications
    └── views/
        ├── index.js           registre et ordre des vues
        ├── bot-slip.js
        ├── home.js
        ├── tipster.js
        ├── build-bet.js
        ├── history.js
        └── placeholder.js
```

Chaque vue expose `{ id, label, icon, desc, home?, template(), monter?() }`.
`template()` retourne le balisage, `monter()` n'est appelé qu'une fois au démarrage :
l'état (codes saisis, résultat) est donc conservé quand on change d'onglet.
Ajouter un écran = un fichier dans `js/views/` + une entrée dans `js/views/index.js`.

## Navigation

Cinq onglets : **Bot_slip**, **Tipster**, **Accueil** (centré sur mobile),
**Build Bet**, **Historique**. La bottom bar s'affiche sur mobile, la sidebar sur
les écrans ≥ 720 px. L'onglet actif est mémorisé en `sessionStorage` et l'accueil
est l'écran de démarrage.

Les écrans sont pour l'instant des placeholders, sauf **Bot_slip** qui est
opérationnel.

## Bot_slip

- Chaque code est validé automatiquement (600 ms après la saisie) via
  `/api/botslip/valider`.
- Les doublons sont signalés immédiatement et ne comptent qu'une fois.
- La fusion (`Ctrl`/`Cmd` + `Entrée` ou bouton) appelle `/api/botslip/fusionner`.
- Le résultat affiche le code final, le nombre de matchs, la cote et la validité ;
  un bouton copie le code et les matchs ignorés sont repliés dans « Détails ».
- Les codes saisis sont conservés dans `sessionStorage` (rechargement de la WebView).

## Fonctionnement

- Le bot Telegram ouvre cette page dans une WebApp avec le paramètre `?api=<url-du-tunnel>`.
- L'URL de l'API est mémorisée dans `sessionStorage` pour survivre à un rechargement de la WebView.
- Le SDK officiel `https://telegram.org/js/telegram-web-app.js` fournit `window.Telegram.WebApp`.
- Si la page est ouverte hors Telegram, elle reste fonctionnelle mais sans les fonctions natives (haptique, thème, etc.).

## Sécurité

L'API backend refuse toute requête sans `initData` Telegram valide. Le SDK fournit
`Telegram.WebApp.initData`, envoyé automatiquement dans l'en-tête
`X-Telegram-Init-Data` à chaque appel : le backend vérifie sa signature HMAC avec le
token du bot. Ouvrir la page hors Telegram (ou depuis un simple navigateur) renvoie
donc `401`.

## Tester en local

Les modules ES ne fonctionnent pas en `file://` : sers toujours le dossier via HTTP.

```sh
python3 -m http.server 8080
```

Puis ouvrir `http://127.0.0.1:8080/?api=http://127.0.0.1:5000`
(le backend doit tourner, voir [win-tools-backend](https://github.com/MolotovXpro/win-tools-backend)).

Hors Telegram, il faut activer un jeton de développement côté backend :

```sh
# dans le .env du backend
DEV_API_TOKEN=mon-secret-local
```

puis ouvrir `http://127.0.0.1:8080/?api=http://127.0.0.1:5000&dev=mon-secret-local`
(le jeton est mémorisé dans `sessionStorage`). **Ne jamais définir `DEV_API_TOKEN` en production.**

## Déploiement

Tout push sur `main` est publié automatiquement par GitHub Pages.
