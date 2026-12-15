import express from 'express';
import cors from 'cors';
import {
  CRITERIA,
  DEFAULT_WEIGHTS,
  JOURNAL_META,
  WEIGHT_PRESETS,
} from './data/journalData.js';
import {
  createLaptop,
  deleteLaptop,
  getAllLaptops,
  resetLaptops,
  updateLaptop,
  validateLaptopPayload,
} from './services/laptopStore.js';
import { calculateSAW } from './services/sawService.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

const apiRouter = express.Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'spk-laptop-saw-backend' });
});

apiRouter.get('/config', (_req, res) => {
  res.json({
    journalMeta: JOURNAL_META,
    criteria: CRITERIA,
    defaultWeights: DEFAULT_WEIGHTS,
    weightPresets: WEIGHT_PRESETS,
  });
});

apiRouter.get('/laptops', (_req, res) => {
  res.json(getAllLaptops());
});

apiRouter.post('/laptops', (req, res) => {
  const { data, error } = validateLaptopPayload(req.body);
  if (error) return res.status(400).json({ error });

  const created = createLaptop(data);
  return res.status(201).json(created);
});

apiRouter.put('/laptops/:id', (req, res) => {
  const { data, error } = validateLaptopPayload(req.body);
  if (error) return res.status(400).json({ error });

  const updated = updateLaptop(req.params.id, data);
  if (!updated) return res.status(404).json({ error: 'Laptop tidak ditemukan.' });

  return res.json(updated);
});

apiRouter.delete('/laptops/:id', (req, res) => {
  const result = deleteLaptop(req.params.id);
  if (result.error) return res.status(result.status).json({ error: result.error });

  return res.json(result);
});

apiRouter.post('/laptops/reset', (_req, res) => {
  const laptops = resetLaptops();
  res.json({ laptops, defaultWeights: DEFAULT_WEIGHTS });
});

apiRouter.post('/saw/calculate', (req, res) => {
  const { weights = DEFAULT_WEIGHTS, maxBudget = null } = req.body || {};
  const allLaptops = getAllLaptops();

  const filteredLaptops =
    maxBudget !== null && Number.isFinite(Number(maxBudget))
      ? allLaptops.filter((l) => Number(l.price) <= Number(maxBudget))
      : allLaptops;

  const sawOutput = calculateSAW(filteredLaptops, weights, CRITERIA);

  res.json({
    ...sawOutput,
    filteredCount: filteredLaptops.length,
    totalCount: allLaptops.length,
  });
});

// Dukung akses via /api/* (lokal & Vercel Services) maupun /* (jika prefix di-strip)
app.use('/api', apiRouter);
app.use('/', apiRouter);

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Backend SPK SAW berjalan di http://localhost:${PORT}`);
  });
}

export default app;
