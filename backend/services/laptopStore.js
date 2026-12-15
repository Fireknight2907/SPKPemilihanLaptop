import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_LAPTOPS } from '../data/journalData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_FILE = IS_VERCEL
  ? path.join(os.tmpdir(), 'spk-laptops.json')
  : path.join(__dirname, '..', 'data', 'laptops.json');

let memoryCache = structuredClone(DEFAULT_LAPTOPS);

function getNextCode(laptops) {
  const maxNum = laptops.reduce((max, item) => {
    const match = /^A(\d+)$/i.exec(item.code || '');
    return Math.max(max, match ? Number(match[1]) : 0);
  }, 0);
  return `A${maxNum + 1}`;
}

export function getAllLaptops() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(memoryCache, null, 2), 'utf-8');
      return structuredClone(memoryCache);
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    memoryCache = parsed;
    return parsed;
  } catch {
    return structuredClone(memoryCache);
  }
}

function saveLaptops(laptops) {
  memoryCache = structuredClone(laptops);
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(laptops, null, 2), 'utf-8');
  } catch {
    // Fallback ke memoryCache jika filesystem tidak dapat ditulis
  }
}

export function validateLaptopPayload(body) {
  const name = String(body?.name || '').trim();
  const processor = String(body?.processor || '').trim();
  const sku = String(body?.sku || '-').trim() || '-';
  const source = String(body?.source || 'Input Manual').trim() || 'Input Manual';

  const price = Number(body?.price);
  const ram = Number(body?.ram);
  const ssd = Number(body?.ssd);
  const cpuScore = Number(body?.cpuScore);
  const battery = Number(body?.battery);

  if (!name || !processor) {
    return { error: 'Nama laptop dan prosesor wajib diisi.' };
  }

  const numericValues = [price, ram, ssd, cpuScore, battery];
  if (numericValues.some((n) => !Number.isFinite(n) || n <= 0)) {
    return { error: 'Harga, RAM, SSD, CPU Mark, dan Baterai harus bernilai lebih dari 0.' };
  }

  return {
    data: { name, sku, processor, source, price, ram, ssd, cpuScore, battery },
  };
}

export function createLaptop(payload) {
  const laptops = getAllLaptops();
  const newLaptop = {
    id: `laptop-${Date.now()}`,
    code: getNextCode(laptops),
    ...payload,
  };
  const next = [...laptops, newLaptop];
  saveLaptops(next);
  return newLaptop;
}

export function updateLaptop(id, payload) {
  const laptops = getAllLaptops();
  const idx = laptops.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const updated = { ...laptops[idx], ...payload };
  laptops[idx] = updated;
  saveLaptops(laptops);
  return updated;
}

export function deleteLaptop(id) {
  const laptops = getAllLaptops();
  if (laptops.length <= 1) {
    return { error: 'Minimal harus tersisa 1 alternatif laptop.', status: 400 };
  }
  const exists = laptops.some((item) => item.id === id);
  if (!exists) {
    return { error: 'Laptop tidak ditemukan.', status: 404 };
  }

  const next = laptops.filter((item) => item.id !== id);
  saveLaptops(next);
  return { deletedId: id };
}

export function resetLaptops() {
  saveLaptops(DEFAULT_LAPTOPS);
  return structuredClone(DEFAULT_LAPTOPS);
}
