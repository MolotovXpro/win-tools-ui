# win-tools-ui — Mini App Telegram WIN-TOOLS RDC

Frontend statique (HTML/CSS/JS) de la Mini App, déployé via GitHub Pages :
**https://molotovxpro.github.io/win-tools-ui/**

## Fonctionnement

- Le bot Telegram ouvre cette page dans une WebApp avec le paramètre `?api=<url-du-tunnel>`.
- L'URL de l'API est mémorisée dans `sessionStorage` pour survivre à un rechargement de la WebView.
- Le SDK officiel `https://telegram.org/js/telegram-web-app.js` fournit `window.Telegram.WebApp`.
- Si la page est ouverte hors Telegram, elle reste fonctionnelle mais sans les fonctions natives (haptique, thème, etc.).

## Tester en local

```sh
python3 -m http.server 8080
```

Puis ouvrir `http://127.0.0.1:8080/?api=http://127.0.0.1:5000`
(le backend doit tourner, voir [win-tools-backend](https://github.com/MolotovXpro/win-tools-backend)).

## Déploiement

Tout push sur `main` est publié automatiquement par GitHub Pages.
