# TaskTimer — Rapport de projet

## ETML — Module 450 — Projet QA

**Évaluation et correction de l'application TaskTimer_Bugged**

- **Élève :** Gillian L'Horset
- **Classe :** CID3B
- **Enseignant :** Dimitrios Lymberis

Documents de référence : cahier des charges `S-450-01_Cahier_des_charges_TaskTimer.pdf`, grille d'évaluation `S-P450_Grille_evaluation_TaskTimer.pdf`, structure obligatoire `S-P450_Modele_rapport_TaskTimer.pdf` (dossier `docs/`). Les références entre crochets renvoient aux critères de la grille (ENV, ANA, CT, STR, PT, AUTO, RES, DOC, COR, PER, SEC).

---

# Sommaire

| N°  | Section                                                    |
| --- | ---------------------------------------------------------- |
| 1   | Introduction et contexte                                   |
| 2   | Mise en place de l'environnement                           |
| 2.1 | Matériel, système, versions et outils                      |
| 2.2 | Installation et lancement                                  |
| 2.3 | Variables d'environnement et base de test                  |
| 2.4 | Vérification du démarrage                                  |
| 2.5 | Difficultés et solutions                                   |
| 3   | Analyse initiale de l'application                          |
| 3.1 | Anomalies confirmées (B-xx)                                |
| 3.2 | Hypothèses issues de la lecture du code (A-xx)             |
| 3.3 | Constat global                                             |
| 4   | Concept de test [CT1–CT6]                                  |
| 4.1 | Objectifs                                                  |
| 4.2 | Périmètre et exclusions                                    |
| 4.3 | Types et niveaux de tests                                  |
| 4.4 | Risques, impacts et liens avec les anomalies               |
| 4.5 | Ressources, données et environnement de test               |
| 4.6 | Critères d'entrée et de sortie mesurables                  |
| 5   | Stratégie et plan de test [STR1–STR4, PT1–PT4]             |
| 5.1 | Approche basée sur les risques et priorisation justifiée   |
| 5.2 | Outils et justification                                    |
| 5.3 | Ordre d'exécution et justification                         |
| 5.4 | Scénarios couvrant CRUD, erreurs et limites pertinentes    |
| 5.5 | Cas de test détaillés et conditions de réussite            |
| 6   | Implémentation et exécution des tests [AUTO, RES]          |
| 6.1 | Mise en œuvre de la suite de tests                         |
| 6.2 | Enregistreur de preuves (P-01 à P-13)                      |
| 6.3 | Exécution initiale sur TaskTimer_Bugged (avant correction) |
| 6.4 | Performance (TC-11)                                        |
| 6.5 | Sécurité (TC-12)                                           |
| 6.6 | Exécution après correction et non-régression               |
| 7   | Analyse des résultats et traçabilité [RES, DOC]            |
| 7.1 | Bilan de l'exécution initiale                              |
| 7.2 | Matrice de traçabilité exigences ↔ anomalies ↔ tests       |
| 7.3 | Risques confirmés (§4.4) et évolution après correction     |
| 7.4 | Conclusion sur la stratégie de test                        |
| 8   | Corrections et vérification [COR, PER, SEC]                |
| 9   | Conclusion et bilan                                        |
| 10  | Annexes et fichiers remis                                  |

---

# 1. Introduction et contexte

## 1.1 L'application

TaskTimer est une application de gestion de tâches composée de deux parties. Le backend est une API REST écrite en JavaScript sur Node.js, avec Express et Mongoose, connectée à une base MongoDB. Le frontend est une interface web construite avec Vue 3 et Vite, qui accède à l'API par le préfixe /api. L'application permet de lister, créer, modifier et supprimer des tâches ; chaque tâche possède un titre obligatoire, une priorité (low, medium ou high) et une description facultative.

Le projet remis, TaskTimer_Bugged, est une version volontairement défaillante de l'application : elle contient des anomalies intentionnelles, sans aucun test automatisé.

## 1.2 Le mandat

DevFactory confie l'évaluation de cette version du point de vue d'un ingénieur QA. La démarche imposée est : comprendre avant de tester, tester avant de corriger. Le mandat couvre l'installation et la découverte de l'application, l'analyse des anomalies, la définition d'un concept et d'une stratégie de test, l'automatisation et l'exécution de tests, puis la correction et la vérification des anomalies. Le travail est individuel, sur 32 périodes réparties en 7 séquences.

## 1.3 Objectifs du rapport

Ce rapport documente l'ensemble de la démarche :

- la mise en place de l'environnement et les difficultés rencontrées (section 2) ;
- l'analyse initiale de l'application et le recensement des anomalies (section 3) ;
- le concept, la stratégie et le plan de test (sections 4 et 5) ;
- l'implémentation et l'exécution des tests, avec preuves (section 6) ;
- l'analyse des résultats et la traçabilité exigences-anomalies-tests (section 7) ;
- les corrections apportées et leur vérification, avec résultats avant/après (section 8).

Les références entre crochets renvoient aux critères de la grille d'évaluation (ENV, ANA, CT, STR, PT, AUTO, RES, DOC, COR, PER, SEC).

## 1.4 Périmètre général

