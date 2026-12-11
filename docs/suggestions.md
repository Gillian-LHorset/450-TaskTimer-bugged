# TaskTimer_Bugged — Suggestions de correction (lecture seule, aucune modification appliquée)

Ce document propose, **pour chaque anomalie** du rapport `docs/anomalies.md`, une piste de correction : cause probable, fichiers à modifier, modification concrète décrite (pseudo-code ou extrait indicatif — **non appliqué**), test de vérification à prévoir et risques de régression. Les suggestions sont classées par priorité. Les identifiants A-xx/B-xx renvoient au rapport d'anomalies et restent stables.

---

## Priorité HAUTE — correctifs bloquants et critiques

### S-01 — Refonte du CRUD frontend (corrige B-13, B-14, B-15 ; contribue à B-21)

- **Cause probable :** logique « optimiste » écrite volontairement défaillante : identification des tâches par index de tableau au lieu de l'identifiant serveur, absence totale de vérification `res.ok`, suppression via la mauvaise méthode HTTP, mise à jour de la liste avant confirmation.
- **Fichiers à modifier :** `frontend/src/App.vue` (fonctions `createTaskBuggy`, `saveEditBuggy`, `deleteTaskBuggy` ; passeur d'argument `@click="saveEditBuggy(idx)"` → `saveEditBuggy(t)`).
- **Modification concrète (extrait indicatif) :**

```js
// Ne jamais muter la liste avant confirmation ; toujours tester res.ok.
async function createTask() {
  if (!formOk()) return;                      // voir S-10 (validation UI)
  const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...form.value }) });
  if (!res.ok) { error.value = await messageErreur(res); return; }   // données conservées
  const created = await res.json();           // document réel (id, dates serveur)
  tasks.value = [created, ...tasks.value];    // confirmation API d'abord
  form.value = { title: '', priority: 'medium', description: '' };
}
async function saveEdit(t) {                  // t = l'objet de la liste, pas l'index
  const res = await fetch(`${API}/${t._id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...edit.value }) });
  if (!res.ok) { error.value = await messageErreur(res); return; }
  const updated = await res.json();
  tasks.value = tasks.value.map(x => (x._id === updated._id ? updated : x));
  editId.value = null;
}
async function deleteTask(t) {
  const res = await fetch(`${API}/${t._id}`, { method: 'DELETE' });
  if (!res.ok) { error.value = await messageErreur(res); return; }   // 204 ok → recharger/retirer
  tasks.value = tasks.value.filter(x => x._id !== t._id);
}
async function messageErreur(res) {
  let detail = '';
  try { const b = await res.json(); detail = b?.error || ''; } catch { /* corps absent (204) */ }
  return `Erreur : ${detail || `impossible d'enregistrer (HTTP ${res.status})`}`;
}
```

- **Test de vérification à prévoir :** parcours UI complet avec backend réel — créer, vérifier le POST 201 et la persistance après rechargement ; éditer, vérifier `PUT /api/tasks/{_id}` 200 et persistance ; supprimer, vérifier `DELETE` 204 et disparition persistée ; avec backend arrêté, vérifier qu'aucun item n'apparaît et qu'un message « Erreur : … » s'affiche avec les données de formulaire intactes.
- **Risques de régression :** disparition du comportement « optimiste » (latence perçue à la création — acceptable, CR-6 l'exige) ; les éléments fantômes n'existent plus, ce qui change le comportement des tests manuels existants ; veiller à ce que `:key` (A-04) utilise désormais toujours `_id` réel.

### S-02 — Modèle Mongoose conforme à CR-2/CR-3 (corrige B-01, B-03 ; prépare B-18)

- **Cause probable :** schéma délibérément laxiste : `priority` typé `Number` sans `enum`, `title` non requis.
- **Fichiers à modifier :** `backend/src/models/task.js`.
- **Modification concrète (extrait indicatif) :**

```js
const PRIORITIES = ['low', 'medium', 'high'];
const TaskSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Le titre est obligatoire'],
           trim: true, validate: v => v.length > 0 },
  description: { type: String, default: '' },
  priority: { type: String, enum: PRIORITIES, default: 'medium', required: true },
  // createdAt/updatedAt : voir S-06
}, { collection: 'tasks', timestamps: true });
```

- **Test de vérification à prévoir :** POST `{"title":"Test","priority":"medium"}` → 201 et relecture conforme ; POST titre vide ou priorité `"banana"` → 400 (après S-03/S-04) ; vérifier que les documents existants avec priorité numérique nécessitent une migration ou un nettoyage (sinon lecture/affichage incohérent).
- **Risques de régression :** les données déjà stockées avec `priority: 1` ne passeront plus la contrainte d'enum à l'écriture (prévoir migration) ; le front envoie déjà `low/medium/high` (chaînes), donc l'UI redevient fonctionnelle — tester aussi les anciens clients API qui envoyaient des nombres.

### S-03 — Validateur API réel et réellement exploité (corrige B-02 ; lève A-03)

- **Cause probable :** stub `return true` dans `validation.js` et valeur de retour jamais testée dans la route POST ; contrat d'interface interne incohérent (commentaire évoquant des objets `{ok:false}`).
- **Fichiers à modifier :** `backend/src/utils/validation.js` ; `backend/src/routes/tasks.js` (POST).
- **Modification concrète (extrait indicatif) :**

```js
// validation.js — contrat explicite : { ok: boolean, errors: string[] }
const PRIORITIES = ['low', 'medium', 'high'];
export function validateTaskPayload(body) {
  const errors = [];
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  if (!title) errors.push('Le titre est obligatoire et ne peut pas être vide.');
  if (!PRIORITIES.includes(body?.priority)) errors.push('La priorité doit être low, medium ou high.');
  if (body?.description !== undefined && typeof body.description !== 'string')
    errors.push('La description doit être une chaîne.');
  return { ok: errors.length === 0, errors };
}
```

```js
// routes/tasks.js — POST
const { ok, errors } = validateTaskPayload(req.body);
if (!ok) return res.status(400).json({ error: errors.join(' ') });
```

- **Test de vérification à prévoir :** POST titre vide/absent → 400 ; priorité manquante ou hors liste → 400 ; description absente → 201 (facultative) ; description non chaîne → 400 ; cas valide → 201.
- **Risques de régression :** un validateur corrigé mais « branché » à l'ancienne (résultat ignoré, cf. A-03) laisserait le trou béant — vérifier le branchement ; harmoniser avec le modèle (S-02) pour que 400 (validateur) soit la réponse systématique avant toute erreur Mongoose 500.

### S-04 — Gestionnaire d'erreurs global honnête (corrige B-12)

- **Cause probable :** statut codé en dur 200 dans le middleware d'erreur, `err.status` ignoré.
- **Fichiers à modifier :** `backend/src/server.js`.
- **Modification concrète (extrait indicatif) :**

```js
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;         // SyntaxError express.json => 400
  console.error('[ERROR]', status, err?.message);
  res.status(status).json({ error: status === 500 ? 'Erreur interne du serveur' : err.message });
});
```

- **Test de vérification à prévoir :** POST corps JSON malformé → 400 ; MongoDB arrêté + GET /api/tasks → 500 ; corps des erreurs testable par les clients.
- **Risques de régression :** des clients qui « fonctionnaient » en traitant ces 200 comme des succès verront de vraies erreurs (c'est le but) ; vérifier que le front (S-01/S-09) affiche bien ces erreurs au lieu de planter sur `res.json()` inattendu.

### S-05 — Codes de retour PUT/DELETE conformes au contrat (corrige B-05, B-10, B-11)

- **Cause probable :** retours `null` de `findByIdAndUpdate`/`findByIdAndDelete` non testés ; catch de DELETE transformant toute erreur en 204.
- **Fichiers à modifier :** `backend/src/routes/tasks.js` (PUT, DELETE).
- **Modification concrète (extrait indicatif) :**

```js
// PUT
const updated = await service.updateTask(req.params.id, req.body);
if (!updated) return res.status(404).json({ error: 'task not found' });
res.json(updated);
// DELETE
const removed = await service.deleteTask(req.params.id);
if (!removed) return res.status(404).json({ error: 'task not found' });
res.status(204).send();            // 204 sans corps uniquement après suppression effective
// catch des deux routes : next(e) -> handler global (500), jamais de 204 dans un catch
```

- **Test de vérification à prévoir :** PUT id valide inconnu → 404 ; DELETE id valide inconnu → 404 ; DELETE MongoDB arrêté → 500 ; PUT/DELETE id existant → 200/204 ; DELETE avec corps de réponse vide vérifié (aucun JSON après 204).
- **Risques de régression :** le front actuel (B-13/B-14) traitait 400/404 comme des succès implicites — le correctif S-01 doit être livré conjointement pour que ces 404 se traduisent par des messages et non des illusions.

### S-06 — Dates serveur : createdAt immuable, updatedAt automatique (corrige B-06, B-07)

- **Cause probable :** `updateTask` réassigne `data.createdAt = new Date()` ; schéma sans `timestamps:true`, `immutable:false`.
- **Fichiers à modifier :** `backend/src/models/task.js` ; `backend/src/services/taskService.js`.
- **Modification concrète (extrait indicatif) :**

```js
// models/task.js
createdAt: { type: Date, immutable: true, default: Date.now },
// + { timestamps: true } en option de schéma => updatedAt géré par Mongoose
```

```js
// services/taskService.js
export async function updateTask(id, data) {
  return Task.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean(); // plus de data.createdAt
}
```

- **Test de vérification à prévoir :** créer une tâche, noter `createdAt`/`updatedAt` ; PUT réussi → `createdAt` inchangé et `updatedAt > valeur initiale` ; PUT avec `createdAt` fourni par le client → ignoré (cf. S-07/S-08).
- **Risques de régression :** si `timestamps:true` est ajouté alors que des documents existants n'ont pas `updatedAt`, Mongoose peut fixer des valeurs au premier update ; vérifier les lectures de `__v`/dates par le front ; combinaison avec `runValidators` (les anciennes données non conformes peuvent faire échouer des updates — prévoir nettoyage).

---

## Priorité MOYENNE — conformité contrat et UI

### S-07 — Validation et sémantique du PUT (corrige B-04 ; tranche A-02)

- **Cause probable :** aucune validation sur la route PUT ; sémantique « update partiel » de `findByIdAndUpdate` opposable au contrat « PUT remplace title/priority/description ».
- **Fichiers à modifier :** `backend/src/routes/tasks.js` (PUT) ; `backend/src/utils/validation.js` (variante PUT) ; arbitrage du contrat à documenter.
- **Modification concrète (extrait indicatif) :**

```js
// Lecture retenue : PUT = remplacement complet des 3 champs métier.
const { ok, errors } = validateTaskPayload(req.body);   // mêmes règles qu'en POST
if (!ok) return res.status(400).json({ error: errors.join(' ') });
const updated = await service.updateTask(req.params.id, pick(req.body, ['title','priority','description']));
```

Si le produit décide de conserver une sémantique partielle, mettre à jour le **contrat API** plutôt que le code — mais dans tous les cas valider le payload.
- **Test de vérification à prévoir :** PUT corps vide → 400 ; PUT partiel → 400 (sémantique « remplacement » retenue) ; PUT complet valide → 200 avec les 3 champs remplacés ; PUT inconnu → 404 (S-05).
- **Risques de régression :** les consommateurs qui faisaient des PUT partiels recevront désormais 400 — vérifier auprès des clients ; documenter le choix dans le contrat.

### S-08 — Whitelist des champs modifiables (corrige B-08, B-09 ; lève A-06)

- **Cause probable :** `req.body` transmis brut à `new Task(data)` et `findByIdAndUpdate` : le client peut imposer `createdAt`, `updatedAt`, `dueDate`.
- **Fichiers à modifier :** `backend/src/services/taskService.js` ; `backend/src/routes/tasks.js` (ou un helper partagé).
- **Modification concrète (extrait indicatif) :**

```js
const pick = (o, keys) => Object.fromEntries(keys.filter(k => o?.[k] !== undefined).map(k => [k, o[k]]));
export async function createTask(body) { return Task.create(pick(body, ['title','priority','description'])); }
export async function updateTask(id, body) {
  return Task.findByIdAndUpdate(id, pick(body, ['title','priority','description']),
    { new: true, runValidators: true }).lean();
}
```

- **Test de vérification à prévoir :** POST avec `createdAt`/`updatedAt`/`dueDate` forgés → 201 avec valeurs serveur uniquement ; PUT avec `updatedAt` fourni → ignoré ; lecture : dates toujours d'origine serveur.
- **Risques de régression :** un client légitime qui envoyait `dueDate` perdra cette fonctionnalité (à réintégrer explicitement si `dueDate` entre au contrat) ; aucune perte pour les champs métier.

### S-09 — Erreurs visibles et libellés français (corrige B-16, B-19 ; participe à B-18)

- **Cause probable :** catchs vides, `error` jamais renseigné, libellés codés en anglais, pas de mapping d'affichage des priorités.
- **Fichiers à modifier :** `frontend/src/App.vue` (template + script).
- **Modification concrète (extrait indicatif) :**

```html
<!-- template -->
<button class="btn-primary" @click="createTask">Ajouter</button>
<button @click="saveEdit(t)">Enregistrer</button>
<button class="btn-secondary" @click="cancelEdit">Annuler</button>
<button @click="startEdit(t)">Modifier</button>
<button class="btn-danger" @click="deleteTask(t)">Supprimer</button>
<p v-else class="empty">Aucune tâche pour le moment.</p>
<span class="title">{{ t.title }} <small>[{{ libellePriorite(t.priority) }}]</small></span>
```

```js
const LIBELLES = { low: 'Faible', medium: 'Moyenne', high: 'Élevée' };
const libellePriorite = p => LIBELLES[p] ?? p;   // B-18 : affichage FR, valeur brute en secours
// Chaque action (load/create/save/delete) alimente error.value via messageErreur() de S-01.
onMounted(loadTasks);                            // cf. S-11 pour le chargement initial
```

- **Test de vérification à prévoir :** backend arrêté → message « Erreur : … » visible pour chaque action ; priorités affichées « Faible/Moyenne/Élevée » pour les valeurs enum, valeur brute en secours pour données historiques ; relecture des libellés (aucun anglais résiduel).
- **Risques de régression :** le bandeau d'erreur doit rester sous le formulaire pour rester lisible ; si des tests E2E s'appuyaient sur les textes anglais, les mettre à jour.

### S-10 — Validation côté UI (corrige B-17)

- **Cause probable :** aucun contrôle avant envoi dans `createTaskBuggy` (futur `createTask`).
- **Fichiers à modifier :** `frontend/src/App.vue`.
- **Modification concrète (extrait indicatif) :**

```js
function formOk() {
  if (!form.value.title.trim()) { error.value = 'Erreur : le titre est obligatoire.'; return false; }
  if (!['low','medium','high'].includes(form.value.priority)) {
    error.value = 'Erreur : priorité invalide.'; return false;
  }
  return true;
}
```

- **Test de vérification à prévoir :** titre vide ou espaces → aucun appel réseau, message affiché, saisie conservée ; titre valide → POST émis.
- **Risques de régression :** dupliquer la règle avec le backend (S-03) sans diverger (même liste de priorités) ; ne pas bloquer la description (facultative).

### S-11 — Charte graphique et chargement initial (corrige B-20, B-21)

- **Cause probable :** styles volontairement non conformes (`Times New Roman` 12px, bouton vert, pas de survol, bandeau d'erreur gris) ; aucun `onMounted`.
- **Fichiers à modifier :** `frontend/src/App.vue` (template ligne 4 + style).
- **Modification concrète (extrait indicatif) :**

```html
<div class="toolbar"><button class="btn-primary" @click="focusForm">＋ Ajouter une tâche</button></div>
<div v-if="error" id="errors" class="error-banner">Erreur : {{ error }}</div>
```

```css
.container { font-family: Arial, "Helvetica Neue", Roboto, sans-serif; font-size: 14px; }
.btn-primary { background:#007BFF; color:#fff; }
.btn-primary:hover { background:#0056b3; }
.error-banner { color:#c1121f; background:#ffeef0; padding:8px 12px; border-radius:6px; }
```

```js
import { onMounted } from 'vue';
onMounted(loadTasks);          // liste chargée à l'ouverture (CR-1)
```

- **Test de vérification à prévoir :** inspection CSS (couleurs, police, taille) ; ouverture de l'app avec des tâches en base → liste affichée sans action ; survol du bouton principal → #0056b3 ; bandeau d'erreur conforme « Erreur : [message] ».
- **Risques de régression :** la police à 14px peut décaler des largeurs de colonnes ; conserver `#fff` (fond clair) des items de liste ; le bouton principal ne doit plus déclencher `loadTasks` (recharger la liste via un bouton discret « Rafraîchir » si besoin, en français).

---

## Priorité BASSE — durcissement et hygiène (hypothèses A-xx)

### S-12 — GET /:id inconnu → 404 (traiterait A-01, à confirmer)

- **Cause probable :** `res.json(task)` sans test du retour `null`.
- **Fichiers à modifier :** `backend/src/routes/tasks.js` (GET /:id).
- **Modification concrète (extrait indicatif) :** `if (!task) return res.status(404).json({ error: 'task not found' });` (même motif que S-05).
- **Test de vérification à prévoir :** GET id valide inconnu → 404 ; GET id existant → 200 ; GET id malformé → 400 (déjà conforme).
- **Risques de régression :** faible ; le contrat actuel ne couvre pas GET /:id — confirmer le statut attendu avec le MOA avant d'appliquer.

### S-13 — Clés de liste stables (traiterait A-04)

- **Cause probable :** `:key="t._id || idx"` mélange identifiants réels et index.
- **Fichiers à modifier :** `frontend/src/App.vue:24`.
- **Modification concrète (extrait indicatif) :** après S-01, tous les items ont un `_id` réel → `:key="t._id"` ; sinon clé unique déterministe générée côté client (jamais l'index seul).
- **Test de vérification à prévoir :** création/édition/suppression successives → vérifier qu'aucun champ d'édition ne « saute » d'item.
- **Risques de régression :** nul si S-01 est appliqué avant.

### S-14 — CORS restreint (traiterait A-05)

- **Cause probable :** `cors()` sans options.
- **Fichiers à modifier :** `backend/src/server.js:8`.
- **Modification concrète (extrait indicatif) :** `app.use(cors({ origin: ['http://localhost:5173'] }));` (rendre configurable via `.env`).
- **Test de vérification à prévoir :** requête depuis le front Vite → OK ; requête depuis une origine inconnue → bloquée.
- **Risques de régression :** toute nouvelle origine légitime devra être ajoutée à la liste ; ne pas appliquer sans inventaire des clients.

### S-15 — Sortir `backend/.env` du dépôt (traiterait A-07)

- **Cause probable :** commit initial incluant la configuration locale.
- **Fichiers à modifier :** index git (`.gitignore`), pas le code : ajouter `backend/.env` à `.gitignore` puis `git rm --cached backend/.env` (opération git, hors périmètre de cette mission).
- **Test de vérification à prévoir :** `git ls-files backend/.env` vide ; `npm run dev` fonctionne toujours avec le `.env` local.
- **Risques de régression :** nul tant que `.env.example` reste versionné et à jour.

---

## Ordre d'application recommandé (dépendances entre correctifs)

1. **S-04** (statuts honnêtes) → conditions de test fiables pour tout le reste.
2. **S-02 + S-03 + S-06** (modèle, validation, dates) → API conforme CR-2/CR-5.
3. **S-05 + S-07 + S-08** (contrat PUT/DELETE, whitelist) → contrat API complet.
4. **S-01 + S-09 + S-10 + S-11** (front) → CR-1/CR-3/CR-4/CR-6 de bout en bout, **à livrer après le backend** pour ne pas retourner l'illusion de succès (B-15) sur une API qui répond encore 500 (B-01).
5. **S-12 à S-15** (hypothèses à confirmer, durcissement).

> Rappel : ce document est une proposition. Aucun fichier de code, de configuration ou de test n'a été modifié ou créé en dehors des deux livrables autorisés.
