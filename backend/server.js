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

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'spk-laptop-saw-backend' });
});

// Konfigurasi jurnal, kriteria, dan preset bobot
app.get('/api/config', (_req, res) => {
  res.json({
    journalMeta: JOURNAL_META,
    criteria: CRITERIA,
    defaultWeights: DEFAULT_WEIGHTS,
    weightPresets: WEIGHT_PRESETS,
  });
});

// CRUD Alternatif Laptop
app.get('/api/laptops', (_req, res) => {
  res.json(getAllLaptops());
});

app.post('/api/laptops', (req, res) => {
  const { data, error } = validateLaptopPayload(req.body);
  if (error) return res.status(400).json({ error });

  const created = createLaptop(data);
  return res.status(201).json(created);
});

app.put('/api/laptops/:id', (req, res) => {
  const { data, error } = validateLaptopPayload(req.body);
  if (error) return res.status(400).json({ error });

  const updated = updateLaptop(req.params.id, data);
  if (!updated) return res.status(404).json({ error: 'Laptop tidak ditemukan.' });

  return res.json(updated);
});

app.delete('/api/laptops/:id', (req, res) => {
  const result = deleteLaptop(req.params.id);
  if (result.error) return res.status(result.status).json({ error: result.error });

  return res.json(result);
});

app.post('/api/laptops/reset', (_req, res) => {
  const laptops = resetLaptops();
  res.json({ laptops, defaultWeights: DEFAULT_WEIGHTS });
});

// Perhitungan SAW (menerima bobot & filter maxBudget opsional)
app.post('/api/saw/calculate', (req, res) => {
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

app.listen(PORT, () => {
  console.log(`Backend SPK SAW berjalan di http://localhost:${PORT}`);
});
