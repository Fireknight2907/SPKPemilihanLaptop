export const JOURNAL_META = {
  title:
    'Pemilihan Laptop Terbaik Untuk Mahasiswa Teknik Informatika Menggunakan Metode Simple Additive Weighting (SAW)',
  shortTitle: 'SPK Pemilihan Laptop TI',
  institution: 'Prodi Teknik Informatika • Fakultas Teknik • Unika De La Salle Manado',
  dataDate: '8 Desember 2026',
  authors: [
    'Edrick Reynald Kowijaya',
    'Effrend Yohannes Tumewu',
    'Mareta Ladia Putri',
    'Nathanael Sweetly Julio Kontu',
    'Regina Syalomitha Brenda Madonsa',
  ],
};

export const CRITERIA = [
  {
    id: 'C1',
    key: 'price',
    name: 'Harga',
    shortName: 'Harga',
    type: 'cost',
    unit: 'Rp',
    defaultWeight: 20,
  },
  {
    id: 'C2',
    key: 'ram',
    name: 'Kapasitas RAM',
    shortName: 'RAM',
    type: 'benefit',
    unit: 'GB',
    defaultWeight: 25,
  },
  {
    id: 'C3',
    key: 'ssd',
    name: 'Kapasitas SSD',
    shortName: 'SSD',
    type: 'benefit',
    unit: 'GB',
    defaultWeight: 15,
  },
  {
    id: 'C4',
    key: 'cpuScore',
    name: 'Performa Prosesor',
    shortName: 'Prosesor',
    type: 'benefit',
    unit: 'CPU Mark',
    defaultWeight: 30,
  },
  {
    id: 'C5',
    key: 'battery',
    name: 'Kapasitas Baterai',
    shortName: 'Baterai',
    type: 'benefit',
    unit: 'Wh',
    defaultWeight: 10,
  },
];

/**
 * Tabel Rating Kecocokan / Sub-Kriteria (Skala 1–5) untuk setiap kriteria.
 * - C1 (Cost): rating 1 = paling terjangkau (terbaik), rating 5 = paling mahal.
 * - C2–C5 (Benefit): rating 1 = terendah, rating 5 = tertinggi (terbaik).
 * Setiap range bersifat kontinu tanpa celah untuk seluruh nilai positif.
 */
export const RATING_SCALES = {
  price: [
    { rating: 1, rangeLabel: '≤ Rp 10.000.000', category: 'Sangat Terjangkau', max: 10000000 },
    { rating: 2, rangeLabel: 'Rp 10.000.001 – Rp 14.000.000', category: 'Terjangkau', max: 14000000 },
    { rating: 3, rangeLabel: 'Rp 14.000.001 – Rp 17.500.000', category: 'Sedang', max: 17500000 },
    { rating: 4, rangeLabel: 'Rp 17.500.001 – Rp 19.000.000', category: 'Mahal', max: 19000000 },
    { rating: 5, rangeLabel: '> Rp 19.000.000', category: 'Sangat Mahal', max: null },
  ],
  ram: [
    { rating: 1, rangeLabel: '≤ 4 GB', category: 'Sangat Rendah', max: 4 },
    { rating: 2, rangeLabel: '5 – 8 GB', category: 'Rendah', max: 8 },
    { rating: 3, rangeLabel: '9 – 16 GB', category: 'Sedang', max: 16 },
    { rating: 4, rangeLabel: '17 – 24 GB', category: 'Tinggi', max: 24 },
    { rating: 5, rangeLabel: '> 24 GB (≥ 32 GB)', category: 'Sangat Tinggi', max: null },
  ],
  ssd: [
    { rating: 1, rangeLabel: '≤ 128 GB', category: 'Sangat Kecil', max: 128 },
    { rating: 2, rangeLabel: '129 – 256 GB', category: 'Kecil', max: 256 },
    { rating: 3, rangeLabel: '257 – 512 GB', category: 'Sedang', max: 512 },
    { rating: 4, rangeLabel: '513 – 1.024 GB (1 TB)', category: 'Besar', max: 1024 },
    { rating: 5, rangeLabel: '> 1.024 GB (≥ 2 TB)', category: 'Sangat Besar', max: null },
  ],
  cpuScore: [
    { rating: 1, rangeLabel: '< 15.000', category: 'Sangat Rendah', max: 14999 },
    { rating: 2, rangeLabel: '15.000 – 18.999', category: 'Rendah', max: 18999 },
    { rating: 3, rangeLabel: '19.000 – 23.999', category: 'Cukup', max: 23999 },
    { rating: 4, rangeLabel: '24.000 – 28.999', category: 'Tinggi', max: 28999 },
    { rating: 5, rangeLabel: '≥ 29.000', category: 'Sangat Tinggi', max: null },
  ],
  battery: [
    { rating: 1, rangeLabel: '< 50 Wh', category: 'Sangat Kecil', max: 49 },
    { rating: 2, rangeLabel: '50 – 59 Wh', category: 'Kecil', max: 59 },
    { rating: 3, rangeLabel: '60 – 69 Wh', category: 'Sedang', max: 69 },
    { rating: 4, rangeLabel: '70 – 79 Wh', category: 'Besar', max: 79 },
    { rating: 5, rangeLabel: '≥ 80 Wh', category: 'Sangat Besar', max: null },
  ],
};

