# Journal de travail — Projet TaskTimer (module 450)

Élève : Gillian L'Horset — Travail individuel, 32 périodes réparties en 7 séquences (CDC §5).
Les dates et livrables sont corroborés par l'historique Git du dépôt (`git log`) et par
les preuves horodatées de `docs/preuves/`. Durées relevées au chrono de travail personnel
et réparties sur les séquences du plan.

## Vue d'ensemble

| Séquence (CDC) | Dates | Durée | État | Tâches principales |
| -------------- | ----- | ----- | ---- | ------------------ |
| 1-2 | 11.12.2026 (matinée) | 6 p | Terminé | Installation et découverte ; analyse initiale et identification des risques |
| 3-4 | 11.12.2026 (après-midi) | 8 p | Terminé | Concept, stratégie et environnement de test ; scénarios et cas de test TC-01 à TC-12 |
| 5-6 | 11.12.2026 (après-midi) | 10 p | Terminé | Automatisation et exécution (unitaire, API, E2E) ; performance et sécurité ; analyse des résultats |
| 7 | 11.12.2026 (fin de journée) et 16.12.2026 | 8 p | Terminé | Corrections S-01 à S-14, retests et non-régression ; finalisation du rapport |
| Finalisation livrables | 18.12.2026 | ~3 p (hors budget CDC) | Terminé | Re-vérification complète de la suite, TESTING.md, journal, sections 9-10 du rapport, export PDF, commits |

Total budget CDC : 32 périodes — consommées.

## Détail par date

### 11.12.2026 — Journée principale (séquences 1 à 7)

| Heures (≈) | Tâches | Durée | État | Sources et fichiers concernés | Aides | Difficultés | Succès |
| ---------- | ------ | ----- | ---- | ----------------------------- | ----- | ----------- | ------ |
| 12:20-13:40 | Lecture du CDC, de la grille et du modèle de rapport ; mise en place de l'environnement : Node 24, conteneur Docker `tasktimer-mongo`, `npm install` backend/frontend, copie `.env.example` → `.env` | 2 p | Terminé | `docs/S-450-01_…pdf`, `backend/.env.example`, `frontend/` | Docs Docker, Node.js | MongoDB `latest` ne démarre pas → passage à `mongo:4.4` (consigné §2.5) | API 200 et UI 200 vérifiées (P-01, P-02) ; persistance contrôlée après redémarrage (P-03) |
| 13:40-14:30 | Exploration UI/API ; lecture du code ; recensement des anomalies B-01 à B-21 et hypothèses A-01 à A-07 avec gravité/priorité | 2 p | Terminé | `docs/anomalies.md`, `docs/suggestions.md`, `backend/src/`, `frontend/src/App.vue` | CDC (CR-1 à CR-6, contrat API) | Distinguer anomalies reproduites (B-01…) et constats de lecture de code (B-08, B-09, B-11) | Tableau d'analyse initiale structuré (§3.1), répartition 4 bloquantes / 11 élevées / 6 moyennes |
| 14:30-15:00 | Concept et stratégie de test ; définition des risques liés aux anomalies ; base de test isolée `tasktimer_test` ; 12 cas de test avec résultats attendus précis ; seuil de performance fixé avant exécution | 2 p | Terminé | `rapport.md` (§4, §5), `tests/` (arborescence) | Modèle de rapport S-P450 | Formuler des critères d'entrée/sortie mesurables et un seuil perf justifié | Stratégie bottom-up et priorisation par risques validées (§5.1) |
| 15:00-15:50 | Implémentation de la suite : tests unitaires (TC-01/02), intégration API (TC-03 à 08, TC-12), E2E Playwright (TC-09/10), script de charge (TC-11) ; exécution initiale sur la version buggée et archivage des preuves | 3 p | Terminé | `tests/unit/`, `tests/api/`, `tests/e2e/`, `tests/perf/`, `tests/helpers/db.js`, `docs/preuves/P-04…P-07` | Docs Node `--test`, Playwright, Mongoose | Deux instances Mongoose coexistantes (« buffering timed out ») ; processus API qui ne se termine pas (keep-alive) → `--test-force-exit` ; conflit de ports E2E/perf → ports dédiés 3001/5174 ; Chromium à installer | Campagne initiale complète : 10/12 échecs révélateurs, TC-08 et TC-11 conformes (P-04 à P-07) — commit `edaddb6` |
| 15:50-15:56 | Corrections S-01 à S-14 (backend puis frontend) ; relance complète : 12/12 conformes ; preuves avant/après archivées ; captures E2E ; mise à jour du rapport (sections 6 à 8) | 2 p | Terminé | `backend/src/*`, `frontend/src/App.vue`, `docs/preuves/P-08…P-12`, `rapport.md` | CDC (ordre : statuts honnêtes → modèle/validation → contrat PUT/DELETE → UI → durcissement) | Ne pas corriger avant d'avoir archivé les résultats initiaux ; réglage de 2 localisateurs E2E entre campagnes (documenté §6.6) | 12/12 conformes, seuil perf atteint après correction ; vérification manuelle de la démo (P-12) — commits `1eeb533`, `06112a1`, `a8714d1` |

