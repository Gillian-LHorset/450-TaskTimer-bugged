import express from 'express';
import mongoose from 'mongoose';
import * as service from '../services/taskService.js';
import { validateTaskPayload } from '../utils/validation.js';

const router = express.Router();
const REPONSE_ID_INVALIDE = { error: 'invalid task id' };

router.get('/', async (req, res, next) => {
  try {
    const tasks = await service.listTasks();
    res.json(tasks);
  } catch (e) {
    next(e);
  }
});

// S-12 : ID valide inconnu -> 404 (comportement homogène avec PUT et DELETE).
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json(REPONSE_ID_INVALIDE);
    const task = await service.getTaskById(req.params.id);
    if (!task) return res.status(404).json({ error: 'task not found' });
    res.json(task);
  } catch (e) {
    next(e);
  }
});

// S-03 : le résultat du validateur est réellement exploité ; les erreurs partent dans next().
router.post('/', async (req, res, next) => {
  try {
    const { ok, errors } = validateTaskPayload(req.body);
    if (!ok) return res.status(400).json({ error: errors.join(' ') });
    const created = await service.createTask(req.body);
    res.status(201).json(created);
  } catch (e) {
    next(e);
  }
});

// S-05 / S-07 : validation du payload, 404 si la tâche n'existe pas, next(e) dans le catch.
router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json(REPONSE_ID_INVALIDE);
    const { ok, errors } = validateTaskPayload(req.body);
    if (!ok) return res.status(400).json({ error: errors.join(' ') });
    const updated = await service.updateTask(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'task not found' });
    res.json(updated);
  } catch (e) {
    next(e);
  }
});

// S-05 : 404 si retour null, 204 sans corps uniquement après suppression effective.
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json(REPONSE_ID_INVALIDE);
    const removed = await service.deleteTask(req.params.id);
    if (!removed) return res.status(404).json({ error: 'task not found' });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});

export default router;