export const DEFAULT_WEIGHTS = CRITERIA.reduce((acc, c) => {
  acc[c.key] = c.defaultWeight;
  return acc;
}, {});

export const WEIGHT_PRESETS = [
  {
    id: 'journal',
    name: 'Standar Jurnal TI',
    weights: { price: 20, ram: 25, ssd: 15, cpuScore: 30, battery: 10 },
  },
  {
    id: 'budget',
    name: 'Hemat Budget',
    weights: { price: 40, ram: 20, ssd: 15, cpuScore: 15, battery: 10 },
  },
  {
    id: 'compute',
    name: 'Komputasi Berat / AI',
    weights: { price: 10, ram: 30, ssd: 15, cpuScore: 40, battery: 5 },
  },
  {
    id: 'mobility',
    name: 'Mobilitas Kampus',
    weights: { price: 20, ram: 20, ssd: 15, cpuScore: 15, battery: 30 },
  },
];

export const DEFAULT_LAPTOPS = [
  {
    id: 'a1',
    code: 'A1',
    name: 'Lenovo IdeaPad Slim 5',
    sku: '14IAH10 (83NC001PID)',
    processor: 'Intel Core Ultra 7 255H',
    source: 'Lenovo Authorized Bandung (Tokopedia)',
    price: 18815000,
    ram: 16,
    ssd: 512,
    cpuScore: 30753,
    battery: 60,
  },
  {
    id: 'a2',
    code: 'A2',
    name: 'ASUS Vivobook S14 OLED',
    sku: 'S3407CA-OLED7152M',
    processor: 'Intel Core Ultra 7 255H',
    source: 'IT Galeri Poins Square (Tokopedia)',
    price: 19499000,
    ram: 16,
    ssd: 512,
    cpuScore: 30753,
    battery: 70,
  },
  {
    id: 'a3',
    code: 'A3',
    name: 'Acer Swift Go 14 AI',
    sku: 'SFG14-51-583L',
    processor: 'Intel Core Ultra 5 226V',
    source: 'Pegastore id (Tokopedia)',
    price: 17685000,
    ram: 16,
    ssd: 1024,
    cpuScore: 17947,
    battery: 65,
  },
  {
    id: 'a4',
    code: 'A4',
    name: 'HP Pavilion Plus 14',
    sku: '14-ew1003TU',
    processor: 'Intel Core Ultra 5 125H',
    source: 'ZX Computer (Tokopedia)',
    price: 19974000,
    ram: 16,
    ssd: 1024,
    cpuScore: 19859,
    battery: 68,
  },
  {
    id: 'a5',
    code: 'A5',
    name: 'MSI Prestige 14 AI EVO',
    sku: 'C1MG-063ID',
    processor: 'Intel Core Ultra 7 155H',
    source: 'Laptop Project (Tokopedia)',
    price: 17199000,
    ram: 16,
    ssd: 1024,
    cpuScore: 24389,
    battery: 90,
  },
];
