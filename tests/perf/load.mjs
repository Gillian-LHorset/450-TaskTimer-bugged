// TC-11 — Test de performance GET /api/tasks (protocole fixe avant execution, §5.4 du rapport).
// Parametres : 200 tâches amorcees, N = 1000 requetes, concurrence C = 20.
// Seuil : 100 % de reponses 200, latence moyenne <= 200 ms, p95 <= 500 ms.
// Preconditions : un backend de test tourne sur PERF_API_URL (3001 par defaut), connecte a tasktimer_test.
import mongoose from 'mongoose';

const API = process.env.PERF_API_URL ?? 'http://127.0.0.1:3001/api/tasks';
const MONGO_URI = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/tasktimer_test';
const N = Number(process.env.PERF_N ?? 1000);
const C = Math.max(1, Number(process.env.PERF_C ?? 20));
const SEED = Number(process.env.PERF_SEED ?? 200);
const SEUIL = { moyenneMs: 200, p95Ms: 500, tauxErreurPct: 0 };

function percentile(tri, p) {
  if (tri.length === 0) return 0;
  const rang = Math.min(tri.length - 1, Math.ceil((p / 100) * tri.length) - 1);
  return tri[Math.max(0, rang)];
}

async function attendreApi(delaiMaxMs = 20000) {
  const debut = Date.now();
  while (Date.now() - debut < delaiMaxMs) {
    try {
      const res = await fetch(API);
      if (res.ok) return;
    } catch {
      /* pas encore pret */
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`API non joignable sur ${API}`);
}

async function main() {
  // 1. Jeu de donnees reproductible : SEED tâches heritees (priority numerique) dans tasktimer_test
  const conn = await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  const taches = conn.connection.db.collection('tasks');
  await taches.deleteMany({});
  const maintenant = new Date();
  const documents = Array.from({ length: SEED }, (_, i) => ({
    title: `Tâche de charge ${i + 1}`,
    priority: 1,
    description: `Jeu de charge #${i + 1}`,
    createdAt: maintenant,
    updatedAt: maintenant,
  }));
  await taches.insertMany(documents);
  await mongoose.disconnect();

  // 2. Disponibilite + echauffement
  await attendreApi();
  for (let i = 0; i < 20; i++) await fetch(API);

  // 3. Mesure : N requetes GET, concurrence C
  const durees = [];
  const statuts = new Map();
  let erreurs = 0;
  let suivant = 0;

  async function ouvrier() {
    while (suivant < N) {
      const numero = ++suivant;
      if (numero > N) break;
      const t0 = performance.now();
      try {
        const res = await fetch(API);
        statuts.set(res.status, (statuts.get(res.status) ?? 0) + 1);
        if (!res.ok) erreurs++;
        await res.arrayBuffer();
      } catch {
        erreurs++;
      }
      durees.push(performance.now() - t0);
    }
  }

  const debut = performance.now();
  await Promise.all(Array.from({ length: C }, ouvrier));
  const totalMs = performance.now() - debut;

  // 4. Statistiques et verdict face au seuil
  const tri = [...durees].sort((a, b) => a - b);
  const moyenneMs = tri.reduce((s, d) => s + d, 0) / tri.length;
  const p50Ms = percentile(tri, 50);
  const p95Ms = percentile(tri, 95);
  const p99Ms = percentile(tri, 99);
  const maxMs = tri[tri.length - 1];
  const tauxErreurPct = (erreurs / N) * 100;
  const verdict =
    moyenneMs <= SEUIL.moyenneMs && p95Ms <= SEUIL.p95Ms && tauxErreurPct <= SEUIL.tauxErreurPct
      ? 'SEUIL ATTEINT'
      : 'SEUIL DEPASSE';

  const resultat = {
    test: 'TC-11',
    cible: 'GET /api/tasks',
    tachesEnBase: SEED,
    requetes: N,
    concurrence: C,
    totalMs: Math.round(totalMs * 10) / 10,
    debitReqParS: Math.round((N / (totalMs / 1000)) * 10) / 10,
    moyenneMs: Math.round(moyenneMs * 10) / 10,
    p50Ms: Math.round(p50Ms * 10) / 10,
    p95Ms: Math.round(p95Ms * 10) / 10,
    p99Ms: Math.round(p99Ms * 10) / 10,
    maxMs: Math.round(maxMs * 10) / 10,
    statuts: Object.fromEntries(statuts),
    erreurs,
    tauxErreurPct: Math.round(tauxErreurPct * 100) / 100,
    seuil: SEUIL,
    verdict,
  };
  console.log(JSON.stringify(resultat, null, 2));
  process.exit(verdict === 'SEUIL ATTEINT' ? 0 : 1);
}

main().catch((err) => {
  console.error('Erreur test de performance :', err.message);
  process.exit(2);
});
