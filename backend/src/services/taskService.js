import Task from '../models/task.js';

// Whitelist des champs métier (S-08) : createdAt/updatedAt/dueDate restent d'origine serveur.
export async function listTasks() {
  return Task.find({}).lean();
}

export async function getTaskById(id) {
  return Task.findById(id).lean();
}

export async function createTask(body) {
  // createdAt/updatedAt/dueDate ne sont jamais repris du client (B-09, A-06).
  return Task.create({
    title: body.title,
    priority: body.priority,
    description: body.description ?? '',
  });
}

// PUT = remplacement complet des trois champs métier (S-07) ; description facultative, '' par défaut.
export async function updateTask(id, body) {
  const data = {
    title: body.title,
    priority: body.priority,
    description: body.description ?? '',
  };
  return Task.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
}

export async function deleteTask(id) {
  return Task.findByIdAndDelete(id).lean();
}
