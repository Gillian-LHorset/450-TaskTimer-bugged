// TC-03 a TC-08 et TC-12 — Tests d'integration API sur la base isolee tasktimer_test.
// L'application backend reelle est demarree en memoire (app Express + MongoDB tasktimer_test).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

// La base de test doit etre choisie AVANT tout import du code applicatif.
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/tasktimer_test';

const { default: app } = await import('../../backend/src/server.js');
const { connectMongo } = await import('../../backend/src/db/mongo.js');
const mongoose = (await import('mongoose')).default;
const { resetTasks, countTasks, rawTaskById, disconnectTestDb, connectTestDb } = await import('../helpers/db.js');

const ID_INCONNU = '000000000000000000000000'; // ObjectId valide inexistant
const DATE_FORGEE = '2000-01-01T00:00:00.000Z';

let server;
let baseUrl;

before(async () => {
  await connectMongo();
  // Le helper possede sa propre instance mongoose (tests/node_modules) : il faut
  // la connecter elle aussi pour piloter tasktimer_test depuis les tests.
  await connectTestDb();
  server = app.listen(0);
  await new Promise((resoudre) => server.once('listening', resoudre));
  baseUrl = `http://127.0.0.1:${server.address().port}/api/tasks`;
});

after(async () => {
  server.close();
  server.closeAllConnections?.();
  await disconnectTestDb(); // instance mongoose du helper de test
  await mongoose.disconnect(); // instance mongoose du backend
  // NB : les sockets clientes keep-alive d'undici restent referencees apres nettoyage ;
  // le script npm utilise --test-force-exit pour terminer le processus de test proprement.
});

async function listFromApi() {
  const res = await fetch(baseUrl);
  assert.equal(res.status, 200, `GET /api/tasks devrait repondre 200, observe : ${res.status}`);
  return res.json();
}

test('TC-03 — POST valide : 201, dates serveur, persistance (CR-1, CR-2, CR-5 ; B-01, B-09)', async () => {
  await resetTasks();
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Préparer démo', priority: 'high', description: 'Vérifier API' }),
  });
  const corps = await res.json().catch(() => null);

  assert.equal(res.status, 201, `statut attendu 201, observe : ${res.status} ${JSON.stringify(corps)}`);
  assert.equal(corps?.title, 'Préparer démo');
  assert.equal(corps?.priority, 'high');
  assert.equal(corps?.description, 'Vérifier API');

  // Dates d'origine serveur (createdAt/updatedAt proches de maintenant, pas forgees)
  const maintenant = Date.now();
  const creeLe = new Date(corps.createdAt).getTime();
  const majLe = new Date(corps.updatedAt).getTime();
  assert.ok(!Number.isNaN(creeLe), 'createdAt doit etre une date valide');
  assert.ok(!Number.isNaN(majLe), 'updatedAt doit etre une date valide');
  assert.ok(Math.abs(maintenant - creeLe) < 5000, `createdAt devrait etre serveur (${new Date(creeLe).toISOString()})`);
  assert.ok(Math.abs(maintenant - majLe) < 5000, `updatedAt devrait etre serveur (${new Date(majLe).toISOString()})`);

  // Persistance reelle en base et visibilite via GET
  assert.equal(await countTasks(), 1, 'la tâche doit etre persistee en base');
  const liste = await listFromApi();
  assert.equal(liste.length, 1, 'la tâche doit apparaitre dans GET /api/tasks');
  assert.equal(liste[0].title, 'Préparer démo');
});

test('TC-04 — POST titre espace : 400 + error, aucune ecriture (CR-2 ; B-02, B-03)', async () => {
  await resetTasks();
  const avant = await countTasks();
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '   ', priority: 'medium' }),
  });
  const corps = await res.json().catch(() => null);

  assert.equal(res.status, 400, `statut attendu 400, observe : ${res.status} ${JSON.stringify(corps)}`);
  assert.ok(corps && typeof corps.error === 'string' && corps.error.length > 0, `corps d'erreur attendu, observe : ${JSON.stringify(corps)}`);
  assert.equal(await countTasks(), avant, 'aucune tâche ne doit etre ajoutee en base');
});

