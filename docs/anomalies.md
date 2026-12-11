# Anomalies TaskTimer_Bugged — version simplifiée

## Bloquantes

| ID   | Problème                                                                                                                                            | Où                           |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| B-01 | Le modèle stocke `priority` en Number alors que l'UI envoie "low/medium/high". Toute création depuis l'interface échoue en 500.                     | backend/src/models/task.js:5 |
| B-13 | L'édition envoie le PUT sur l'index du tableau (`/api/tasks/0`) au lieu de l'ID réel. Édition jamais persistée, succès simulé.                      | frontend/src/App.vue:38,70   |
| B-14 | La suppression retire la tâche de la liste localement puis envoie un GET au lieu d'un DELETE. La tâche réapparaît au rechargement.                  | frontend/src/App.vue:49,71   |
| B-15 | La création insère une fausse tâche (ID aléatoire) avant l'appel API, ignore les erreurs, vide le formulaire même en échec. Aucun message d'erreur. | frontend/src/App.vue:67      |

## Élevées

| ID   | Problème                                                                                                                    | Où                                                               |
| ---- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| B-02 | Le validateur retourne toujours true et la route ne teste jamais son résultat. Titres vides et données invalides acceptés.  | backend/src/utils/validation.js:2, backend/src/routes/tasks.js:8 |
| B-03 | Le modèle n'impose rien : titre facultatif, priorité numérique sans enum.                                                   | backend/src/models/task.js:3,5                                   |
| B-04 | PUT sans validation : corps vide → 200, priorité invalide ou `_id` fourni → 500 au lieu de 400.                             | backend/src/routes/tasks.js:9                                    |
| B-05 | PUT sur un ID inconnu renvoie 200 avec corps null au lieu de 404.                                                           | backend/src/routes/tasks.js:9                                    |
| B-06 | Chaque PUT écrase `createdAt` avec la date du jour. Violation de CR-5.                                                      | backend/src/services/taskService.js:5                            |
| B-07 | `updatedAt` n'est jamais mis à jour lors d'un PUT (pas de timestamps). Violation de CR-5.                                   | backend/src/models/task.js:7,9                                   |
| B-10 | DELETE sur un ID inconnu renvoie 204 au lieu de 404.                                                                        | backend/src/routes/tasks.js:10                                   |
| B-11 | Le catch du DELETE répond 204 : une erreur serveur est masquée en succès.                                                   | backend/src/routes/tasks.js:10                                   |
| B-12 | Le gestionnaire d'erreurs global renvoie toujours 200 ("Something went wrong"), y compris pour JSON malformé (400 attendu). | backend/src/server.js:12-15                                      |
| B-16 | Aucune erreur affichée côté UI pour créer/éditer/supprimer (catchs vides) ; seul message : "Load failed" en anglais.        | frontend/src/App.vue:20,66,67,70,71                              |
| B-17 | Aucune validation du formulaire avant envoi : titre vide envoyé tel quel.                                                   | frontend/src/App.vue:67                                          |

## Moyennes

| ID   | Problème                                                                                                                                                                                    | Où                                       |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| B-08 | PUT transmet `req.body` brut : le client peut imposer `updatedAt` et d'autres champs.                                                                                                       | backend/src/services/taskService.js:5    |
| B-09 | POST transmet le corps brut : le client peut forger `createdAt`.                                                                                                                            | backend/src/services/taskService.js:4    |
| B-18 | La priorité est affichée en brut (`[medium]`, `[1]`) au lieu de Faible/Moyenne/Élevée.                                                                                                      | frontend/src/App.vue:44                  |
| B-19 | Libellés d'interface en anglais : "Create", "Save", "Cancel", "Edit", "Delete", "No tasks yet."                                                                                             | frontend/src/App.vue:4,18,38,40,48,49,54 |
| B-20 | Charte non respectée : bouton vert au lieu de #007BFF, Times New Roman 12px au lieu d'Arial/Roboto 14px, erreurs sans fond #ffeef0 ni texte #c1121f, libellé du bouton principal incorrect. | frontend/src/App.vue:4,20,76,82          |
| B-21 | La liste ne se charge pas à l'ouverture (pas de onMounted) ; chargement caché derrière un bouton "Create task".                                                                             | frontend/src/App.vue:4,66                |

## Hypothèses (non confirmées, gravité faible)

| ID   | Problème                                                                                  | Où                                    |
| ---- | ----------------------------------------------------------------------------------------- | ------------------------------------- |
| A-01 | GET /api/tasks/:id renvoie 200 + null au lieu de 404.                                     | backend/src/routes/tasks.js:7         |
| A-02 | PUT fait une mise à jour partielle (findByIdAndUpdate) au lieu d'un remplacement complet. | backend/src/services/taskService.js:5 |
| A-03 | Contrat incohérent entre validation.js (commentaires annonçant {ok:false}) et la route.   | backend/src/utils/validation.js:2     |
| A-04 | Clés de v-for mixant _id et index, risque de désynchronisation DOM.                       | frontend/src/App.vue:24               |
| A-05 | CORS ouvert à toutes les origines.                                                        | backend/src/server.js:8               |
| A-06 | Champ dueDate dans le schéma, jamais utilisé, écrivable par le client.                    | backend/src/models/task.js:8          |
| A-07 | backend/.env versionné dans le dépôt.                                                     | backend/.env                          |

## Résumé

4 bloquantes, 11 élevées, 6 moyennes, 7 hypothèses.

Les 3 problèmes majeurs :

1. Les trois opérations d'écriture de l'UI sont cassées et simulent un succès (B-01, B-13, B-14, B-15) : rien ne persiste, tout disparaît au rechargement.
2. Validation et modèle inexistants, dates écrasées ou forgées par le client (B-02, B-03, B-06 à B-09) : la base se corrompt.
3. Erreurs transformées en succès côté API et invisibles côté UI (B-11, B-12, B-16) : personne ne peut détecter un dysfonctionnement.
