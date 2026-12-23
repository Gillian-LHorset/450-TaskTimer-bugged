# TaskTimer — Projet QA (module 450, ETML)

Application de gestion de tâches : backend Node.js/Express/Mongoose/MongoDB, frontend Vue 3/Vite.

Ce dépôt contient la version corrigée de `TaskTimer_Bugged` avec sa suite de tests automatisés (TC-01 à TC-12) et les preuves d'exécution.

## Lancement (démonstration)

```bash
# MongoDB
docker start tasktimer-mongo   # mongo:4.4, port 27017

# Backend — API sur http://localhost:3000
cd backend && npm install && cp .env.example .env && npm run dev

# Frontend — UI sur http://localhost:5173
cd frontend && npm install && npm run dev
```

## Tests automatisés (base isolée `tasktimer_test`)

```bash
cd tests && npm install && npx playwright install chromium
npm run test:unit    # TC-01, TC-02
npm run test:api     # TC-03..TC-08, TC-12
npm run test:e2e     # TC-09, TC-10
npm run test:perf    # TC-11
```

## Documentation

- **Rapport de projet** : `docs/R-450-gillhorset-RapportDeProjet.md`
- **Concept et stratégie de test** : `TESTING.md`
- **Journal de travail** : `docs/J-450-gillhorset-JournalDeTravail.md`
- **Preuves d'exécution** : `docs/preuves/` (P-01 à P-13)