test('TC-05 — POST JSON malforme : 400 + error, aucune ecriture (B-12)', async () => {
  await resetTasks();
  const avant = await countTasks();
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"title": "Test",',
  });
  const corps = await res.json().catch(() => null);

  assert.equal(res.status, 400, `statut attendu 400, observe : ${res.status} ${JSON.stringify(corps)}`);
  assert.ok(corps && typeof corps.error === 'string', `corps d'erreur JSON attendu, observe : ${JSON.stringify(corps)}`);
  assert.equal(await countTasks(), avant, 'aucune ecriture ne doit avoir lieu en base');
});

test('TC-06 — PUT complet : 200, champs remplaces, createdAt immuable, updatedAt maj (CR-1, CR-5 ; B-04 a B-08)', async () => {
  // Jeu de donnees herite (priority numerique) lisible par les deux versions.
  const creation = new Date('2026-01-01T10:00:00.000Z');
  await resetTasks([
    {
      title: 'Tâche initiale',
      priority: 1,
      description: 'seed',
      createdAt: creation,
      updatedAt: creation,
    },
  ]);
  const [t0] = await listFromApi();
  assert.ok(t0?._id, 'precondition : une tâche existe en base');

  const res = await fetch(`${baseUrl}/${t0._id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Titre modifié', priority: 'low', description: 'Maj' }),
  });
  const corps = await res.json().catch(() => null);

  assert.equal(res.status, 200, `statut attendu 200, observe : ${res.status} ${JSON.stringify(corps)}`);
  assert.equal(corps?.title, 'Titre modifié', 'le titre doit etre remplace');
  assert.equal(corps?.priority, 'low', 'la priorite doit etre remplacee');
  assert.equal(corps?.description, 'Maj', 'la description doit etre remplacee');

  const creationMs = creation.getTime();
  const createdAtApres = new Date(corps.createdAt).getTime();
  const updatedAtApres = new Date(corps.updatedAt).getTime();
  assert.equal(
    createdAtApres,
    creationMs,
    `createdAt doit rester immuable (${new Date(createdAtApres).toISOString()} vs ${creation.toISOString()})`
  );
  assert.ok(
    updatedAtApres > creationMs,
    `updatedAt doit etre actualise (${new Date(updatedAtApres).toISOString()})`
  );

  const brut = await rawTaskById(t0._id);
  assert.equal(new Date(brut.createdAt).getTime(), creationMs, 'createdAt inchangé en base');
  assert.ok(new Date(brut.updatedAt).getTime() > creationMs, 'updatedAt actualisé en base');
});

test('TC-07 — PUT et DELETE sur ID valide inconnu : 404 (B-05, B-10, B-11)', async () => {
  await resetTasks();

  // Les requêtes sont émises avant toute assertion afin d'observer tous les comportements.
  // a) Payload avec priorité hors référentiel (non castable par le schéma initial).
  const put = await fetch(`${baseUrl}/${ID_INCONNU}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Fantome', priority: 'low', description: '' }),
  });
  const corpsPut = await put.json().catch(() => null);

  // b) Payload priorité numérique (hors contrat : priority doit être une chaîne low/medium/high)
  //    → 400 attendu (validation avant tout). Sur la version buggée, cette requête révèle
  //    le comportement « 200 + corps null » documenté sous B-05.
  const putHorsContrat = await fetch(`${baseUrl}/${ID_INCONNU}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Fantome', priority: 1, description: '' }),
  });
  const corpsPutHorsContrat = await putHorsContrat.text().catch(() => null);

  const suppr = await fetch(`${baseUrl}/${ID_INCONNU}`, { method: 'DELETE' });
  const corpsSuppr = await suppr.text().catch(() => null);

  assert.equal(put.status, 404, `PUT ID inconnu : statut attendu 404, observe : ${put.status} ${JSON.stringify(corpsPut)}`);
  assert.ok(corpsPut && typeof corpsPut.error === 'string', `corps d'erreur attendu sur PUT, observe : ${JSON.stringify(corpsPut)}`);
  assert.equal(putHorsContrat.status, 400, `PUT priorité hors contrat : statut attendu 400, observe : ${putHorsContrat.status} corps ${JSON.stringify(corpsPutHorsContrat)}`);
  assert.equal(suppr.status, 404, `DELETE ID inconnu : statut attendu 404, observe : ${suppr.status} corps ${JSON.stringify(corpsSuppr)}`);
  assert.equal(await countTasks(), 0, 'aucune ecriture ne doit avoir lieu en base');
});

