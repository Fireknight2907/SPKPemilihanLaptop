import React, { useEffect, useState } from 'react';
import { RotateCcw, AlertTriangle } from 'lucide-react';
import {
  calculateSawApi,
  createLaptopApi,
  deleteLaptopApi,
  fetchConfig,
  fetchLaptops,
  resetLaptopsApi,
  updateLaptopApi,
} from './api/spkApi.js';
import RecommendationTab from './components/RecommendationTab.jsx';
import CalculationTab from './components/CalculationTab.jsx';
import LaptopDataTab from './components/LaptopDataTab.jsx';
import SplashScreen from './components/SplashScreen.jsx';

export default function App() {
  const [config, setConfig] = useState(null);
  const [laptops, setLaptops] = useState([]);
  const [weights, setWeights] = useState(null);
  const [sawOutput, setSawOutput] = useState(null);
  const [activeTab, setActiveTab] = useState('rekomendasi');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showSplash, setShowSplash] = useState(true);
  const [revealed, setRevealed] = useState(false);

  // Load initial config & laptops from backend
  useEffect(() => {
    let active = true;
    async function init() {
      try {
        setLoading(true);
        setError('');
        const [cfg, list] = await Promise.all([fetchConfig(), fetchLaptops()]);
        if (!active) return;
        setConfig(cfg);
        setLaptops(list);
        setWeights(cfg.defaultWeights);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Gagal terhubung ke server backend.');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  // Re-run SAW calculation on backend only when total weight === 100%
  useEffect(() => {
    if (!config || !weights) return;
    const total = config.criteria.reduce(
      (sum, c) => sum + (Number(weights[c.key]) || 0),
      0
    );
    if (total !== 100) return;

    const controller = new AbortController();

    async function runCalc() {
      try {
        const result = await calculateSawApi({ weights }, controller.signal);
        setSawOutput(result);
        setError('');
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Gagal menghitung SAW dari backend.');
        }
      }
    }

    runCalc();
    return () => controller.abort();
  }, [config, laptops, weights]);

  // Hard cap: total bobot seluruh kriteria tidak boleh melebihi 100%
  function handleWeightChange(key, requestedValue) {
    if (!config) return;
    setWeights((prev) => {
      if (!prev) return prev;
      const otherTotal = config.criteria.reduce(
        (sum, c) => (c.key === key ? sum : sum + (Number(prev[c.key]) || 0)),
        0
      );
      const maxAllowed = Math.max(0, 100 - otherTotal);
      const clamped = Math.max(0, Math.min(Math.round(Number(requestedValue) || 0), maxAllowed));
      return { ...prev, [key]: clamped };
    });
  }

  async function handleAddLaptop(payload) {
    try {
      const created = await createLaptopApi(payload);
      setLaptops((prev) => [...prev, created]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdateLaptop(id, payload) {
    try {
      const updated = await updateLaptopApi(id, payload);
      setLaptops((prev) => prev.map((item) => (item.id === id ? updated : item)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteLaptop(id) {
    try {
      await deleteLaptopApi(id);
      setLaptops((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleResetAll() {
    try {
      const { laptops: resetList, defaultWeights } = await resetLaptopsApi();
      setLaptops(resetList);
      setWeights(defaultWeights);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  const tabs = [
    { id: 'rekomendasi', label: 'Rekomendasi' },
    { id: 'perhitungan', label: 'Perhitungan SAW' },
    { id: 'data', label: `Data Laptop (${laptops.length})` },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {showSplash && (
        <SplashScreen
          ready={!loading}
          onReveal={() => setRevealed(true)}
          onFinish={() => setShowSplash(false)}
        />
      )}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.jpg"
                alt="Logo SPK Pemilihan Laptop"
                className="h-10 w-10 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
              />
              <div>
                <h1 className="text-base font-bold text-slate-900">
                  SPK Pemilihan Laptop (Metode SAW)
                </h1>
                <p className="text-xs text-slate-500">
                  Mahasiswa Teknik Informatika • Unika De La Salle Manado
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          <nav className="-mb-px flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 px-4 py-2.5 text-sm font-medium transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <div className="font-semibold">{error}</div>
              <div className="mt-0.5 text-rose-700">
                Pastikan backend berjalan di port 5000 (<code>cd backend</code> lalu{' '}
                <code>npm run dev</code>).
              </div>
            </div>
          </div>
        )}

        {loading || !config || !sawOutput ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            {loading ? 'Memuat data dari server backend...' : 'Menyiapkan perhitungan SAW...'}
          </div>
        ) : (
          <div key={`${activeTab}-${revealed}`} className="animate-fade-up">
            {activeTab === 'rekomendasi' && (
              <RecommendationTab
                criteria={config.criteria}
                weightPresets={config.weightPresets}
                sawOutput={sawOutput}
                weights={weights}
                onWeightChange={handleWeightChange}
                onApplyPreset={(presetWeights) => setWeights({ ...presetWeights })}
              />
            )}

            {activeTab === 'perhitungan' && (
              <CalculationTab
                criteria={config.criteria}
                ratingScales={config.ratingScales}
                sawOutput={sawOutput}
              />
            )}

            {activeTab === 'data' && (
              <LaptopDataTab
                laptops={laptops}
                onAddLaptop={handleAddLaptop}
                onUpdateLaptop={handleUpdateLaptop}
                onDeleteLaptop={handleDeleteLaptop}
              />
            )}
          </div>
        )}
      </main>

      {config && (
        <footer className="mt-8 border-t border-slate-200 py-4 text-center text-xs text-slate-400">
          {config.journalMeta.shortTitle} • {config.journalMeta.institution}
        </footer>
      )}
    </div>
  );
}
