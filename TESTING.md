# TESTING.md — Concept et stratégie de test TaskTimer

Document de référence du projet QA **TaskTimer** (module 450, ETML). Il résume le concept
et la stratégie de test appliqués à `TaskTimer_Bugged` ; le détail complet (risques,
cas de test, résultats, preuves) figure dans
[`docs/R-I450-gillhorset-RapportDeProjet.md`](docs/R-I450-gillhorset-RapportDeProjet.md),
sections 4 à 8. Les identifiants d'anomalies (B-xx) et de cas de test (TC-xx) sont
stables sur tout le projet.

## 1. Objectifs

Vérifier la conformité de TaskTimer (backend Node.js/Express/Mongoose/MongoDB,
frontend Vue 3/Vite) aux critères de réception **CR-1 à CR-6** et au **contrat API** du
cahier des charges :

- CRUD des tâches réellement persisté (pas de faux succès optimiste) ;
- validation des données côté interface et côté API (titre obligatoire non vide,
  priorité `low`/`medium`/`high`, description facultative) ;
- dates serveur : `createdAt` immuable, `updatedAt` actualisé, non modifiables par le client ;
- codes HTTP honnêtes (`200`/`201`/`204` en succès, `400` invalide, `404` ID inconnu sur
  PUT/DELETE, `500` interne) sans mutation de données en cas d'erreur ;
- interface en français (priorités Faible/Moyenne/Élevée) et conforme à la charte de l'annexe A ;
- performance de `GET /api/tasks` sous charge définie et rejet sécurisé des entrées invalides.

## 2. Périmètre et exclusions

**Périmètre** : routes `/api/tasks`, service `taskService`, modèle Mongoose, validation,
gestionnaire d'erreurs, configuration (backend) ; formulaire, liste, CRUD en ligne,
messages d'erreur, langue et charte graphique (frontend).

**Exclusions** : `GET /api/tasks/:id` (hors périmètre obligatoire, analysé en hypothèse
A-01 et durci malgré tout) ; technologies absentes de la stack (AdonisJS, Prisma, SQLite,
MySQL) ; tests de charge massive distribuée et d'intrusion avancée ; aucun test destructif
sur la base de démonstration.

## 3. Risques et liens avec les anomalies

| Risque | Impact | Anomalies liées | Niveau |
| --- | --- | --- | --- |
| Faux succès et perte de données côté UI | L'utilisateur croit agir, rien ne persiste | B-01, B-13, B-14, B-15, B-21 | Critique |
| Corruption / incohérence des données | Titres vides, priorités hors référentiel, dates écrasées ou forgées | B-02, B-03, B-04, B-06 à B-09, A-02, A-06 | Élevé |
| Masquage des erreurs API et UI | Erreurs renvoyées en 200/204, catchs vides : défaillances indétectables | B-05, B-10, B-11, B-12, B-16, B-17, A-01, A-03 | Élevé |
| Non-conformité ergonomique / charte | Libellés anglais, priorités brutes, charte non respectée | B-18, B-19, B-20, A-04 | Moyen |
| Exposition de configuration | CORS ouvert, `.env` suspecté versionné | A-05, A-07 | Faible à moyen |

## 4. Niveaux et types de tests

| Niveau | Cible | Isolement | Objectif |
| --- | --- | --- | --- |
| Unitaire | `validation.js` et règles métier | Sans base, sans réseau, sans DOM | Logique de validation rapide et déterministe (TC-01, TC-02) |
| Intégration API | Routes Express + Mongoose + MongoDB | Base isolée `tasktimer_test` réinitialisée | Codes HTTP, payloads, dates serveur, persistance (TC-03 à TC-08, TC-12) |
| E2E / UI | Application complète dans le navigateur | Stack hermétique (ports 3001/5174) | Parcours succès/erreur, persistance au rechargement, langue, charte (TC-09, TC-10) |
| Performance & sécurité | `GET /api/tasks` sous charge ; écritures sur entrées invalides | Base de test avec jeu maîtrisé | Latences vs seuil préétabli ; rejet sans altération (TC-11, TC-12) |

## 5. Outils (et justification)

- **`node --test`** (runner natif Node 24, zéro dépendance ajoutée) + `fetch` global pour
  les tests unitaires et d'intégration ; rapidité, reproductibilité, intégration directe.
- **Playwright** (Chromium headless) pour l'E2E : rendu DOM réel, messages d'erreur,
  persistance au rechargement, contrôles CSS de la charte.