### 16.12.2026 — Relecture du rapport (séquence 7, fin)

| Tâches | Durée | État | Sources et fichiers concernés | Difficultés | Succès |
| ------ | ----- | ---- | ----------------------------- | ----------- | ------ |
| Relecture du rapport, reformatage des tableaux (préttier), extraction partielle vers `R-I450-gillhorset-RapportDeProjet.md` ; contrôle de cohérence anomalies ↔ tests ↔ preuves | 2 p | Terminé | `docs/rapport.md` | Garder la cohérence des identifiants B-xx/TC-xx/P-xx entre tableaux | Rapport complet jusqu'à la section 8, traçabilité vérifiée (§7.2) |

### 18.12.2026 — Finalisation des livrables (hors budget CDC)

| Tâches | Durée | État | Sources et fichiers concernés | Aides | Succès |
| ------ | ----- | ---- | ----------------------------- | ----- | ------ |
| Vérification finale : relance intégrale de la suite sur la base isolée (12/12, seuil perf atteint) ; preuve P-13 ; correction des références de commits du rapport (hashes d'avant rebase remplacés par les commits atteignables de `main`) ; page de garde, sommaire, sections 9-10 du rapport ; rédaction de `TESTING.md` et de ce journal ; export PDF du rapport final ; commits de finalisation | ~3 p | Terminé | `docs/R-I450-gillhorset-RapportDeProjet.md` + `.pdf`, `TESTING.md`, `docs/journal.md`, `docs/preuves/P-13-…txt` | Agent IA (Mistral Vibe) pour la revue des livrables et l'export PDF ; docs officielles Node/Playwright | Livrables 1 à 5 du CDC complets et commités |

## Bilan critique

**Ce qui a bien fonctionné** : la démarche imposée (comprendre avant de tester, tester
avant de corriger) a porté ses fruits — l'archivage des résultats initiaux avant tout
correctif a rendu les preuves avant/après incontestables, et la priorisation par risques
a concentré l'effort exactement là où les échecs bloquants se trouvaient. L'isolation
systématique (base `tasktimer_test`, ports dédiés, `reuseExistingServer: false`) a évité
toute pollution de la base de démonstration.

**Ce que je ferais différemment** : démarrer l'automatisation E2E plus tôt (les blocages
de parcours TC-09/TC-10 ont retardé la découverte des défauts d'affichage B-18 à B-21) ;
consigner les difficultés au fil de l'eau plutôt qu'en fin de séquence ; prévoir dès le
début le sort des données historiques à priorité numérique (migration d'affichage) ;
homogénéiser le poste de mesure avant/après pour la performance (même charge machine).

**Risques restants** : voir rapport §9.2 (mesures de performance relatives au poste de
développement, couverture Chromium uniquement, `GET /api/tasks/:id` hors contrat, données
héritées à migrer).
