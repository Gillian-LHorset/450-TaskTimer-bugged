import mongoose from 'mongoose';

// Base de test isolee (§2.3 et §4.5 du rapport) : tasktimer_test, jamais la base de demonstration.
export const TEST_DB_URI = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/tasktimer_test';

// Modele de test volontairement permissif (priority en Mixed, strict:false) :
// il ecrit les donnees telles quelles pour pouvoir amorcer les deux versions
// (buggee : priority numerique ; corrigee : priority string) sans effet de bord de cast.
const TaskTestSchema = new mongoose.Schema(
  {},
  { collection: 'tasks', strict: false }
);
const TaskTest =
  mongoose.models.__TaskTest ?? mongoose.model('__TaskTest', TaskTestSchema);

export async function connectTestDb() {
  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 5000 });
  }
  return mongoose.connection;
}

export async function resetTasks(seed = []) {
  await TaskTest.deleteMany({});
  if (seed.length) await TaskTest.insertMany(seed);
}

export async function countTasks() {
  return TaskTest.countDocuments({});
}

export async function rawTaskById(id) {
  return TaskTest.collection.findOne({ _id: new mongoose.Types.ObjectId(id) });
}

export async function disconnectTestDb() {
  await mongoose.disconnect();
}