Le périmètre couvre le backend (routes, services, modèle Mongoose, validation, gestion d'erreurs), le frontend (formulaire, liste, actions CRUD, gestion des erreurs, charte graphique) et l'API sous /api. Le comportement de référence est défini par les critères de réception CR-1 à CR-6 et le contrat API du cahier des charges (codes 200/201/204 en succès, 400 pour données invalides, 404 pour identifiant inconnu, 500 pour erreur interne). Le point d'entrée GET /api/tasks/:id est hors périmètre obligatoire. AdonisJS, Prisma, SQLite et MySQL ne sont pas utilisés dans cette version.

---

# 2. Mise en place de l'environnement

## 2.1 Matériel, système, versions et outils

| Élément                | Valeur                           |
| ---------------------- | -------------------------------- |
| Machine                | Laptop personnel                 |
| Système d'exploitation | Ubuntu                           |
| Node.js                | Node 24                          |
| npm                    | npm 11                           |
| MongoDB                | 4.4 (conteneur Docker mongo:4.4) |
| Éditeur de code        | zed                              |
| Navigateur             | Helium (Chromium)                |
| Versionnage            | Git 2.43.0                       |

## 2.2 Installation et lancement

Le backend et le frontend s'installent et se lancent séparément.

```bash
# Backend
cd backend
npm install
cp .env.example .env        # sous Windows : copy .env.example .env
npm run dev                 # API sur http://localhost:3000

# Frontend (second terminal)
cd frontend
npm install
npm run dev                 # interface sur http://localhost:5173
```

MongoDB doit être démarré au préalable en local :

```
docker run -d \
  --name tasktimer-mongo \
  -p 27017:27017 \
  -v tasktimer-mongo-data:/data/db \
  mongo:4.4
```

## 2.3 Variables d'environnement et base de test

Le fichier `backend/.env.example` est copié vers `backend/.env`. Contenu utilisé (sans secret) :

```env
MONGODB_URI=mongodb://127.0.0.1:27017/tasktimer
PORT=3000
```

Pour les tests automatisés (étape 4), une base distincte est utilisée afin de ne jamais toucher à la base de démonstration : `mongodb://127.0.0.1:27017/tasktimer_test`, avec réinitialisation des données entre les exécutions. Aucune donnée sensible n'est présente dans la configuration.

## 2.4 Vérification du démarrage

Vérifications effectuées après lancement :

| Vérification         | Procédure                                             | Résultat attendu               | Observé                                                                                   | Preuve         |
| -------------------- | ----------------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------- | -------------- |
| API accessible       | Requête sur http://localhost:3000/api/tasks           | Réponse HTTP avec tableau JSON | Fonctionnelle : 200 + tableau JSON                                                        | P-01           |
| Interface accessible | Ouverture de http://localhost:5173 dans le navigateur | Page d'accueil affichée        | Fonctionnelle : 200, application Vue servie, proxy /api opérationnel                      | P-02 + capture |
| Connexion MongoDB    | Tâches persistées visibles après redémarrage          | Données conservées             | Fonctionnelle : tâche créée (201) puis relue à l'identique après arrêt/relance du backend | P-03           |

## 2.5 Difficultés et solutions

| #   | Difficulté rencontrée                                                                                                                       | Solution appliquée                                                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 1   | Mongo DB ne démarre pas                                                                                                                     | Changer la version de mongo de la `latest` à la `4.4`                                                |
| 2   | Deux instances mongoose coexistaient (suite de tests et backend) : les opérations du harnais restaient en attente (« buffering timed out ») | Connecter explicitement les deux instances sur `tasktimer_test` dans le harnais de test              |
| 3   | Le processus de tests API ne se terminait pas (sockets keep-alive du client HTTP)                                                           | Nettoyage complet (serveur + connexions fermées) puis option `--test-force-exit` du test runner Node |
| 4   | Conflit de port entre la campagne E2E et le backend de test de performance                                                                  | Ports dédiés (E2E : 3001/5174 ; performance : 3001) et arrêt systématique entre campagnes            |
| 5   | Chromium absent du poste pour l'E2E                                                                                                         | `npx playwright install chromium` (Chrome Headless Shell 160)                                        |

Si aucune difficulté n'a été rencontrée, le noter explicitement ; cette section alimente le critère ENV5.

# 3. Analyse initiale de l'application

## 3.1 Anomalies confirmées (B-xx)

Analyse statique du code, comparée aux exigences CR-1 à CR-6 et au contrat API.
Les anomalies ont ensuite été reproduites ou vérifiées à l'exécution lors de la campagne de tests (étape 4, preuves P-04 à P-07), puis corrigées et re-testées (étape 5, preuves P-08 à P-12) — voir sections 6, 7 et 8. Les colonnes Statut et Preuve reflètent l'état final : trois anomalies (B-08, B-09, B-11) sont établies par lecture du code — non directement reproductibles sans injecter une panne — et vérifiées par le re-test après correction.

| ID   | Composant                     | Exigence violée         | Problème : attendu vs observé                                                                                                                                                                                   | Fichier(s)                                                       | Gravité / Priorité | Statut               | Preuve                            |
| ---- | ----------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------ | -------------------- | --------------------------------- |
| B-01 | API POST /api/tasks           | Contrat API, CR-1, CR-2 | Attendu : 201 et tâche persistée. Observé (exécution) : 500 `{"error":"create failed"}` — CastError, priority `high` non convertible en Number ; aucune tâche en base.                                          | backend/src/models/task.js:5                                     | Bloquante / Haute  | Corrigé (S-02)       | P-05/TC-03                        |
| B-13 | UI édition de tâche           | CR-1, CR-4, contrat API | Attendu : PUT /api/tasks/{_id} puis persistance. Observé : PUT sur l'index du tableau (/api/tasks/0) → 400 systématique, édition appliquée localement sans vérification, perdue au rechargement.                | frontend/src/App.vue:38,70                                       | Bloquante / Haute  | Corrigé (S-01)       | P-06/TC-09, captures-avant/       |
| B-14 | UI suppression de tâche       | CR-1, CR-4              | Attendu : DELETE puis disparition persistée. Observé : retrait local de la liste puis GET au lieu de DELETE ; la tâche réapparaît au rechargement.                                                              | frontend/src/App.vue:49,71                                       | Bloquante / Haute  | Corrigé (S-01)       | P-06/TC-09                        |
| B-15 | UI création de tâche          | CR-1, CR-4, CR-6        | Attendu : liste mise à jour après confirmation API, message d'erreur visible, données conservées. Observé : fausse tâche (ID aléatoire) insérée avant l'appel, erreurs ignorées, formulaire vidé même en échec. | frontend/src/App.vue:67                                          | Bloquante / Haute  | Corrigé (S-01, S-10) | P-06/TC-10                        |
| B-02 | Validation API POST           | Contrat API, CR-2       | Attendu : 400 pour données invalides. Observé (exécution) : validateur retourne toujours true et la route ne teste jamais son résultat ; titres vides et corps vides acceptés.                                  | backend/src/utils/validation.js:2, backend/src/routes/tasks.js:8 | Élevée / Haute     | Corrigé (S-03)       | P-04/TC-01, TC-02 ; P-05/TC-04    |
| B-03 | Modèle Mongoose               | CR-2, CR-3              | Attendu : titre obligatoire, priorité restreinte à low/medium/high. Observé : titre facultatif, priority numérique sans enum.                                                                                   | backend/src/models/task.js:3,5                                   | Élevée / Haute     | Corrigé (S-02)       | P-05/TC-04                        |
| B-04 | API PUT /api/tasks/:id        | Contrat API, CR-2       | Attendu : 400 pour données invalides. Observé (exécution) : priorité invalide ou `_id` fourni → 500 ; corps castable → 200.                                                                                     | backend/src/routes/tasks.js:9                                    | Élevée / Haute     | Corrigé (S-07)       | P-05/TC-06, TC-07                 |
| B-05 | API PUT /api/tasks/:id        | Contrat API             | Attendu : 404 pour ID valide inconnu. Observé (exécution) : 200 avec corps `null` (payload castable), 500 sinon.                                                                                                | backend/src/routes/tasks.js:9                                    | Élevée / Haute     | Corrigé (S-05)       | P-05/TC-07                        |
| B-06 | Service updateTask            | CR-5                    | Attendu : createdAt immuable. Observé (code + exécution) : chaque PUT écrase createdAt avec la date du jour.                                                                                                    | backend/src/services/taskService.js:5                            | Élevée / Haute     | Corrigé (S-06)       | P-05/TC-06                        |
| B-07 | Modèle / service              | CR-5                    | Attendu : updatedAt actualisé à chaque modification réussie. Observé : updatedAt figé à la création (pas de timestamps).                                                                                        | backend/src/models/task.js:7,9                                   | Élevée / Haute     | Corrigé (S-06)       | P-05/TC-06                        |
| B-10 | API DELETE /api/tasks/:id     | Contrat API             | Attendu : 404 pour ID valide inconnu. Observé (exécution) : 204.                                                                                                                                                | backend/src/routes/tasks.js:10                                   | Élevée / Haute     | Corrigé (S-05)       | P-05/TC-07                        |
| B-11 | API DELETE (gestion d'erreur) | Contrat API, CR-4       | Attendu : 500 en cas d'erreur interne. Observé (code) : le catch répond 204, toute erreur est masquée en succès ; re-test conforme après correction.                                                            | backend/src/routes/tasks.js:10                                   | Élevée / Haute     | Corrigé (S-05)       | Code ; P-09/TC-07                 |
| B-12 | Gestionnaire d'erreurs global | Contrat API             | Attendu : 400 pour JSON malformé, 500 pour erreur interne. Observé (exécution) : toujours 200 (« Something went wrong »), statut codé en dur.                                                                   | backend/src/server.js:12-15                                      | Élevée / Haute     | Corrigé (S-04)       | P-05/TC-05                        |
| B-16 | UI gestion d'erreurs          | CR-4, CR-3              | Attendu : message visible pour toute erreur. Observé : catchs vides pour créer/éditer/supprimer ; seul « Load failed » (anglais) existe.                                                                        | frontend/src/App.vue:20,66,67,70,71                              | Élevée / Haute     | Corrigé (S-09)       | P-06/TC-10, captures-avant/       |
| B-17 | UI validation de saisie       | CR-2                    | Attendu : titre vide refusé avant envoi. Observé : requête POST envoyée tel quel, sans message.                                                                                                                 | frontend/src/App.vue:67                                          | Élevée / Haute     | Corrigé (S-10)       | P-06/TC-10                        |
| B-08 | API PUT (champs client)       | CR-5                    | Attendu : dates serveur protégées. Observé (code) : req.body transmis brut, le client peut imposer updatedAt ; ignoré des dates forgées vérifié par le re-test TC-12.                                           | backend/src/services/taskService.js:5                            | Moyenne / Moyenne  | Corrigé (S-08)       | Code ; P-09/TC-12                 |
| B-09 | API POST (champs client)      | CR-5                    | Attendu : createdAt serveur. Observé (code) : le client peut forger createdAt à la création ; ignoré vérifié par le re-test TC-12.                                                                              | backend/src/services/taskService.js:4                            | Moyenne / Moyenne  | Corrigé (S-08)       | Code ; P-09/TC-12                 |
| B-18 | UI affichage des priorités    | CR-3                    | Attendu : Faible / Moyenne / Élevée. Observé : valeur brute ([medium], [1]).                                                                                                                                    | frontend/src/App.vue:44                                          | Moyenne / Moyenne  | Corrigé (S-09)       | P-06/TC-09 ; P-10/TC-09           |
| B-19 | UI langue                     | CR-3                    | Attendu : libellés français. Observé : « Create », « Save », « Cancel », « Edit », « Delete », « No tasks yet. »                                                                                                | frontend/src/App.vue:4,18,38,40,48,49,54                         | Moyenne / Moyenne  | Corrigé (S-09)       | P-06/TC-09, captures-avant/       |
| B-20 | UI charte graphique           | CR-6                    | Attendu : bouton #007BFF, Arial/Roboto 14px, erreurs #c1121f sur #ffeef0, libellé « + Ajouter une tâche ». Observé : bouton vert, Times New Roman 12px, erreurs sans format requis, mauvais libellé.            | frontend/src/App.vue:4,20,76,82                                  | Moyenne / Moyenne  | Corrigé (S-11)       | P-10/TC-09, TC-10 (CSS)           |
| B-21 | UI chargement de la liste     | CR-1, CR-6              | Attendu : liste chargée à l'ouverture. Observé (exécution) : pas de onMounted, liste vide à l'ouverture malgré des tâches en base ; chargement caché derrière un bouton « Create task ».                        | frontend/src/App.vue:4,66                                        | Moyenne / Moyenne  | Corrigé (S-11)       | P-06/TC-09, captures-avant/tc09-1 |

Répartition : 4 bloquantes, 11 élevées, 6 moyennes.

**Justification des gravités** :

- **Bloquante** (B-01, B-13, B-14, B-15) : l'anomalie rend une fonction essentielle de l'application inutilisable ou produit une perte de données irréversible pour l'utilisateur. B-01 (POST → 500) empêche toute création via l'API. B-13, B-14, B-15 (UI édition/suppression/création) simulent un succès sans persistance : l'utilisateur perd son travail sans le savoir — impact critique sur la confiance et les données.
- **Élevée** (B-02 à B-07, B-10 à B-12, B-16, B-17) : l'anomalie viole un contrat explicite (validation, codes HTTP, dates serveur) ou masque des erreurs, mais une contournement ou une correction manuelle reste possible. L'application fonctionne partiellement.
- **Moyenne** (B-08, B-09, B-18 à B-21) : l'anomalie affecte la conformité (langue, charte, affichage) ou une protection secondaire (dates forgées) sans bloquer l'usage nominal de l'application.

## 3.2 Hypothèses issues de la lecture du code (A-xx)

Hypothèses formulées à la lecture du code et tranchées pendant les tests ou la correction (étapes 4 et 5).

| ID   | Description                                                                                                  | Fichier(s)                            | Statut                                                                                                                                             |
| ---- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| A-01 | GET /api/tasks/:id renvoie 200 + null au lieu de 404 (endpoint hors contrat explicite).                      | backend/src/routes/tasks.js:7         | Confirmée (code) — corrigée (S-12), vérifiée P-12 (404)                                                                                            |
| A-02 | PUT effectue une mise à jour partielle (findByIdAndUpdate) au lieu du remplacement complet des trois champs. | backend/src/services/taskService.js:5 | Confirmée — corrigée (S-07, remplacement complet)                                                                                                  |
| A-03 | Contrat interne incohérent entre validation.js (commentaires annonçant {ok:false}) et la route POST.         | backend/src/utils/validation.js:2     | Confirmée — levée (S-03, contrat { ok, errors } appliqué)                                                                                          |
| A-04 | Clés de v-for mixant _id et index, risque de désynchronisation DOM.                                          | frontend/src/App.vue:24               | Confirmée — corrigée (S-13, clé = t._id)                                                                                                           |
| A-05 | CORS ouvert à toutes les origines.                                                                           | backend/src/server.js:8               | Confirmée — corrigée (S-14, origines configurables)                                                                                                |
| A-06 | Champ dueDate présent dans le schéma, jamais utilisé, écrivable par le client.                               | backend/src/models/task.js:8          | Confirmée — levée (S-08 : whitelist ; champ retiré)                                                                                                |
| A-07 | backend/.env versionné dans le dépôt.                                                                        | backend/.env                          | **Infirmée** : `backend/.env` est ignoré (`*.env` dans `.gitignore`) et absent de l'index git (`git ls-files backend/.env` vide) ; S-15 sans objet |

## 3.3 Constat global

1. Les trois opérations d'écriture de l'UI sont cassées et simulent un succès (B-01, B-13, B-14, B-15) : rien ne persiste, tout disparaît ou réapparaît au rechargement.
2. Validation et modèle inexistants, dates écrasées ou forgées par le client (B-02, B-03, B-06 à B-09) : l'intégrité des données n'est pas garantie.
3. Erreurs transformées en succès côté API et invisibles côté UI (B-11, B-12, B-16) : aucun dysfonctionnement n'est détectable.

---

# 4. Concept de test [CT1–CT6]

## 4.1 Objectifs

Le concept de test définit le cadre méthodologique de l'évaluation QA de l'application **TaskTimer_Bugged** (backend Node.js/Express/Mongoose/MongoDB et frontend Vue 3/Vite) par rapport aux critères de réception **CR-1 à CR-6** et au **contrat API** du cahier des charges.

Les objectifs poursuivis sont :

- vérifier la conformité fonctionnelle du CRUD des tâches (création, consultation, modification, suppression) et la persistance réelle des données en base après confirmation API ;
- contrôler la validation des données (titre obligatoire non vide, priorité restreinte à `low`, `medium` ou `high`, description facultative) côté interface et côté API ;
- vérifier la gestion des horodatages serveur (`createdAt` immuable à la création, `updatedAt` mis à jour lors d'une modification réussie, sans modification possible via `PUT`) ;
- contrôler les codes HTTP et comportements d'erreur du contrat API (`200`/`201`/`204` en succès, `400` pour données invalides ou JSON malformé, `404` pour identifiant inconnu sur `PUT`/`DELETE`, `500` pour erreur interne, sans mutation de données en cas d'erreur) ;
- valider la conformité de l'interface utilisateur aux libellés français (`Faible`, `Moyenne`, `Élevée`, libellés d'actions et états) et à la charte graphique de l'annexe A ;
- caractériser le comportement de l'API sous charge définie (`GET /api/tasks`) et vérifier le rejet sécurisé des entrées invalides sans altération des données.

## 4.2 Périmètre et exclusions

### Périmètre couvert

- **Backend (`backend/`)** : routes sous `/api/tasks`, couche service (`taskService`), modèle Mongoose (`Task`), logique de validation (`validation.js`), gestionnaire d'erreurs global et configuration d'environnement.

- **Frontend (`frontend/`)** : formulaire de création, édition en ligne, suppression, affichage de la liste, chargement initial, affichage des messages d'erreur, libellés en français et styles/charte graphique de l'annexe A.

- **Exigences de référence** : critères **CR-1 à CR-6**, contrat API du cahier des charges, exigences de performance et de sécurité de l'étape 4.

### Exclusions

- Le point d'entrée `GET /api/tasks/:id` est hors périmètre obligatoire du cahier des charges (analysé en hypothèse `A-01` à titre indicatif).

- Les technologies non présentes dans la stack du projet (`AdonisJS`, `Prisma`, `SQLite`, `MySQL`) sont exclues.

- Les tests de charge massive/distribution multi-nœuds ou d'intrusion avancée hors périmètre applicatif ne sont pas requis.

- Aucun test destructif n'est exécuté sur la base de démonstration (`tasktimer`).

## 4.3 Types et niveaux de tests

Pour couvrir l'application de manière isolée puis intégrée, quatre niveaux de tests sont retenus, complétés par des contrôles ciblés de performance et de sécurité :

| Niveau / Type               | Cible                                                                        | Isolement / Environnement                                                 | Objectif principal                                                                                                                          |
| --------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tests unitaires**         | Fonctions de validation et règles métier isolées (`validation.js`, helpers)  | Aucune base MongoDB, aucun appel réseau ni DOM Vue                        | Vérifier la logique de validation (titre vide/espaces, priorités autorisées/refusées, description) de façon rapide et déterministe.         |
| **Tests d'intégration API** | Routes Express (`/api/tasks`), validation, services Mongoose et base MongoDB | Base MongoDB de test isolée (`tasktimer_test`), réinitialisée entre tests | Valider les statuts HTTP (`200`, `201`, `204`, `400`, `404`, `500`), payloads JSON, dates serveur et persistance réelle.                    |
| **Tests E2E / UI**          | Application complète (frontend Vue 3 + backend + MongoDB) dans le navigateur | Environnement local complet avec base de test isolée                      | Valider les parcours utilisateur (succès et erreur), l'absence de faux succès optimistes, la langue française et la charte graphique.       |
| **Performance & Sécurité**  | `GET /api/tasks` sous charge ; endpoints d'écriture sur entrées invalides    | Base de test isolée avec jeu de données maîtrisé                          | Mesurer temps de réponse et taux d'erreur selon un seuil défini avant exécution ; vérifier qu'aucune donnée n'est modifiée lors d'un rejet. |

## 4.4 Risques, impacts et liens avec les anomalies

Les risques identifiés lors de l'analyse initiale (`section 3`) sont reliés aux anomalies observées et aux impacts utilisateurs/données :

| Risque                                                 | Impact utilisateur et données                                                                                                                                                      | Anomalies liées                                                        | Niveau de risque     |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------- |
| **Faux succès et perte de données côté UI**            | L'utilisateur croit créer, modifier ou supprimer une tâche, mais rien ne persiste ou l'action est perdue au rechargement ; création d'entrées fantômes ou suppression non exécutée | `B-01`, `B-13`, `B-14`, `B-15`, `B-21`                                 | **Critique / Élevé** |
| **Corruption ou incohérence des données en base**      | Acceptation de titres vides, priorités hors référentiel, écrasement de `createdAt`, `updatedAt` non actualisé ou dates forgées par le client                                       | `B-02`, `B-03`, `B-04`, `B-06`, `B-07`, `B-08`, `B-09`, `A-02`, `A-06` | **Élevé**            |
| **Masquage des erreurs API et UI**                     | Erreurs internes renvoyées en `200` ou `204`, `404` absents sur ID inconnu, `catch` vides côté frontend : impossible de détecter ou corriger une défaillance                       | `B-05`, `B-10`, `B-11`, `B-12`, `B-16`, `B-17`, `A-01`, `A-03`         | **Élevé**            |
| **Non-conformité ergonomique, linguistique et charte** | Libellés en anglais, priorités brutes, charte graphique non respectée (couleurs, police, taille, bandeau d'erreur)                                                                 | `B-18`, `B-19`, `B-20`, `A-04`                                         | **Moyen**            |
| **Exposition de configuration / hygiène dépôt**        | Fichier `.env` versionné ou politique CORS permissive pouvant poser des risques d'exposition d'environnement                                                                       | `A-05`, `A-07`                                                         | **Faible à Moyen**   |

## 4.5 Ressources, données et environnement de test

### Ressources humaines et techniques

- **Ressource** : 1 ingénieur QA (travail individuel sur 32 périodes / 7 séquences).

- **Stack technique** : Node.js, Express, Mongoose, MongoDB, Vue 3, Vite, Git, éditeur de code et navigateur.

### Environnement et isolation des bases

- **Base de démonstration** : `mongodb://127.0.0.1:27017/tasktimer` (API sur `http://localhost:3000`, UI sur `http://localhost:5173`) — réservée à la découverte et à la démonstration, jamais utilisée pour des exécutions destructives automatisées.

- **Base de test dédiée** : `mongodb://127.0.0.1:27017/tasktimer_test` — isolée, avec nettoyage/réinitialisation systématique des collections avant et/ou après chaque campagne de tests automatisés.

### Jeux de données

- **Jeu vide** : base `tasktimer_test` sans document (`GET /api/tasks` attendu `[]`).
- **Jeu nominal** : tâches valides couvrant les trois priorités (`low`, `medium`, `high`), avec et sans `description`.
- **Jeu invalide / limite** : titre vide `""`, titre composé uniquement d'espaces `"   "`, priorité invalide (`"urgent"`, `1`, `null`, absente), JSON malformé, identifiant MongoDB malformé ou inexistant, tentative d'injection de champs dates (`createdAt`, `updatedAt`) dans le corps de requête.

- **Jeu de performance** : jeu de tâches connu et reproductible dans `tasktimer_test` pour exécuter les requêtes répétées sur `GET /api/tasks`.

## 4.6 Critères d'entrée et de sortie mesurables

### Critères d'entrée

- L'environnement local (Node.js, npm, MongoDB) est opérationnel et les dépendances backend/frontend sont installées.

- L'analyse initiale des anomalies (`section 3`) est rédigée sans modification préalable du code applicatif.

- La base de test isolée `tasktimer_test` est configurée et accessible sans altérer la base de démonstration.

- Les cas de test (`TC-xx`), le seuil de performance et le protocole de sécurité sont définis avant l'exécution.

### Critères de sortie

- **Exécution initiale (avant correction)** : 100 % des cas de test planifiés sont exécutés sur `TaskTimer_Bugged`, chaque résultat (`Succès` ou `Échec`) est journalisé avec sa preuve, et les échecs révélant des anomalies sont analysés et reliés aux identifiants `B-xx`.

- **Performance & Sécurité** : les mesures de `GET /api/tasks` sont collectées et comparées au seuil préétabli avec leurs limites ; le test de sécurité confirme le rejet des entrées invalides sans modification des données, avec preuves.

- **Après correction (étape 5)** : les anomalies traitées font l'objet d'une correction traçable, d'un retest concluant et d'une campagne de non-régression documentée avec résultats avant/après.

- **Critère de mise en production (go/no-go)** : la mise en production du site n'est validée que si au moins **85 %** des cas de test exécutés affichent le statut `Succès`. En dessous de ce seuil de 85 % de réussite, la mise en production est reportée : les échecs restants sont analysés, corrigés puis soumis à une nouvelle campagne de tests jusqu'à atteindre le seuil.

---

# 5. Stratégie et plan de test [STR1–STR4, PT1–PT4]

## 5.1 Approche basée sur les risques et priorisation justifiée

La stratégie de test concentre les efforts en priorité sur les zones où la probabilité de défaillance et l'impact sur les utilisateurs ou l'intégrité des données sont les plus élevés, à partir de l'analyse initiale (`section 3`) et du concept de test (`section 4`).

- **Priorité Haute (critique / bloquante)** :
- Flux d'écriture et de persistance (`CR-1`, `CR-2`, `CR-4`, `CR-5`) : création, modification et suppression côté UI et API, validation des données obligatoires (`title` non vide, `priority` dans `low/medium/high`), gestion des dates serveur (`createdAt` immuable, `updatedAt` mis à jour), absence de faux succès optimiste et affichage visible des erreurs.
- Risques couverts : perte de données ou illusion de succès (`B-01`, `B-13`, `B-14`, `B-15`, `B-21`), corruption ou contournement de validation (`B-02`, `B-03`, `B-04`, `B-06` à `B-09`), masquage d'erreurs HTTP (`B-05`, `B-10`, `B-11`, `B-12`, `B-16`, `B-17`).

- **Priorité Moyenne** :
- Lecture et affichage de la liste (`CR-1`, `CR-3`), traduction complète des libellés et des priorités (`Faible`, `Moyenne`, `Élevée`), conformité à la charte graphique de l'annexe A (`CR-6`), ainsi que les contrôles de performance (`GET /api/tasks` sous charge définie) et de sécurité (rejet d'entrées invalides sans modification des données).
- Risques couverts : mauvaise expérience utilisateur, non-conformité visuelle/linguistique (`B-18`, `B-19`, `B-20`), dégradation sous charge ou altération de données sur requête invalide.

- **Priorité Basse** :
- Hypothèses de lecture de code et points de durcissement (`A-01` à `A-07`, par exemple `GET /api/tasks/:id` hors périmètre obligatoire, clés `v-for`, configuration CORS, `.env` versionné), à vérifier et traiter selon confirmation du cadre.

## 5.2 Outils et justification

Les outils suivants sont retenus pour couvrir l'ensemble des niveaux de test demandés sans alourdir inutilement le projet (outils réellement retenus et installés, détaillés ci-dessous et en section 6) :

- **Exécution de tests unitaires et d'intégration API** : `node --test` (test runner natif de Node.js 24, zéro dépendance ajoutée) avec le client `fetch` global pour HTTP et `mongoose` (déjà présent côté backend) pour piloter la base de test pour tester de manière isolée les fonctions de validation et de bout en bout les routes Express `/api/tasks` contre `mongodb://127.0.0.1:27017/tasktimer_test`. Choix justifié par la rapidité d'exécution, l'intégration directe avec Node.js/JavaScript et la reproductibilité en ligne de commande via `npm test`.
- **Tests E2E / interface** : Playwright (Chromium headless 160) avec contrôles visuels et charte CSS automatisés (couleurs, police, bandeau d'erreur), l'application étant servie par un Vite dédié avec proxy `/api` vers un backend de test isolé afin d'automatiser les parcours réels dans Vue 3 (`http://localhost:5173`) connecté à l'API (`http://localhost:3000`). Choix justifié par la capacité à vérifier le rendu DOM, les messages d'erreur, la persistance après rechargement et la non-mutation optimiste.
- **Test de performance** : script Node HTTP dédié (`tests/perf/load.mjs`, `fetch` natif, sans dépendance lourde), paramètres et seuils figés dans le script ciblant `GET /api/tasks` sur `tasktimer_test`. Choix justifié par la reproductibilité des mesures (nombre de requêtes, concurrence, latence, erreurs) et l'absence de dépendance lourde.
- **Test de sécurité (validation / intégrité)** : requêtes `fetch` automatisées (TC-12) avec vérification de l'état de la base avant et après exécution envoyant des charges invalides/malformées et des champs non autorisés, avec vérification de l'état de la base avant et après exécution.

## 5.3 Ordre d'exécution et justification

L'ordre d'exécution suit une logique ascendante (_bottom-up_) : du plus isolé et rapide vers l'intégration système et l'interface utilisateur, puis les vérifications transverses :

1. **Tests unitaires (validation)** : exécutés en premier car ils ne nécessitent ni serveur HTTP ni MongoDB ; ils valident immédiatement les règles de base (`title`, `priority`, `description`) et isolent les défauts de logique pure.
2. **Tests d'intégration API** : exécutés ensuite sur la base isolée `tasktimer_test` pour vérifier les codes HTTP (`200`, `201`, `204`, `400`, `404`, `500`), le contrat JSON, la gestion des dates (`createdAt` / `updatedAt`) et la persistance MongoDB sans la couche UI.
3. **Tests E2E / interface** : exécutés une fois l'API et le frontend démarrés sur `tasktimer_test`, afin de valider les parcours complets (succès et erreur), les libellés français et la charte graphique.
4. **Tests de performance et de sécurité** : exécutés sur un environnement stabilisé avec jeu de données contrôlé, afin que les mesures de temps de réponse et les contrôles de non-modification des données ne soient pas faussés par des états résiduels.
5. **Retests et non-régression (étape 5)** : relance ciblée puis globale après chaque correction, en conservant systématiquement les résultats initiaux (y compris les échecs révélateurs d'anomalies) et les preuves avant/après.

## 5.4 Scénarios couvrant CRUD, erreurs et limites pertinentes

Les scénarios de test couvrent les opérations nominales, les cas d'erreur et les valeurs limites :

- **CRUD nominal** : lister les tâches (`GET /api/tasks` sur base vide puis alimentée) ; créer une tâche valide (`POST /api/tasks` avec `low`, `medium`, `high`, avec ou sans `description`) ; modifier une tâche existante (`PUT /api/tasks/:id`) et vérifier la mise à jour de `updatedAt` tout en conservant `createdAt` ; supprimer une tâche existante (`DELETE /api/tasks/:id` → `204` sans corps) et vérifier la disparition persistée.
- **Erreurs fonctionnelles et HTTP** : titre vide ou composé uniquement d'espaces (`400` attendu) ; priorité absente ou invalide (`400` attendu) ; JSON malformé (`400` attendu) ; identifiant MongoDB malformé (`400` attendu) ; identifiant valide mais inexistant sur `PUT` et `DELETE` (`404` attendu) ; erreur interne / indisponibilité (`500` attendu) ; aucune modification des données en cas d'erreur.
- **Limites et sécurité / UI** : tentative d'imposer `createdAt` ou `updatedAt` via `POST`/`PUT` ; titre long ou caractères spéciaux ; création/édition/suppression via l'UI quand le backend est indisponible ou rejette la requête (message visible, pas de faux succès, données saisies conservées) ; contrôle des libellés français et de la charte UI ; mesure de `GET /api/tasks` sous `N = 1000` requêtes avec concurrence `C = 20` (base amorcée avec 200 tâches) face au seuil `moyenne ≤ 200 ms, p95 ≤ 500 ms, 0 % d'erreur` défini avant exécution.

## 5.5 Cas de test détaillés et conditions de réussite

### Conditions de réussite globales d'un cas de test

- **Statut `Succès` (`Pass`)** : le statut HTTP, le corps de réponse, l'état de la base `tasktimer_test` et/ou l'état de l'interface correspondent exactement au résultat attendu précis.
- **Statut `Échec` (`Fail`)** : un écart est constaté entre le résultat observé et le résultat attendu. Sur la version initiale `TaskTimer_Bugged`, un test qui échoue parce qu'il révèle une anomalie est un test pertinent et exploitable (non pénalisé comme erreur de conception).

### Tableau des cas de test

_Note : les résultats ci-dessous sont ceux de l'exécution initiale (étape 4, version buggée) : 10 cas en échec, révélant les anomalies liées ; TC-08 et TC-11 conformes en nominal. Preuves enregistrées dans `docs/preuves/` (P-04 à P-07). Les résultats après correction figurent en §6.6 et §8._

| ID        | Exigence ou risque                                     | Anomalie liée                                          | Niveau et priorité      | Préconditions                                                                                                                                            | Données                                                                                                          | Étapes                                                                                                           | Résultat attendu précis                                                                                                               | Résultat observé                                                                                                                             | Statut        | Preuve                       |
| --------- | ------------------------------------------------------ | ------------------------------------------------------ | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ---------------------------- |
| **TC-01** | `CR-2` / Contrat API (validation titre)                | `B-02`, `B-03`, `B-17`                                 | Unitaire / Haute        | Fonction de validation importée, sans DB ni réseau                                                                                                       | `{"title": "", "priority": "medium"}`                                                                            | Appeler la fonction de validation avec les données                                                               | Validation rejetée (`ok: false` / erreur sur `title`)                                                                                 | Validateur retourne `true` (aucune propriété `ok`/`errors`) pour titre vide, espaces et titre absent                                         | Échec         | P-04                         |
| **TC-02** | `CR-2` / Contrat API (validation priorité)             | `B-02`, `B-03`                                         | Unitaire / Haute        | Fonction de validation importée, sans DB ni réseau                                                                                                       | `{"title": "Tâche test", "priority": "urgent"}`                                                                  | Appeler la fonction de validation avec une priorité hors `low/medium/high`                                       | Validation rejetée (erreur sur `priority`)                                                                                            | Priorités `urgent`, `1`, `null` et absente acceptées (`true`)                                                                                | Échec         | P-04                         |
| **TC-03** | `CR-1`, `CR-2`, `CR-5` / Contrat API (création valide) | `B-01`, `B-09`                                         | Intégration API / Haute | API démarrée, base `tasktimer_test` vide                                                                                                                 | `{"title": "Préparer démo", "priority": "high", "description": "Vérifier API"}`                                  | Envoyer `POST /api/tasks`, lire la réponse et vérifier la base `tasktimer_test`                                  | HTTP `201`, objet JSON retourné avec `title`, `priority`, `description`, `createdAt` et `updatedAt` serveur ; tâche persistée en base | HTTP `500` `{"error":"create failed"}` (CastError : `high` non convertible en Number) ; aucune tâche en base                                 | Échec         | P-05                         |
| **TC-04** | `CR-2` / Contrat API (création invalide)               | `B-01`, `B-02`, `B-03`                                 | Intégration API / Haute | API démarrée, base `tasktimer_test` relevée                                                                                                              | `{"title": "   ", "priority": "medium"}`                                                                         | Envoyer `POST /api/tasks` et comparer la base `tasktimer_test` à l'état initial                                  | HTTP `400`, objet JSON avec propriété `error`, aucune tâche ajoutée en base                                                           | HTTP `500` au lieu de `400` (CastError sur `medium`) ; aucune écriture en base                                                               | Échec         | P-05                         |
| **TC-05** | Contrat API (JSON malformé / erreur)                   | `B-12`                                                 | Intégration API / Haute | API démarrée, base `tasktimer_test` relevée                                                                                                              | Corps brut invalide : `{"title": "Test",`                                                                        | Envoyer `POST /api/tasks` avec `Content-Type: application/json` et JSON malformé                                 | HTTP `400`, JSON contenant `error`, aucune modification en base                                                                       | HTTP `200` `{"error":"Something went wrong"}` au lieu de `400` ; aucune écriture                                                             | Échec         | P-05                         |
| **TC-06** | `CR-1`, `CR-5` / Contrat API (modification et dates)   | `B-04`, `B-05`, `B-06`, `B-07`, `B-08`                 | Intégration API / Haute | Une tâche existante `id` en base `tasktimer_test`                                                                                                        | `{"title": "Titre modifié", "priority": "low", "description": "Maj"}`                                            | Envoyer `PUT /api/tasks/{id}`, comparer `createdAt` et `updatedAt` avant/après                                   | HTTP `200`, champs mis à jour, `createdAt` inchangé, `updatedAt` mis à jour (`>=` création)                                           | HTTP `500` (PUT `low` non castable par le schéma Number) ; dates non vérifiables sur ce payload                                              | Échec         | P-05                         |
| **TC-07** | Contrat API (ID inconnu sur PUT/DELETE)                | `B-05`, `B-10`, `B-11`                                 | Intégration API / Haute | API démarrée, ID MongoDB valide inexistant `000000000000000000000000`                                                                                    | ID inexistant                                                                                                    | Envoyer `PUT /api/tasks/{idInconnu}` puis `DELETE /api/tasks/{idInconnu}`                                        | HTTP `404` avec `error` pour les deux requêtes, aucune modification en base                                                           | PUT (priorité string) → `500` ; PUT (priorité numérique) → `200` corps `null` ; DELETE inconnu → `204` (attendus : `404`/`400`/`404`)        | Échec         | P-05                         |
| **TC-08** | `CR-1` / Contrat API (suppression)                     | `B-10`, `B-14`                                         | Intégration API / Haute | Une tâche existante `id` en base `tasktimer_test`                                                                                                        | ID existant                                                                                                      | Envoyer `DELETE /api/tasks/{id}`, vérifier réponse puis `GET /api/tasks`                                         | HTTP `204` sans corps de réponse ; tâche absente de `GET /api/tasks` et de la base                                                    | HTTP `204` sans corps ; tâche absente du `GET` et de la base                                                                                 | Succès        | P-05                         |
| **TC-09** | `CR-1`, `CR-3`, `CR-6` / Parcours E2E succès           | `B-01`, `B-13`, `B-14`, `B-15`, `B-18`, `B-19`, `B-21` | E2E / Haute             | Frontend et backend démarrés sur `tasktimer_test`, navigateur ouvert                                                                                     | Titre `"[Titre E2E]"`, priorité `Élevée` (`high`), description `"[Desc E2E]"`                                    | Créer la tâche dans l'UI, recharger la page, la modifier, recharger, puis la supprimer                           | Tâche affichée en français (`Élevée`), persistée après rechargement, modifiée et supprimée durablement ; charte UI respectée          | Liste non chargée à l'ouverture (0 item, « No tasks yet. » malgré 2 tâches en base) ; parcours interrompu au premier contrôle                | Échec         | P-06 + captures-avant/tc09-1 |
| **TC-10** | `CR-2`, `CR-4`, `CR-6` / Parcours E2E erreur           | `B-15`, `B-16`, `B-17`                                 | E2E / Haute             | Frontend démarré sur `tasktimer_test`                                                                                                                    | Titre vide ou backend arrêté                                                                                     | Tenter de créer une tâche avec titre vide (ou avec backend arrêté)                                               | Message d'erreur visible au format `Erreur : [message]` (`#c1121f` sur `#ffeef0`), aucun faux ajout dans la liste, saisie conservée   | Liste non chargée (0 item au lieu de 2) ; parcours interrompu avant les contrôles d'erreur                                                   | Échec         | P-06                         |
| **TC-11** | Performance (`GET /api/tasks`)                         | `[Risque latence / charge]`                            | Performance / Moyenne   | Backend et MongoDB (`tasktimer_test`) démarrés avec `200` tâches de test ; seuil fixé avant exécution : `moyenne <= 200 ms, p95 <= 500 ms, 0 % d'erreur` | `1000` requêtes `GET /api/tasks` avec concurrence `20`                                                           | Exécuter le protocole de charge reproductible et relever latences et codes HTTP                                  | `100 %` de réponses `200`, temps moyen `<= 200 ms` et p95 `<= 500 ms`                                                                 | Moyenne 131,8 ms ; p95 206,7 ms ; 1000/1000 réponses `200` ; 0 erreur ; débit 150,9 req/s                                                    | Seuil atteint | P-07                         |
| **TC-12** | Sécurité (rejet entrée invalide sans altération)       | `B-02`, `B-03`, `B-08`, `B-09`                         | Sécurité / Haute        | API démarrée sur `tasktimer_test` ; état initial des documents et compte de tâches relevé                                                                | Payload invalide / champs forgés : `{"title": "", "priority": "admin", "createdAt": "2000-01-01T00:00:00.000Z"}` | Envoyer `POST /api/tasks` et `PUT /api/tasks/{idExistant}` avec données invalides/forgées, puis vérifier la base | Requête rejetée (`400`), aucun document créé ou modifié en base, aucune date forgée appliquée                                         | POST invalide + forgé → `500` (rejet par CastError, pas par validation) ; PUT dates forgées → `500` ; aucune écriture ni date forgée en base | Échec         | P-05                         |

---

---

# 6. Implémentation et exécution des tests [AUTO, RES]

## 6.1 Mise en œuvre de la suite de tests

La suite de tests est isolée du code applicatif dans le dossier `tests/` (commits `edaddb6` et `06112a1`). Elle cible systématiquement la base `tasktimer_test` et jamais la base de démonstration.

| Élément                                                      | Contenu                                                                             | Niveau      |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------- | ----------- |
| `tests/unit/validation.test.js`                              | TC-01, TC-02 — contrat du validateur `{ ok, errors }`, sans base ni réseau          | Unitaire    |
| `tests/api/tasks.api.test.js`                                | TC-03 à TC-08, TC-12 — API réelle (app Express en mémoire) sur `tasktimer_test`     | Intégration |
| `tests/e2e/app.e2e.spec.js`                                  | TC-09, TC-10 — parcours navigateur Chromium headless (succès, erreurs, charte)      | E2E         |
| `tests/e2e/global-setup.mjs`                                 | amorçage de `tasktimer_test` (2 tâches héritées, priorité numérique)                | E2E         |
| `tests/perf/load.mjs`                                        | TC-11 — 200 tâches, 1000 requêtes GET, concurrence 20, seuils fixés avant exécution | Performance |
| `tests/helpers/db.js`                                        | réinitialisation, comptage et lecture brute de la base de test                      | Commun      |
| `tests/playwright.config.js` + `frontend/vite.e2e.config.js` | environnement E2E hermétique : backend 3001 (`tasktimer_test`), Vite dédié 5174     | E2E         |

```bash
cd tests && npm install && npx playwright install chromium   # une seule fois
npm run test:unit    # TC-01, TC-02
npm run test:api     # TC-03..TC-08, TC-12
npm run test:e2e     # TC-09, TC-10 (serveurs démarrés automatiquement)
npm run test:perf    # TC-11 (démarrer d'abord un backend de test sur 3001)
```

Points d'isolation : le backend E2E est démarré par Playwright avec `MONGODB_URI=mongodb://127.0.0.1:27017/tasktimer_test` et `reuseExistingServer: false` (impossible de pointer accidentellement sur la base de démonstration) ; la base est réinitialisée avant chaque cas ; les captures d'écran E2E sont paramétrables via `E2E_CAPTURE_DIR`.

## 6.2 Enregistreur de preuves (P-01 à P-13)

| Réf.           | Contenu                                                                                      | Fichier (`docs/preuves/`)                                                   |
| -------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| P-01           | Démarrage API : GET /api/tasks → 200 + `[]`                                                  | `P-01-demarrage-api.txt`                                                    |
| P-02           | Démarrage interface : 200, HTML Vue servi, proxy /api                                        | `P-02-demarrage-ui.txt`                                                     |
| P-02 (capture) | Accueil de l'interface (version buggée)                                                      | `P-02-capture-accueil-avant.png`                                            |
| P-03           | Persistance : tâche conservée après redémarrage du backend                                   | `P-03-persistance.txt`                                                      |
| P-04           | Campagne initiale — tests unitaires (2/2 en échec)                                           | `P-04-tests-unitaires-avant.txt`                                            |
| P-05           | Campagne initiale — tests API (1/7 en succès)                                                | `P-05-tests-api-avant.txt`                                                  |
| P-06           | Campagne initiale — tests E2E (2/2 en échec) + capture                                       | `P-06-tests-e2e-avant.txt`, `captures-avant/tc09-1-liste-au-chargement.png` |
| P-07           | Performance initiale (seuil atteint)                                                         | `P-07-perf-avant.txt`                                                       |
| P-08           | Après correction — tests unitaires (2/2 succès)                                              | `P-08-tests-unitaires-apres.txt`                                            |
| P-09           | Après correction — tests API (7/7 succès)                                                    | `P-09-tests-api-apres.txt`                                                  |
| P-10           | Après correction — tests E2E (2/2 succès) + 6 captures                                       | `P-10-tests-e2e-apres.txt`, `captures-apres/`                               |
| P-11           | Performance après correction (seuil atteint)                                                 | `P-11-perf-apres.txt`                                                       |
| P-12           | Vérification manuelle de la stack de démonstration corrigée                                  | `P-12-verif-manuelle-demo.txt`, `P-12-capture-accueil-apres.png`            |
| P-13           | Vérification finale avant remise : suite complète relancée, 12/12, seuil performance atteint | `P-13-verification-finale.txt`                                              |

## 6.3 Exécution initiale sur TaskTimer_Bugged (avant correction)

Bilan : 12 cas exécutés, **10 en échec**, TC-08 et TC-11 conformes. Conformément au §5.5, ces échecs sont les résultats attendus sur une version volontairement défaillante : chaque échec relève une anomalie référencée (critère RES2/RES3).

| Cas de test  | Statut initial | Anomalies révélées                                                                                                           | Preuve                 |
| ------------ | -------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| TC-01, TC-02 | Échec          | B-02 (validateur stub : `true` pour tout)                                                                                    | P-04                   |
| TC-03        | Échec          | B-01 (POST valide → 500, CastError priorité)                                                                                 | P-05                   |
| TC-04        | Échec          | B-02, B-03 (titre espaces → 500 au lieu de 400)                                                                              | P-05                   |
| TC-05        | Échec          | B-12 (JSON malformé → 200 « Something went wrong »)                                                                          | P-05                   |
| TC-06        | Échec          | B-04 (PUT priorité string → 500)                                                                                             | P-05                   |
| TC-07        | Échec          | B-05 (PUT inconnu → 200 + `null`), B-10 (DELETE inconnu → 204), B-04 (PUT string → 500)                                      | P-05                   |
| TC-08        | Succès         | — (DELETE nominal conforme : 204 sans corps, disparition persistée)                                                          | P-05                   |
| TC-09        | Échec          | B-21 (liste non chargée à l'ouverture), B-19/B-20 (libellés anglais, charte)                                                 | P-06 + captures-avant/ |
| TC-10        | Échec          | B-21, B-17, B-15, B-16                                                                                                       | P-06                   |
| TC-11        | Seuil atteint  | — (GET nominal performant)                                                                                                   | P-07                   |
| TC-12        | Échec          | B-02/B-04 (rejet par CastError 500 au lieu de validation 400) ; dates forgées acceptées sur payload valide (B-08/B-09, code) | P-05                   |

Extraits significatifs de P-05 (journal morgan de l'API testée) :

```text
PUT /api/tasks/000000000000000000000000 500 4.545 ms - 25     # payload priorité string (B-04)
PUT /api/tasks/000000000000000000000000 200 14.070 ms - 4     # payload castable : corps "null" (B-05)
DELETE /api/tasks/000000000000000000000000 204 9.306 ms - -   # ID inconnu (B-10)
POST /api/tasks 500 2.091 ms - 25                             # POST valide (B-01)
```

```text
AssertionError: PUT priorité hors contrat : statut attendu 400, observe : 200 corps "null"
AssertionError: TC-05 … statut attendu 400, observe : 200 {"error":"Something went wrong"}
```

## 6.4 Performance (TC-11)

| Mesure (200 tâches, 1000 requêtes, concurrence 20) | Avant correction  | Après correction  | Seuil    |
| -------------------------------------------------- | ----------------- | ----------------- | -------- |
| Réponses 200                                       | 100 %             | 100 %             | 100 %    |
| Latence moyenne                                    | 131,8 ms          | 129,4 ms          | ≤ 200 ms |
| p50                                                | 124,2 ms          | 110,9 ms          | —        |
| p95                                                | 206,7 ms          | 267,3 ms          | ≤ 500 ms |
| p99                                                | 264,3 ms          | 379,8 ms          | —        |
| Maximum                                            | 648,7 ms          | 562,5 ms          | —        |
| Débit                                              | 150,9 req/s       | 153,8 req/s       | —        |
| Erreurs                                            | 0                 | 0                 | 0        |
| **Verdict**                                        | **Seuil atteint** | **Seuil atteint** | —        |

Limites : mesures sur poste de développement (2 vCPU, environnement partagé). Elles sont reproductibles via `tests/perf/load.mjs` et servent de référence relative avant/après, non de qualification de production.

## 6.5 Sécurité (TC-12)

- **Avant** : POST invalide + `createdAt` forgé → 500 (rejet par CastError et non par validation) ; PUT avec dates forgées → 500 ; aucune écriture en base. Sur payload valide, les dates forgées sont acceptées (B-08/B-09, établi par lecture du code).
- **Après** : POST invalide + forgé → 400 `{"error":"Le titre est obligatoire et ne peut pas être vide. La priorité doit être low, medium ou high."}` ; PUT avec `createdAt`/`updatedAt` forgés → 200 avec dates serveur uniquement (`createdAt` immuable, `updatedAt` réécrit par le serveur) ; whitelist des champs métier (S-08).

## 6.6 Exécution après correction et non-régression

Bilan : **12/12 conformes** (P-08 à P-11), sans régression sur le cas nominal TC-08 ni sur la performance TC-11. La campagne complète a été relancée après application des correctifs (ordre du §8). Vérification manuelle complémentaire sur la stack de démonstration corrigée : P-12 — POST titre vide → 400, JSON malformé → 400, PUT priorité invalide → 400, GET ID inconnu → 404, capture de l'interface corrigée.

Transparence : entre les deux campagnes E2E, deux localisateurs du scénario ont été ajustés (sélection de l'élément en mode édition, dont le titre devient la valeur d'un input, et compte initial de TC-10 rendu dynamique) — sans aucune modification des comportements attendus, qui restent identiques avant/après.

---

# 7. Analyse des résultats et traçabilité [RES, DOC]

## 7.1 Bilan de l'exécution initiale

L'exécution initiale confirme l'analyse statique : 10 des 12 cas échouent, et les 21 anomalies du §3.1 sont couvertes par au moins un cas de test (B-08, B-09 et B-11 par lecture de code, vérifiées au re-test). Deux cas passent en nominal (TC-08, TC-11) : les défaillances se concentrent sur les cas d'erreur, la validation et les écritures UI — précisément les zones prioritaires du §5.1.

Trois enseignements :

1. **L'illusion de succès est systémique** : toute erreur API est transformée en 200/204 (B-11, B-12) et toute action UI simule le succès (B-13 à B-15). Un jeu de tests nominal seul (TC-08) aurait donné une image faussement saine de l'application.
2. **La validation est doublement absente** : le stub accepte tout (B-02) et le schéma Mongoose accepte tout (B-03) ; les rejets n'existent qu'au stade du CastError, masqués en 500 ou 200.
3. **La priorisation du §5.1 est validée par les résultats** : les flux d'écriture et la gestion d'erreurs concentrent les échecs bloquants, les libellés/charte n'apparaissent qu'après débloquage des parcours (TC-09).

## 7.2 Matrice de traçabilité exigences ↔ anomalies ↔ tests

| Exigence                                    | Anomalies liées              | Cas de test                              | Verdict avant | Verdict après |
| ------------------------------------------- | ---------------------------- | ---------------------------------------- | ------------- | ------------- |
| CR-1 (CRUD persisté)                        | B-01, B-13, B-14, B-15, B-21 | TC-03, TC-06, TC-08, TC-09               | Non conforme  | Conforme      |
| CR-2 (validation des données)               | B-02, B-03, B-04, B-17       | TC-01, TC-02, TC-04, TC-05, TC-10, TC-12 | Non conforme  | Conforme      |
| CR-3 (affichage français, priorités)        | B-03, B-18, B-19             | TC-09                                    | Non conforme  | Conforme      |
| CR-4 (erreurs visibles, pas de faux succès) | B-13, B-14, B-15, B-16, B-17 | TC-09, TC-10                             | Non conforme  | Conforme      |
| CR-5 (dates serveur)                        | B-06, B-07, B-08, B-09       | TC-03, TC-06, TC-12                      | Non conforme  | Conforme      |
| CR-6 (charte graphique)                     | B-20, B-21                   | TC-09, TC-10 (contrôles CSS)             | Non conforme  | Conforme      |
| Contrat API (200/201/204/400/404/500)       | B-04, B-05, B-10, B-11, B-12 | TC-04, TC-05, TC-06, TC-07, TC-12        | Non conforme  | Conforme      |
| Performance (GET sous charge)               | Risque latence (§4.4)        | TC-11                                    | Conforme      | Conforme      |
| Sécurité (rejet sans altération)            | B-02, B-08, B-09             | TC-12                                    | Non conforme  | Conforme      |

## 7.3 Risques confirmés (§4.4) et évolution après correction

| Risque                                             | Confirmé par                                                       | Évolution après correction                                    |
| -------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------- |
| Faux succès et perte de données côté UI            | TC-09/TC-10 (liste vide à l'ouverture, aucune persistance)         | Levé : aucune écriture avant confirmation API (P-10)          |
| Corruption ou incohérence des données en base      | TC-04/TC-06 (CastError, écrasement de createdAt prévu par le code) | Levé : validation + schéma strict + timestamps (P-09)         |
| Masquage des erreurs API et UI                     | TC-05/TC-07 (200/204 pour des erreurs)                             | Levé : 400/404/500 honnêtes, bandeau d'erreur UI (P-09, P-10) |
| Non-conformité ergonomique, linguistique et charte | TC-09 (libellés anglais, priorités brutes, charte)                 | Levé : libellés FR et charte vérifiés en CSS (P-10)           |
| Exposition de configuration / hygiène du dépôt     | A-05 confirmée, A-07 infirmée                                      | CORS restreint (S-14) ; `.env` non versionné (vérifié)        |

## 7.4 Conclusion sur la stratégie de test

La démarche « comprendre avant de tester, tester avant de corriger » a été respectée : l'analyse statique (section 3) a nourri un concept et une stratégie basés sur les risques (sections 4 et 5), l'exécution initiale a transformé chaque hypothèse en preuve mesurée, et les corrections n'ont été appliquées qu'après archivage des résultats. La relance complète de la suite (12/12 conformes) démontre à la fois l'efficacité des correctifs et la non-régression des comportements nominaux ; la suite reste exécutable en quelques minutes et constitue le filet de sécurité pour toute évolution ultérieure de l'application.

---

# 8. Corrections et vérification [COR, PER, SEC]

Corrections implémentées et vérifiées lors de l'étape 5. Correctifs applicatifs : commit `1eeb533` (backend + frontend) ; suite de tests : commits `edaddb6` et `06112a1`. Preuves avant/après archivées dans `docs/preuves/` (enregistreur §6.2).

| ID anomalie            | Cause identifiée                                                                                                         | Correction appliquée (S-xx)                                                                                                | Fichier(s) modifié(s) (commit `1eeb533`)                                 | Test de vérification — résultat                                                                                                                                                                                                                                                                | Statut final          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| B-13, B-14, B-15, B-21 | Logique optimiste : index au lieu d'ID, res.ok jamais testé, GET au lieu de DELETE, mutation de liste avant confirmation | S-01 : refonte du CRUD frontend (attente de la réponse API avant toute mise à jour, gestion des erreurs)                   | frontend/src/App.vue                                                     | TC-09 : création → 201 et persistance au rechargement, édition → PUT sur `_id` et persistance, suppression → 204 et disparition persistée ; TC-10 : titre vide → 0 requête POST et bandeau visible, backend injoignable (requête avortée) → message, saisie conservée, aucun faux ajout (P-10) | Corrigé et vérifié    |
| B-01, B-03             | Schéma laxiste : priority Number sans enum, title non requis                                                             | S-02 : modèle conforme CR-2/CR-3 (title requis non vide, priority String enum low/medium/high, timestamps)                 | backend/src/models/task.js                                               | POST valide → 201 (TC-03) ; titre vide ou priorité hors liste → 400 (TC-04, TC-12) ; les données existantes à priorité numérique restent lisibles et nécessitent une migration d'affichage (P-09, P-12)                                                                                        | Corrigé et vérifié    |
| B-02, A-03             | Validateur stub retourne toujours true, résultat jamais testé dans la route                                              | S-03 : validateur réel retournant {ok, errors}, branché dans POST (et PUT, S-07) avec réponse 400                          | backend/src/utils/validation.js, backend/src/routes/tasks.js             | Titre vide/absent → 400 ; priorité hors liste → 400 ; cas valides → 201 (TC-01, TC-02, TC-04) (P-08)                                                                                                                                                                                           | Corrigé et vérifié    |
| B-12                   | Statut 200 codé en dur dans le middleware d'erreur                                                                       | S-04 : handler honnête respectant err.status (400 pour JSON malformé, 500 sinon)                                           | backend/src/server.js                                                    | JSON malformé → 400 « JSON malformé » ; erreurs internes → 500 (TC-05, P-09 ; P-12)                                                                                                                                                                                                            | Corrigé et vérifié    |
| B-05, B-10, B-11       | Retours null non testés ; catch du DELETE répondant 204                                                                  | S-05 : tester le retour des services, 404 si null, next(e) dans les catch                                                  | backend/src/routes/tasks.js                                              | PUT ID inconnu → 404 ; PUT priorité hors contrat → 400 ; DELETE ID inconnu → 404 (TC-07, P-09)                                                                                                                                                                                                 | Corrigé et vérifié    |
| B-06, B-07             | data.createdAt réassignée à chaque PUT ; pas de timestamps                                                               | S-06 : createdAt immutable, timestamps:true, suppression de l'assignation                                                  | backend/src/models/task.js, backend/src/services/taskService.js          | PUT réussi → createdAt inchangé (réponse et base), updatedAt actualisé (TC-06, P-09)                                                                                                                                                                                                           | Corrigé et vérifié    |
| B-04, A-02             | PUT sans validation, sémantique partielle                                                                                | S-07 : valider le payload PUT (mêmes règles que POST), remplacement complet des trois champs (description → '' par défaut) | backend/src/routes/tasks.js, backend/src/services/taskService.js         | PUT corps vide → 400 ; PUT complet valide → 200 avec les trois champs remplacés ; payload invalide → 400 avant toute recherche (TC-06, TC-07, P-09)                                                                                                                                            | Corrigé et vérifié    |
| B-08, B-09, A-06       | req.body transmis brut                                                                                                   | S-08 : whitelist des champs title, priority, description ; champ dueDate retiré du schéma                                  | backend/src/services/taskService.js, backend/src/models/task.js          | POST/PUT avec dates forgées → valeurs serveur uniquement, createdAt immuable, updatedAt réécrit (TC-12, P-09)                                                                                                                                                                                  | Corrigé et vérifié    |
| B-16, B-19, B-18       | Catchs vides, libellés anglais, pas de mapping des priorités                                                             | S-09 : alimentation de error.value dans chaque action, libellés français, mapping Faible/Moyenne/Élevée                    | frontend/src/App.vue                                                     | Bandeau « Erreur : … » visible pour chaque action en échec ; priorités et libellés français partout (TC-09, TC-10, P-10)                                                                                                                                                                       | Corrigé et vérifié    |
| B-17                   | Aucun contrôle avant envoi                                                                                               | S-10 : validation UI (titre obligatoire, priorité valide) avant POST                                                       | frontend/src/App.vue                                                     | Titre vide → aucun appel réseau (collecteur de requêtes), message affiché, saisie conservée (TC-10, P-10)                                                                                                                                                                                      | Corrigé et vérifié    |
| B-20, B-21             | Styles non conformes, pas de onMounted                                                                                   | S-11 : charte CR-6 (#007BFF, survol #0056b3, Arial/Roboto 14px, bandeau #c1121f/#ffeef0), chargement initial de la liste   | frontend/src/App.vue                                                     | Contrôles CSS E2E conformes ; liste affichée à l'ouverture (TC-09, TC-10, P-10) ; capture P-12                                                                                                                                                                                                 | Corrigé et vérifié    |
| A-01, A-04, A-05       | Hypothèses confirmées de durcissement                                                                                    | S-12 (GET /:id → 404), S-13 (clés de liste stables), S-14 (CORS restreint, configurable CORS_ORIGIN)                       | backend/src/routes/tasks.js, backend/src/server.js, frontend/src/App.vue | GET /:id inconnu → 404 (P-12) ; clé v-for = _id réel (P-10) ; CORS restreint par défaut, UI de démonstration fonctionnelle via proxy (P-12)                                                                                                                                                    | Corrigé et vérifié    |
| A-07                   | Hypothèse infirmée : backend/.env n'est pas versionné                                                                    | S-15 : sans objet (aucune modification)                                                                                    | —                                                                        | `git ls-files backend/.env` vide ; `.gitignore` ignore `*.env`                                                                                                                                                                                                                                 | Infirmée — sans objet |

## Ordre d'application appliqué

Conforme à l'ordre recommandé : S-04 (statuts honnêtes) → S-02, S-03, S-06 (modèle, validation, dates) → S-05, S-07, S-08 (contrat PUT/DELETE, whitelist) → S-01, S-09, S-10, S-11 (frontend) → S-12 à S-14 (durcissement ; S-15 sans objet). Le backend a été corrigé avant le frontend, afin de ne pas réinstaller l'illusion de succès (B-15) sur une API qui répondait encore 500 (B-01).

## Tests de non-régression exécutés

Après application des correctifs, la campagne complète a été relancée :

- tests unitaires de validation : 2/2 (P-08) ;
- tests d'intégration API : 7/7, dont le cas nominal TC-08 sans régression (P-09) ;
- parcours E2E : 2/2, avec les six captures de `captures-apres/` (P-10) ;
- performance : seuil atteint sans dégradation — moyenne 129,4 ms, p95 267,3 ms, 0 erreur (P-11) ;
- vérification manuelle du parcours complet sur la stack de démonstration : création 201, rejets 400, GET inconnu 404, capture d'accueil corrigée (P-12).

Vérification finale avant remise (18.12.2026, P-13) : relance intégrale de la suite sur le dépôt final, sur la base isolée `tasktimer_test` — tests unitaires 2/2, tests API 7/7, parcours E2E 2/2, performance conforme (moyenne 98,8 ms, p95 144,4 ms, 1000/1000 réponses 200, 0 erreur, seuil atteint). Bilan : 12/12 cas conformes, aucune régression.

---

# 9. Conclusion et bilan

## 9.1 Synthèse de la qualité observée

La version remise `TaskTimer_Bugged` présentait une illusion de succès systémique : les trois écritures de l'interface simulaient un succès sans persistance (B-13 à B-15), l'API transformait les erreurs en 200/204 (B-11, B-12) et la validation était doublement absente (stub côté utilitaire B-02, schéma laxiste côté modèle B-03). L'analyse initiale a recensé 21 anomalies confirmées (4 bloquantes, 11 élevées, 6 moyennes) et 7 hypothèses de lecture de code, toutes tranchées (6 confirmées, 1 infirmée).

Après application des correctifs S-01 à S-14, la campagne complète est passée de 10/12 échecs (état initial documenté) à **12/12 conformes** (100 % de réussite, au-delà du seuil de mise en production de 85 % fixé en §4.6), sans régression sur les cas nominaux TC-08 et TC-11, et le seuil de performance fixé avant exécution est atteint avant comme après correction. La matrice de traçabilité (§7.2) montre que les six critères de réception CR-1 à CR-6, le contrat API et les exigences de performance et de sécurité sont couverts par au moins un cas de test et sont tous conformes après correction. Les correctifs respectent la démarche imposée : comprendre avant de tester, tester avant de corriger — aucun correctif n'a été appliqué avant l'archivage des résultats initiaux (P-04 à P-07).

## 9.2 Risques restants et limites des tests

- **Données historiques à priorité numérique** : le schéma corrigé restreint `priority` à `low/medium/high` ; les tâches héritées avec priorité numérique restent lisibles mais exigeraient une migration d'affichage en production (constaté P-09/P-12, hors mandat).
- **Portée des mesures de performance** : les mesures proviennent d'un poste de développement (2 vCPU, environnement partagé) ; elles servent de référence relative avant/après et ne constituent pas une qualification de production.
- **Couverture navigateur** : les parcours E2E s'exécutent sur Chromium headless uniquement ; Firefox et WebKit ne sont pas couverts.
- **Couverture ≠ qualité** : la suite couvre le CRUD, la validation, le contrat HTTP, les dates serveur et la charte ; elle ne remplace pas une revue de sécurité complète (pas d'authentification dans le périmètre du cahier des charges) ni des tests de charge au-delà du protocole défini.
- **`GET /api/tasks/:id`** : hors périmètre obligatoire, tout de même durci (404 sur ID inconnu, S-12) ; son contrat exact resterait à confirmer si l'endpoint devient obligatoire.

## 9.3 Difficultés rencontrées

Les difficultés d'installation et d'exécution sont détaillées en §2.5 (MongoDB 4.4 imposé, coexistence de deux instances Mongoose, sockets keep-alive du runner de tests, conflits de ports entre campagnes, Chromium à installer). La plus formatrice fut la gestion de l'isolation : base dédiée `tasktimer_test`, ports dédiés et `reuseExistingServer: false` garantissent qu'aucune campagne ne touche la base de démonstration.

## 9.4 Apprentissages et bilan critique

Trois enseignements structurent ce bilan (§7.1) : un jeu de tests purement nominal (TC-08) aurait donné une image faussement saine de l'application ; la validation doit être prouvée à ses deux niveaux (utilitaire et modèle) et non supposée ; la priorisation basée sur les risques (§5.1) a été validée par les résultats, les échecs bloquants concentrés exactement là où l'analyse les prévoyait. Enfin, la suite de tests livrée dans `tests/` reste exécutable en quelques minutes et constitue le filet de sécurité pour toute évolution ultérieure de l'application — c'est, avec les preuves avant/après, le principal livrable d'ingénierie du projet.

---

# 10. Annexes et fichiers remis

## 10.1 Livrables

| Livrable (CDC §7)                | Fichier / emplacement                                  | Commit / version                                     |
| -------------------------------- | ------------------------------------------------------ | ---------------------------------------------------- |
| 1. Rapport final (PDF)           | `docs/R-450-gillhorset-RapportDeProjet.pdf` (+ `.md`) | Finalisation du 18.12.2026 — PDF à générer |
| 2. Projet avec tests et scripts  | `backend/`, `frontend/`, `tests/`, `README.md`         | `1eeb533` (corrections), `edaddb6`/`06112a1` (tests) |
| 3. TESTING.md                    | `TESTING.md` (racine du dépôt)                         | Finalisation du 18.12.2026                           |
| 4. Journal de travail            | `docs/J-450-gillhorset-JournalDeTravail.md`            | Finalisation du 18.12.2026                           |
| 5. Preuves d'exécution et retest | `docs/preuves/` (P-01 à P-13, captures avant/après)    | `edaddb6` à `06112a1` + P-13                         |

Commits clés : `c323311` (projet remis), `edaddb6` (suite de tests TC-01 à TC-12), `1eeb533` (corrections S-01 à S-14), `06112a1` (TC-07 enrichi), puis commits de finalisation du 18.12.2026 (voir `git log`).

## 10.2 Index des preuves et captures

Voir le tableau de l'enregistreur §6.2 (P-01 à P-13) et les dossiers `docs/preuves/captures-avant/` (état buggé) et `docs/preuves/captures-apres/` (état corrigé : liste au chargement, après création, après modification, après suppression, erreur titre vide, erreur backend injoignable).

## 10.3 Commandes de reproduction

```bash
# Application (démonstration)
cd backend  && npm install && cp .env.example .env && npm run dev   # API : http://localhost:3000
cd frontend && npm install && npm run dev                           # UI  : http://localhost:5173
# MongoDB : docker start tasktimer-mongo   (mongo:4.4, port 27017)

# Suite de tests (base isolée tasktimer_test, jamais la base de démonstration)
cd tests && npm install && npx playwright install chromium
npm run test:unit    # TC-01, TC-02
npm run test:api     # TC-03..TC-08, TC-12
npm run test:e2e     # TC-09, TC-10 (serveurs dédiés 3001/5174 démarrés automatiquement)
npm run test:perf    # TC-11 (démarrer d'abord un backend de test sur 3001, cf. tests/README.md)
```

## 10.4 Jeux de données

- **Nominal** : tâches valides couvrant `low`, `medium`, `high`, avec et sans `description`.
- **Invalide / limite** : titre vide `""`, titre à espaces `"   "`, priorités `"urgent"`, `1`, `null`, absente ; JSON malformé ; identifiants mal formés ou inexistants ; dates forgées `createdAt`/`updatedAt` dans le corps des requêtes.
- **Performance** : 200 tâches amorcées dans `tasktimer_test`, 1000 requêtes `GET /api/tasks`, concurrence 20 ; seuils fixés avant exécution (moyenne ≤ 200 ms, p95 ≤ 500 ms, 0 % d'erreur).
- **E2E** : amorçage `tests/e2e/global-setup.mjs` (2 tâches héritées à priorité numérique), captures paramétrables via `E2E_CAPTURE_DIR`.
