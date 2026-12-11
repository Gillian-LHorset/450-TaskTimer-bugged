import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import tasksRouter from './routes/tasks.js';
import dotenv from 'dotenv';

dotenv.config();

// S-14 : CORS restreint aux origines légitimes, configurable via CORS_ORIGIN (liste séparée par des virgules).
const originesAutorisees = (process.env.CORS_ORIGIN ?? 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const app = express();
app.use(cors({ origin: originesAutorisees }));
app.use(express.json());
app.use(morgan('dev'));
app.use('/api/tasks', tasksRouter);

// S-04 : statut réel de l'erreur (jamais 200 codé en dur) ; les clients reçoivent un corps exploitable.
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  console.error('[ERROR]', status, err?.message);
  const message =
    err.type === 'entity.parse.failed'
      ? 'JSON malformé'
      : status === 500
        ? 'Erreur interne du serveur'
        : err.message;
  res.status(status).json({ error: message });
});

export default app;
