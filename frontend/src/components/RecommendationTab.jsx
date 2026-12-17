import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  LabelList,
} from 'recharts';
import {
  Trophy,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  Lock,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { formatDecimalID, formatNumberID, formatRupiah } from '../utils/format.js';

const CRITERIA_COLORS = {
  price: '#f59e0b',
  ram: '#06b6d4',
  ssd: '#8b5cf6',
  cpuScore: '#2563eb',
  battery: '#10b981',
};

export default function RecommendationTab({
  criteria,
  weightPresets,
  sawOutput,
  weights,
  onWeightChange,
  onApplyPreset,
}) {
  const [showSettings, setShowSettings] = useState(true);
  const { results = [] } = sawOutput;
  const winner = results[0];

  const totalWeight = criteria.reduce((sum, c) => sum + (Number(weights[c.key]) || 0), 0);
  const remaining = Math.max(0, 100 - totalWeight);
  const isComplete = totalWeight === 100;

  const activePresetId = weightPresets.find((preset) =>
    criteria.every((c) => Number(preset.weights[c.key]) === Number(weights[c.key]))
  )?.id;

  const chartData = results.map((item) => ({
    label: `${item.laptop.code} • ${item.laptop.name}`,
    score: Number(item.score.toFixed(4)),
    isWinner: item.rank === 1,
  }));

  return (
    <div className="space-y-6">
      {/* 1. Pengaturan Bobot Kriteria (Hard Cap Maksimal 100%) */}
      <section
        className="animate-fade-up rounded-xl border border-slate-200 bg-white"
        style={{ animationDelay: '40ms' }}
      >
        <button
          type="button"
          onClick={() => setShowSettings((prev) => !prev)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left cursor-pointer"
        >
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-semibold text-slate-900">
              Pengaturan Bobot Kriteria
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono-num text-xs font-semibold ${
                isComplete
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              {isComplete ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5" />
              )}
              {isComplete ? 'Total 100%' : `Total ${totalWeight}% • Sisa ${remaining}%`}
            </span>
          </div>
          {showSettings ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </button>

        {showSettings && (
          <div className="border-t border-slate-100 px-5 py-4 space-y-4">
            {/* Preset Profil */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 mr-1">Preset:</span>
              {weightPresets.map((preset) => {
                const active = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyPreset(preset.weights)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>

            {/* Bar Komposisi Total 100% */}
            <div className="space-y-1.5">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200/80">
                {criteria.map((c) => {
                  const pct = Number(weights[c.key]) || 0;
                  if (pct <= 0) return null;
                  return (
                    <div
                      key={c.id}
                      style={{
                        width: `${pct}%`,
                        backgroundColor: CRITERIA_COLORS[c.key] || '#2563eb',
                      }}
                      className="h-full transition-all duration-150"
                      title={`${c.id} ${c.name}: ${pct}%`}
                    />
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span>
                  {isComplete ? (
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Lock className="h-3 w-3 text-slate-400" />
                      Bobot penuh 100% — kurangi salah satu kriteria untuk menaikkan kriteria lain.
                    </span>
                  ) : (
                    <span className="font-medium text-amber-700">
                      Sisa bobot {remaining}% belum dialokasikan — lengkapi hingga genap 100% agar
                      ranking SAW diperbarui.
                    </span>
                  )}
                </span>
                <span className="font-mono-num font-semibold text-slate-700">
                  {totalWeight} / 100%
                </span>
              </div>
            </div>

            {/* 5 Baris Slider Rapi (Skala 0–100%, Terkunci di Total 100%) */}
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-slate-50/40">
              {criteria.map((c) => {
                const pct = Number(weights[c.key]) || 0;
                const maxAllowed = pct + remaining;
                const color = CRITERIA_COLORS[c.key] || '#2563eb';
                const canIncrease = remaining > 0;
                const canDecrease = pct > 0;

                // Track 3 zona: [0..pct] warna aktif, [pct..maxAllowed] area tersedia, [maxAllowed..100] terkunci
                const trackBg = `linear-gradient(to right, ${color} 0%, ${color} ${pct}%, #dbeafe ${pct}%, #dbeafe ${maxAllowed}%, #e2e8f0 ${maxAllowed}%, #e2e8f0 100%)`;

                return (
                  <div
                    key={c.id}
                    className="grid grid-cols-1 items-center gap-2.5 px-4 py-3 sm:grid-cols-12 sm:gap-4"
                  >
                    {/* Label Kriteria */}
                    <div className="flex items-center justify-between sm:col-span-4 sm:justify-start sm:gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        <span className="font-mono-num text-xs font-bold text-slate-400">
                          {c.id}
                        </span>
                        <span className="truncate text-xs font-semibold text-slate-800">
                          {c.name}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                          c.type === 'cost'
                            ? 'bg-amber-100/80 text-amber-800'
                            : 'bg-emerald-100/80 text-emerald-800'
                        }`}
                      >
                        {c.type}
                      </span>
                    </div>

                    {/* Slider 0–100% dengan batas kunci */}
                    <div className="sm:col-span-5">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={pct}
                        onChange={(e) => {
                          const requested = Number(e.target.value);
                          onWeightChange(c.key, Math.min(requested, maxAllowed));
                        }}
                        aria-label={`Bobot ${c.name}`}
                        className="saw-slider w-full"
                        style={{
                          background: trackBg,
                          '--thumb-color': color,
                        }}
                      />
                    </div>

                    {/* Stepper - / Input % / + */}
                    <div className="flex items-center justify-end gap-1.5 sm:col-span-3">
                      <button
                        type="button"
                        disabled={!canDecrease}
                        onClick={() => onWeightChange(c.key, Math.max(0, pct - 5))}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        title="Kurangi 5%"
                        aria-label={`Kurangi bobot ${c.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>

                      <div className="relative flex items-center">
                        <input
                          type="number"
                          min={0}
                          max={maxAllowed}
                          value={pct}
                          onChange={(e) => {
                            const raw = e.target.value === '' ? 0 : Number(e.target.value);
                            if (Number.isNaN(raw)) return;
                            onWeightChange(c.key, Math.max(0, Math.min(raw, maxAllowed)));
                          }}
                          className="no-spinner w-14 rounded-lg border border-slate-200 bg-white py-1 pl-2 pr-5 text-right font-mono-num text-xs font-bold text-slate-900 outline-none focus:border-blue-500"
                          aria-label={`Nilai persen ${c.name}`}
                        />
                        <span className="pointer-events-none absolute right-2 text-[11px] font-semibold text-slate-400">
                          %
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={!canIncrease}
                        onClick={() => onWeightChange(c.key, Math.min(maxAllowed, pct + 5))}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        title={
                          canIncrease
                            ? 'Tambah 5%'
                            : 'Total sudah 100%, kurangi kriteria lain terlebih dahulu'
                        }
                        aria-label={`Tambah bobot ${c.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Belum ada data laptop untuk dihitung.
        </div>
      ) : (
        <div className={`space-y-6 transition-opacity ${isComplete ? 'opacity-100' : 'opacity-65'}`}>
          {/* 2. Kartu Rekomendasi Terbaik (#1) */}
          <section
            className="animate-fade-up rounded-xl border border-blue-200 bg-blue-50/40 p-5"
            style={{ animationDelay: '120ms' }}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                  <Trophy className="h-3.5 w-3.5" />
                  <span>Rekomendasi Terbaik (#1)</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  {winner.laptop.code} — {winner.laptop.name}
                </h2>
                <p className="text-xs text-slate-600">
                  {winner.laptop.processor} • SKU {winner.laptop.sku} • {winner.laptop.source}
                </p>
              </div>

              <div className="sm:text-right">
                <div className="text-xs text-slate-500">Nilai Preferensi (Vi)</div>
                <div className="font-mono-num text-3xl font-bold text-blue-600">
                  {formatDecimalID(winner.score, 4)}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-blue-100 pt-3 text-xs text-slate-700">
              <span>
                Harga: <strong className="font-mono-num">{formatRupiah(winner.laptop.price)}</strong>
              </span>
              <span>
                RAM: <strong className="font-mono-num">{winner.laptop.ram} GB</strong>
              </span>
              <span>
                SSD: <strong className="font-mono-num">{formatNumberID(winner.laptop.ssd)} GB</strong>
              </span>
              <span>
                CPU Mark: <strong className="font-mono-num">{formatNumberID(winner.laptop.cpuScore)}</strong>
              </span>
              <span>
                Baterai: <strong className="font-mono-num">{winner.laptop.battery} Wh</strong>
              </span>
            </div>
          </section>

          {/* 3. Tabel Peringkat */}
          <section
            className="animate-fade-up overflow-hidden rounded-xl border border-slate-200 bg-white"
            style={{ animationDelay: '200ms' }}
          >
            <div className="border-b border-slate-100 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">Hasil Perangkingan SAW</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold text-center w-14">Rank</th>
                    <th className="px-4 py-2.5 font-semibold">Laptop</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Harga</th>
                    <th className="px-4 py-2.5 font-semibold text-right">RAM / SSD</th>
                    <th className="px-4 py-2.5 font-semibold text-right">CPU Mark</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Baterai</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Skor Vi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.map((item) => (
                    <tr
                      key={item.laptop.id}
                      className={item.rank === 1 ? 'bg-blue-50/30' : 'hover:bg-slate-50'}
                    >
                      <td className="px-4 py-3 text-center font-mono-num font-bold text-slate-700">
                        #{item.rank}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">
                          <span className="font-mono-num text-blue-600 mr-1.5">
                            {item.laptop.code}
                          </span>
                          {item.laptop.name}
                        </div>
                        <div className="text-[11px] text-slate-500">{item.laptop.processor}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num text-slate-700">
                        {formatRupiah(item.laptop.price)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num text-slate-600">
                        {item.laptop.ram} GB / {formatNumberID(item.laptop.ssd)} GB
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num text-slate-600">
                        {formatNumberID(item.laptop.cpuScore)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num text-slate-600">
                        {item.laptop.battery} Wh
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num text-sm font-bold text-slate-900">
                        {formatDecimalID(item.score, 4)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. Grafik Batang Sederhana */}
          <section
            className="animate-fade-up rounded-xl border border-slate-200 bg-white p-5"
            style={{ animationDelay: '280ms' }}
          >
            <h3 className="mb-4 text-sm font-semibold text-slate-900">
              Grafik Perbandingan Nilai Preferensi (Vi)
            </h3>
            <div style={{ height: Math.max(220, results.length * 46) }} className="w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 4, right: 56, left: 8, bottom: 4 }}
                >
                  <XAxis type="number" domain={[0, 1]} hide />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={195}
                    tick={{ fontSize: 12, fill: '#334155' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val) => [formatDecimalID(val, 4), 'Nilai Vi']}
                    contentStyle={{
                      borderRadius: '8px',
                      borderColor: '#e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={24}>
                    {chartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.isWinner ? '#2563eb' : '#94a3b8'} />
                    ))}
                    <LabelList
                      dataKey="score"
                      position="right"
                      formatter={(v) => formatDecimalID(v, 4)}
                      style={{ fontSize: 12, fontWeight: 600, fill: '#0f172a' }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
