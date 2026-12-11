<template>
  <main class="container">
    <header class="header"><h1>TaskTimer</h1></header>
    <div class="toolbar">
      <button class="btn-primary" @click="focusForm">+ Ajouter une tâche</button>
      <button class="btn-secondary" @click="loadTasks">Rafraîchir</button>
    </div>
    <section class="card">
      <h2>Nouvelle tâche</h2>
      <div class="form-row">
        <input v-model="form.title" placeholder="Titre…" />
        <select v-model="form.priority">
          <option value="low">Faible</option>
          <option value="medium">Moyenne</option>
          <option value="high">Élevée</option>
        </select>
      </div>
      <div class="form-row">
        <textarea v-model="form.description" placeholder="Description…" rows="2" style="width:100%"></textarea>
      </div>
      <button class="btn-primary" @click="createTask">Ajouter</button>
    </section>
    <div v-if="error" id="errors" class="error-banner">Erreur : {{ error }}</div>
    <section class="list">
      <h2>Tâches</h2>
      <ul v-if="tasks.length">
        <li v-for="t in tasks" :key="t._id" class="item">
          <template v-if="editId === t._id">
            <div class="form-row">
              <input v-model="edit.title" />
              <select v-model="edit.priority">
                <option value="low">Faible</option>
                <option value="medium">Moyenne</option>
                <option value="high">Élevée</option>
              </select>
            </div>
            <div class="form-row">
              <textarea v-model="edit.description" rows="2" style="width:100%"></textarea>
            </div>
            <div class="actions">
              <button class="btn-primary" @click="saveEdit(t)">Enregistrer</button>
              <button class="btn-secondary" @click="cancelEdit">Annuler</button>
            </div>
          </template>
          <template v-else>
            <div>
              <span class="title">{{ t.title }} <small>[{{ libellePriorite(t.priority) }}]</small></span>
              <p v-if="t.description" class="desc">{{ t.description }}</p>
            </div>
            <div class="actions">
              <button class="btn-primary" @click="startEdit(t)">Modifier</button>
              <button class="btn-danger" @click="deleteTask(t)">Supprimer</button>
            </div>
          </template>
        </li>
      </ul>
      <p v-else class="empty">Aucune tâche pour le moment.</p>
    </section>
  </main>
</template>
<script setup>
import { onMounted, ref } from 'vue'
const API = '/api/tasks'
const PRIORITES = ['low', 'medium', 'high']
const LIBELLES = { low: 'Faible', medium: 'Moyenne', high: 'Élevée' }
const libellePriorite = (p) => LIBELLES[p] ?? p
const tasks = ref([])
const error = ref('')
const form = ref({ title: '', priority: 'medium', description: '' })
const editId = ref(null)
const edit = ref({ title: '', priority: 'medium', description: '' })

// S-09 : chaque action alimente le bandeau d'erreur ; corps {error} du contrat API.
function messageErreur(res) {
  return res
    .json()
    .then((b) => b?.error || `opération impossible (HTTP ${res.status})`)
    .catch(() => `opération impossible (HTTP ${res.status})`)
}

async function loadTasks() {
  try {
    const res = await fetch(API)
    if (!res.ok) { error.value = await messageErreur(res); return }
    tasks.value = await res.json()
    error.value = ''
  } catch (e) {
    error.value = 'chargement impossible (serveur injoignable)'
  }
}

// S-10 : validation avant tout envoi réseau.
function formOk() {
  if (!form.value.title.trim()) { error.value = 'le titre est obligatoire.'; return false }
  if (!PRIORITES.includes(form.value.priority)) { error.value = 'priorité invalide.'; return false }
  return true
}

