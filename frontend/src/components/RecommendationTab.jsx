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
import { Trophy, SlidersHorizontal, ChevronDown, ChevronUp } from 'lucide-react';
import { formatDecimalID, formatNumberID, formatRupiah } from '../utils/format.js';

export default function RecommendationTab({
  criteria,
  weightPresets,
  sawOutput,
  weights,
  onWeightChange,
  onApplyPreset,
  onNormalizeSliders,
  maxBudget,
  onBudgetChange,
  priceBounds,
  filteredCount,
  totalCount,
}) {
  const [showSettings, setShowSettings] = useState(true);
  const { results = [], weightInfo } = sawOutput;
  const winner = results[0];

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
      {/* 1. Pengaturan Bobot & Budget */}
      <section
        className="animate-fade-up rounded-xl border border-slate-200 bg-white"
        style={{ animationDelay: '40ms' }}
      >
        <button
          type="button"
          onClick={() => setShowSettings((prev) => !prev)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-semibold text-slate-900">
              Bobot Kriteria & Filter Budget
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono-num text-xs text-slate-600">
              Total {Math.round(weightInfo.rawTotal)}%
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
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {criteria.map((c) => {
                const pct = Number(weights[c.key]) || 0;
                return (
                  <div key={c.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        <span className="font-mono-num font-semibold text-slate-400 mr-1">
                          {c.id}
                        </span>
                        {c.shortName}
                        <span className="ml-1 text-[11px] text-slate-400">({c.type})</span>
                      </span>
                      <span className="font-mono-num font-semibold text-slate-900">
                        {pct}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={60}
                      step={1}
                      value={pct}
                      onChange={(e) => onWeightChange(c.key, Number(e.target.value))}
                      className="saw-slider w-full bg-slate-200"
                    />
                  </div>
                );
              })}

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">Batas Budget</span>
                  <span className="font-mono-num font-semibold text-slate-900">
                    {maxBudget === null ? 'Semua' : formatRupiah(maxBudget)}
                  </span>
                </div>
                <input
                  type="range"
                  min={priceBounds.min}
                  max={priceBounds.max}
                  step={100000}
                  value={maxBudget ?? priceBounds.max}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    onBudgetChange(val >= priceBounds.max ? null : val);
                  }}
                  className="saw-slider w-full bg-slate-200"
                />
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>
                    Lolos: {filteredCount}/{totalCount} laptop
                  </span>
                  {maxBudget !== null && (
                    <button
                      type="button"
                      onClick={() => onBudgetChange(null)}
                      className="font-medium text-blue-600 hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>

            {!weightInfo.isExact100 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                <span>
                  Total bobot {Math.round(weightInfo.rawTotal)}% otomatis dinormalisasi ke 100%
                  saat perhitungan SAW.
                </span>
                <button
                  type="button"
                  onClick={onNormalizeSliders}
                  className="font-semibold text-amber-900 underline cursor-pointer"
                >
                  Ratakan ke 100%
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Tidak ada laptop dalam batas budget ini. Naikkan batas budget atau tambah data laptop.
        </div>
      ) : (
        <>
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
        </>
      )}
    </div>
  );
}
