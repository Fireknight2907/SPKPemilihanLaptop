# SPKPemilihanLaptop

Aplikasi web **Sistem Pendukung Keputusan (SPK) Pemilihan Laptop Terbaik untuk Mahasiswa Teknik Informatika** menggunakan metode **Simple Additive Weighting (SAW)** dengan arsitektur terpisah antara **Backend (Node.js + Express)** dan **Frontend (React + Vite)**.

Dibuat berdasarkan studi kasus penelitian *Prodi Teknik Informatika, Fakultas Teknik, Unika De La Salle Manado*.

## Struktur Proyek
```
SPKPemilihanLaptop/
├── backend/                 # REST API Express + Mesin Perhitungan SAW
│   ├── data/
│   │   └── journalData.js   # Data jurnal (A1–A5), kriteria (C1–C5), tabel rating 1–5, preset bobot
│   ├── services/
│   │   ├── laptopStore.js   # Penyimpanan & CRUD data laptop (JSON)
│   │   └── sawService.js    # Perhitungan Matriks X, Normalisasi R, dan Nilai Preferensi Vi
│   ├── server.js            # Server Express (port 5000)
│   └── package.json
└── frontend/                # UI Web Interaktif React + Tailwind CSS + Recharts
    ├── src/
    │   ├── api/spkApi.js    # Klien HTTP ke endpoint backend
    │   ├── components/      # RecommendationTab, CalculationTab, LaptopDataTab, SplashScreen
    │   ├── utils/format.js  # Format Rupiah & angka desimal Indonesia
    │   └── App.jsx
    ├── vite.config.js       # Dev server port 3001 + proxy /api -> localhost:5000
    └── package.json
```

## Endpoint Backend (`/api`)
- `GET /api/health` — Cek status server
- `GET /api/config` — Metadata jurnal, kriteria (`C1`–`C5`), tabel rating skala `1–5`, dan preset bobot
- `GET /api/laptops` — Daftar alternatif laptop
- `POST /api/laptops` — Tambah laptop baru
- `PUT /api/laptops/:id` — Ubah data laptop
- `DELETE /api/laptops/:id` — Hapus laptop
- `POST /api/laptops/reset` — Kembalikan ke 5 data asli jurnal
- `POST /api/saw/calculate` — Konversi rating (Matriks X), normalisasi (Matriks R), dan perangkingan SAW sesuai bobot (total 100%)

## Cara Menjalankan Secara Lokal

### 1. Jalankan Backend (Port 5000)
```bash
cd backend
npm install
npm run dev
```

### 2. Jalankan Frontend (Port 3001)
Buka terminal baru:
```bash
cd frontend
npm install
npm run dev
```

Lalu buka **http://localhost:3001** di browser.