// S-01 : jamais de mise à jour de la liste avant confirmation de l'API ; res.ok toujours testé.
async function createTask() {
  if (!formOk()) return
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: form.value.title, priority: form.value.priority, description: form.value.description }),
    })
    if (!res.ok) { error.value = await messageErreur(res); return }
    const created = await res.json()
    tasks.value = [created, ...tasks.value]
    form.value = { title: '', priority: 'medium', description: '' }
    error.value = ''
  } catch (e) {
    error.value = 'création impossible (serveur injoignable)' // saisie conservée, liste intacte
  }
}

function startEdit(t) {
  editId.value = t._id
  edit.value = {
    title: t.title,
    priority: PRIORITES.includes(t.priority) ? t.priority : 'medium', // données héritées normalisées
    description: t.description || '',
  }
}

function cancelEdit() {
  editId.value = null
  edit.value = { title: '', priority: 'medium', description: '' }
}

// S-01 : PUT sur le _id réel (jamais l'index), liste remplacée après confirmation.
async function saveEdit(t) {
  try {
    const res = await fetch(`${API}/${t._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: edit.value.title, priority: edit.value.priority, description: edit.value.description }),
    })
    if (!res.ok) { error.value = await messageErreur(res); return }
    const updated = await res.json()
    tasks.value = tasks.value.map((x) => (x._id === updated._id ? updated : x))
    editId.value = null
    error.value = ''
  } catch (e) {
    error.value = 'modification impossible (serveur injoignable)'
  }
}

// S-01 : DELETE (et non GET), retrait de la liste après confirmation.
async function deleteTask(t) {
  try {
    const res = await fetch(`${API}/${t._id}`, { method: 'DELETE' })
    if (!res.ok) { error.value = await messageErreur(res); return }
    tasks.value = tasks.value.filter((x) => x._id !== t._id)
    error.value = ''
  } catch (e) {
    error.value = 'suppression impossible (serveur injoignable)'
  }
}

function focusForm() {
  document.querySelector('.card input')?.focus()
}

// S-11 : la liste se charge à l'ouverture (CR-1).
onMounted(loadTasks)
</script>
<style>
:root { --blue:#007BFF; --blue-dark:#0056b3; --danger:#dc3545; --muted:#6c757d; --bg:#f8fafc; --border:#dee2e6; --erreur:#c1121f; --erreur-fond:#ffeef0; }
*{ box-sizing:border-box } body{ margin:0; background:var(--bg) }
.container{ max-width:900px; margin:0 auto; padding:24px; font-family:Arial, "Helvetica Neue", Roboto, sans-serif; font-size:14px; color:#212529 }
.header{ background:var(--blue); color:#fff; padding:16px; border-radius:12px; margin-bottom:16px }
.card{ background:#fff; border:1px solid var(--border); border-radius:12px; padding:16px; margin:16px 0 }
.toolbar{ margin:8px 0 16px; display:flex; gap:8px }
.form-row{ display:flex; gap:12px; align-items:center; margin-bottom:8px; width:100% }
.form-row input, .form-row select, .form-row textarea{ padding:10px 12px; border:1px solid var(--border); border-radius:8px; width:100% }
.btn-primary{ background:var(--blue); color:#fff; border:0; border-radius:8px; padding:10px 14px; cursor:pointer }
.btn-primary:hover{ background:var(--blue-dark) }
.btn-secondary{ background:#e9ecef; color:#212529; border:1px solid var(--border); border-radius:8px; padding:8px 12px; cursor:pointer }
.btn-danger{ background:transparent; color:var(--danger); border:1px solid var(--danger); border-radius:8px; padding:8px 12px; cursor:pointer }
.error-banner{ color:var(--erreur); background:var(--erreur-fond); padding:8px 12px; border-radius:6px; margin:12px 0 }
.list .item{ display:flex; justify-content:space-between; align-items:flex-start; gap:12px; background:#fff; border:1px solid var(--border); border-radius:10px; padding:10px 12px; margin-bottom:10px }
.title{ font-weight:600 } .actions{ display:flex; gap:8px } .empty{ color:var(--muted); font-style:italic }
.desc { margin: 6px 0 0; color:#495057; font-size: 0.95em; }
</style>