test('TC-08 — DELETE existant : 204 sans corps, disparition persistee (CR-1 ; B-10, B-14)', async () => {
  await resetTasks([
    { title: 'À supprimer', priority: 1, description: '', createdAt: new Date(), updatedAt: new Date() },
  ]);
  const [t0] = await listFromApi();
  assert.ok(t0?._id, 'precondition : une tâche existe en base');

  const res = await fetch(`${baseUrl}/${t0._id}`, { method: 'DELETE' });
  const corps = await res.text();
  assert.equal(res.status, 204, `statut attendu 204, observe : ${res.status}`);
  assert.equal(corps, '', 'une reponse 204 ne doit pas avoir de corps');

  const liste = await listFromApi();
  assert.equal(liste.length, 0, 'la tâche doit disparaitre de GET /api/tasks');
  assert.equal(await countTasks(), 0, 'la tâche doit etre supprimee de la base');
});

test('TC-12 — Securite : rejet des entrees invalides sans alteration des dates (B-02, B-08, B-09)', async () => {
  // a) POST payload invalide + createdAt forge : 400 attendu, aucune ecriture, aucune date forgee.
  await resetTasks();
  const avant = await countTasks();
  const post = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '', priority: 'admin', createdAt: DATE_FORGEE }),
  });
  const corpsPost = await post.json().catch(() => null);
  assert.equal(post.status, 400, `POST invalide : statut attendu 400, observe : ${post.status} ${JSON.stringify(corpsPost)}`);
  assert.equal(await countTasks(), avant, 'aucun document ne doit etre cree');
  assert.equal(
    (await listFromApi()).filter((t) => new Date(t.createdAt).getTime() === Date.parse(DATE_FORGEE)).length,
    0,
    'aucune date forgee ne doit etre persistee'
  );

  // b) PUT avec updatedAt forge : dates serveur uniquement, createdAt immuable.
  const creation = new Date('2026-01-01T10:00:00.000Z');
  await resetTasks([
    { title: 'Cible PUT', priority: 1, description: '', createdAt: creation, updatedAt: creation },
  ]);
  const [t0] = await listFromApi();
  const put = await fetch(`${baseUrl}/${t0._id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Modifié sécurité',
      priority: 'low',
      description: '',
      createdAt: DATE_FORGEE,
      updatedAt: DATE_FORGEE,
    }),
  });
  const corpsPut = await put.json().catch(() => null);
  assert.equal(put.status, 200, `PUT valide : statut attendu 200, observe : ${put.status} ${JSON.stringify(corpsPut)}`);

  const brut = await rawTaskById(t0._id);
  assert.equal(
    new Date(brut.createdAt).getTime(),
    creation.getTime(),
    `createdAt doit rester serveur (${brut.createdAt})`
  );
  assert.notEqual(
    new Date(brut.updatedAt).getTime(),
    Date.parse(DATE_FORGEE),
    `updatedAt forge doit etre ignore (${brut.updatedAt})`
  );
  assert.ok(
    Math.abs(Date.now() - new Date(brut.updatedAt).getTime()) < 5000,
    `updatedAt doit etre actualise par le serveur (${brut.updatedAt})`
  );
});

// mongoose importe pour l'effet de bord de connexion du helper ; reference utile au debug.
void mongoose;
