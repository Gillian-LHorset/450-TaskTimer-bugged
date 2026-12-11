// Préparation de la base E2E isolee : tasktimer_test, jeu de 2 tâches héritées (priority numérique,
// lisible par les versions buggée et corrigée).
import mongoose from 'mongoose';

const URI = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/tasktimer_test';

export default async function preparerBaseE2E() {
  const conn = await mongoose.connect(URI, { serverSelectionTimeoutMS: 5000 });
  const taches = conn.connection.db.collection('tasks');
  await taches.deleteMany({});
  const maintenant = new Date();
  await taches.insertMany([
    { title: 'Tâche héritée 1', priority: 1, description: 'Donnée de test E2E', createdAt: maintenant, updatedAt: maintenant },
    { title: 'Tâche héritée 2', priority: 2, description: '', createdAt: maintenant, updatedAt: maintenant },
  ]);
  await mongoose.disconnect();
}
