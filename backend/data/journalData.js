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
