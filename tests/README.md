# Suite de tests TaskTimer (TC-01 à TC-12)

Suite de tests QA indépendante du code applicatif, exécutée contre la base isolee
`tasktimer_test` (jamais la base de démonstration `tasktimer`).

## Prérequis

- Node.js 24+, MongoDB 4.4 accessible sur `127.0.0.1:27017` (conteneur Docker `tasktimer-mongo`) ;
- `npm install` dans ce dossier (installe `@playwright/test` et `mongoose`) ;
- pour l'E2E : `npx playwright install chromium` (une seule fois).

## Exécution

```bash
cd tests
npm run test:unit   # TC-01, TC-02 — validation, sans base ni réseau
npm run test:api    # TC-03..TC-08, TC-12 — API réelle sur tasktimer_test
npm run test:e2e    # TC-09, TC-10 — navigateur, serveurs dédiés (backend 3001 / Vite 5174)
npm run test:perf   # TC-11 — charge GET /api/tasks (backend de test à démarrer avant)
npm test            # tout, dans l'ordre ci-dessus
```

Pour la campagne E2E, les serveurs sont démarrés automatiquement par Playwright
(`webServer` hermétique : `reuseExistingServer: false`). Captures d'écran optionnelles :

```bash
E2E_CAPTURE_DIR=../docs/preuves/captures-apres npm run test:e2e
```

Pour la performance, démarrer d'abord un backend de test sur le port 3001 :

```bash
cd ../backend
MONGODB_URI=mongodb://127.0.0.1:27017/tasktimer_test PORT=3001 node src/index.js
```

## Contenu

| Dossier | Contenu |
| ------- | ------- |
| `unit/validation.test.js` | TC-01, TC-02 — règles de validation `{ ok, errors }` |
| `api/tasks.api.test.js` | TC-03 à TC-08, TC-12 — codes HTTP, dates serveur, persistance, sécurité |
| `e2e/app.e2e.spec.js` | TC-09, TC-10 — parcours UI succès/erreur + charte (CR-6) |
| `e2e/global-setup.mjs` | amorçage de `tasktimer_test` (2 tâches héritées) |
| `perf/load.mjs` | TC-11 — 200 tâches, 1000 requêtes, concurrence 20, seuils moyenne/p95 |
| `helpers/db.js` | accès à la base de test (réinitialisation, comptage, lecture brute) |
| `playwright.config.js` | environnement E2E hermétique (ports 3001/5174) |

Les scripts attendent le contrat corrigé de l'API (400/404 honnêtes, dates serveur) ;
exécutés sur la version initiale buggée, ils échouent en révélant les anomalies B-xx.
