import React, { useEffect, useMemo, useState } from 'react';
import { Printer, RotateCcw, AlertTriangle } from 'lucide-react';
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
import PrintReport from './components/PrintReport.jsx';
import SplashScreen from './components/SplashScreen.jsx';

export default function App() {
  const [config, setConfig] = useState(null);
  const [laptops, setLaptops] = useState([]);
  const [weights, setWeights] = useState(null);
  const [maxBudget, setMaxBudget] = useState(null);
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

  // Re-run SAW calculation on backend whenever laptops, weights, or maxBudget changes
  useEffect(() => {
    if (!weights) return;
    const controller = new AbortController();

    async function runCalc() {
      try {
        const result = await calculateSawApi(
          { weights, maxBudget },
          controller.signal
        );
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
  }, [laptops, weights, maxBudget]);

  const priceBounds = useMemo(() => {
    if (laptops.length === 0) return { min: 10000000, max: 25000000 };
    const prices = laptops.map((l) => Number(l.price) || 0);
    const min = Math.ceil(Math.min(...prices) / 100000) * 100000;
    const max = Math.ceil(Math.max(...prices) / 100000) * 100000;
    return { min: Math.min(min, max), max: Math.max(max, min + 100000) };
  }, [laptops]);

  function handleWeightChange(key, value) {
    setWeights((prev) => ({ ...prev, [key]: Math.max(0, Number(value) || 0) }));
  }

  function handleNormalizeSliders() {
    if (!config || !sawOutput) return;
    const exact = config.criteria.map((c) => {
      const val = (sawOutput.weightInfo.normalized[c.key] || 0) * 100;
      return { key: c.key, floor: Math.floor(val), rem: val - Math.floor(val) };
    });
    let rem = 100 - exact.reduce((s, x) => s + x.floor, 0);
    [...exact]
      .sort((a, b) => b.rem - a.rem)
      .forEach((item) => {
        if (rem > 0) {
          item.floor += 1;
          rem -= 1;
        }
      });
    const next = {};
    exact.forEach((item) => {
      next[item.key] = item.floor;
    });
    setWeights(next);
  }

  async function handleAddLaptop(payload) {
    try {
      const created = await createLaptopApi(payload);
      setLaptops((prev) => [...prev, created]);
      if (maxBudget !== null && Number(created.price) > maxBudget) {
        setMaxBudget(null);
      }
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
      setMaxBudget(null);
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

      <header className="border-b border-slate-200 bg-white no-print">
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
                onClick={() => window.print()}
                disabled={!sawOutput}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Cetak
              </button>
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

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 no-print">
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
                onNormalizeSliders={handleNormalizeSliders}
                maxBudget={maxBudget}
                onBudgetChange={setMaxBudget}
                priceBounds={priceBounds}
                filteredCount={sawOutput.filteredCount}
                totalCount={sawOutput.totalCount}
              />
            )}

            {activeTab === 'perhitungan' && (
              <CalculationTab criteria={config.criteria} sawOutput={sawOutput} />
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
        <footer className="mt-8 border-t border-slate-200 py-4 text-center text-xs text-slate-400 no-print">
          {config.journalMeta.shortTitle} • {config.journalMeta.institution}
        </footer>
      )}

      {config && sawOutput && (
        <PrintReport
          journalMeta={config.journalMeta}
          criteria={config.criteria}
          sawOutput={sawOutput}
          maxBudget={maxBudget}
        />
      )}
    </div>
  );
}
