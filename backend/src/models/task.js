import mongoose from 'mongoose';

const PRIORITES = ['low', 'medium', 'high'];

const TaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre est obligatoire et ne peut pas être vide.'],
      trim: true,
      validate: {
        validator: (v) => typeof v === 'string' && v.trim().length > 0,
        message: 'Le titre est obligatoire et ne peut pas être vide.',
      },
    },
    description: { type: String, default: '' },
    priority: {
      type: String,
      enum: {
        values: PRIORITES,
        message: 'La priorité doit être low, medium ou high.',
      },
      required: [true, 'La priorité est obligatoire (low, medium ou high).'],
      default: 'medium',
    },
    // CR-5 : dates d'origine serveur. createdAt immuable ; updatedAt géré par timestamps.
    createdAt: { type: Date, immutable: true, default: Date.now },
  },
  { collection: 'tasks', timestamps: true }
);

export default mongoose.model('Task', TaskSchema);