- **Script Node HTTP dédié** (`tests/perf/load.mjs`, `fetch` natif) pour la performance :
  mesures reproductibles (requêtes, concurrence, latences, erreurs), sans dépendance lourde.
- **Requêtes automatisées + lecture de la base avant/après** pour le test de sécurité (TC-12).

## 6. Environnement et jeux de données

- **Base de démonstration** : `mongodb://127.0.0.1:27017/tasktimer` — découverte et
  démonstration uniquement, jamais de test destructif automatisé.
- **Base de test dédiée** : `mongodb://127.0.0.1:27017/tasktimer_test` — isolée,
  réinitialisée entre les campagnes (`tests/helpers/db.js`) ; le backend E2E est démarré
  par Playwright avec `MONGODB_URI=…tasktimer_test` et `reuseExistingServer: false`.
- **Jeux de données** : nominal (3 priorités, avec/sans description) ; invalide/limite
  (titre vide ou à espaces, priorités `urgent`/`1`/`null`/absente, JSON malformé, ID
  mal formé ou inexistant, dates forgées) ; performance (200 tâches, 1000 requêtes,
  concurrence 20).

## 7. Critères de réussite

- **Avant correction** : 100 % des cas planifiés exécutés sur la version buggée, chaque
  échec journalisé avec preuve et relié à un identifiant B-xx (un test qui échoue parce
  qu'il révèle une anomalie est un test réussi dans sa conception).
- **Performance** : moyenne ≤ 200 ms, p95 ≤ 500 ms, 0 % d'erreur sur 1000 requêtes —
  seuil fixé **avant** exécution.
- **Sécurité** : entrée invalide rejetée (400) sans aucune modification en base.
- **Après correction** : 12/12 cas conformes, non-régression TC-08/TC-11, preuves
  avant/après archivées (`docs/preuves/`, P-01 à P-13).

## 8. Priorités et ordre d'exécution

1. **Haute** — flux d'écriture et de persistance, validation, dates serveur, gestion
   d'erreurs (risques critiques et élevés).
2. **Moyenne** — liste/affichage, langue, charte, performance, sécurité.
3. **Basse** — durcissements (A-01 à A-07 : `GET /:id`, clés de liste, CORS, `.env`).

Ordre ascendant (_bottom-up_) : unitaires → intégration API → E2E → performance et
sécurité → retests et non-régression après chaque correction, résultats initiaux conservés.

## 9. Architecture et exécution

| Fichier | Contenu | Niveau |
| --- | --- | --- |
| `tests/unit/validation.test.js` | TC-01, TC-02 — contrat `{ ok, errors }` | Unitaire |
| `tests/api/tasks.api.test.js` | TC-03 à TC-08, TC-12 — API réelle sur `tasktimer_test` | Intégration |
| `tests/e2e/app.e2e.spec.js` + `global-setup.mjs` | TC-09, TC-10 — parcours navigateur + amorçage | E2E |
| `tests/perf/load.mjs` | TC-11 — 200 tâches, 1000 requêtes, concurrence 20 | Performance |
| `tests/helpers/db.js` | Réinitialisation / comptage / lecture brute de la base | Commun |
| `tests/playwright.config.js` + `frontend/vite.e2e.config.js` | Environnement E2E hermétique (3001/5174) | E2E |

```bash
cd tests && npm install && npx playwright install chromium   # une seule fois
npm run test:unit    # TC-01, TC-02
npm run test:api     # TC-03..TC-08, TC-12
npm run test:e2e     # TC-09, TC-10 (serveurs démarrés automatiquement)
npm run test:perf    # TC-11 (démarrer d'abord un backend de test sur 3001, cf. tests/README.md)
npm test             # tout, dans l'ordre
```

Les scripts attendent le contrat corrigé de l'API ; exécutés sur la version initiale
buggée, ils échouent en révélant les anomalies B-xx (résultats initiaux archivés, P-04 à P-07).

## 10. Résultats et traçabilité

- Exécution initiale (version buggée) : 10/12 échecs révélateurs, TC-08 et TC-11 conformes
  (P-04 à P-07).
- Après corrections S-01 à S-14 : **12/12 conformes** (P-08 à P-11), performance sans
  dégradation, vérification manuelle de la stack de démonstration (P-12), vérification
  finale avant remise (P-13, 18.12.2026).
- Matrice de traçabilité exigences ↔ anomalies ↔ tests :
  [`docs/R-I450-gillhorset-RapportDeProjet.md`](docs/R-I450-gillhorset-RapportDeProjet.md), §7.2.
