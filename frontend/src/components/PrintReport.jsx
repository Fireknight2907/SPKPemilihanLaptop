import React from 'react';
import { formatDecimalID, formatNumberID, formatRupiah } from '../utils/format.js';

export default function PrintReport({ journalMeta, criteria, sawOutput, maxBudget }) {
  const { weightInfo, references, orderedByCode = [], results = [] } = sawOutput || {};
  if (!journalMeta || results.length === 0) return null;

  const winner = results[0];

  return (
    <div className="hidden print-only space-y-6 text-slate-900">
      <div className="border-b-2 border-slate-900 pb-3">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Laporan Hasil Sistem Pendukung Keputusan (Metode SAW)
        </div>
        <h1 className="mt-1 text-lg font-extrabold">{journalMeta.title}</h1>
        <p className="mt-0.5 text-xs text-slate-600">{journalMeta.institution}</p>
        {maxBudget !== null && (
          <p className="mt-1 text-xs font-semibold text-slate-700">
            Filter Budget Aktif: Maksimal {formatRupiah(maxBudget)}
          </p>
        )}
      </div>

      <div className="rounded-lg border border-slate-300 bg-slate-50 p-4 print-break-inside-avoid">
        <div className="text-xs font-bold uppercase text-slate-500">Rekomendasi Utama (#1)</div>
        <div className="mt-1 flex items-baseline justify-between">
          <div>
            <span className="font-mono-num text-sm font-bold">{winner.laptop.code} — </span>
            <span className="text-base font-extrabold">{winner.laptop.name}</span>
            <span className="ml-2 font-mono-num text-xs text-slate-600">
              ({winner.laptop.sku})
            </span>
          </div>
          <div className="font-mono-num text-base font-extrabold">
            Vi = {formatDecimalID(winner.score, 4)}
          </div>
        </div>
        <p className="mt-1 text-xs text-slate-700">
          {formatRupiah(winner.laptop.price)} • RAM {winner.laptop.ram} GB • SSD{' '}
          {formatNumberID(winner.laptop.ssd)} GB • {winner.laptop.processor} (CPU Mark{' '}
          {formatNumberID(winner.laptop.cpuScore)}) • Baterai {winner.laptop.battery} Wh
        </p>
      </div>

      <div className="print-break-inside-avoid">
        <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-700">
          1. Bobot Kriteria Aktif
        </h2>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100">
              {criteria.map((c) => (
                <th key={c.id} className="border border-slate-300 px-2 py-1.5 text-center">
                  {c.id} {c.shortName} ({c.type})
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {criteria.map((c) => (
                <td
                  key={c.id}
                  className="border border-slate-300 px-2 py-1.5 text-center font-mono-num font-bold"
                >
                  {formatDecimalID(weightInfo.normalized[c.key], 2)} (
                  {formatDecimalID(weightInfo.normalized[c.key] * 100, 1)}%)
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="print-break-inside-avoid">
        <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-700">
          2. Hasil Perangkingan Alternatif Laptop
        </h2>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 px-2 py-1.5 text-center">Rank</th>
              <th className="border border-slate-300 px-2 py-1.5">Kode</th>
              <th className="border border-slate-300 px-2 py-1.5 text-left">Nama Laptop</th>
              <th className="border border-slate-300 px-2 py-1.5 text-left">SKU</th>
              <th className="border border-slate-300 px-2 py-1.5 text-right">Harga</th>
              <th className="border border-slate-300 px-2 py-1.5 text-right">Nilai Vi</th>
            </tr>
          </thead>
          <tbody>
            {results.map((item) => (
              <tr key={item.laptop.id}>
                <td className="border border-slate-300 px-2 py-1.5 text-center font-mono-num font-bold">
                  {item.rank}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center font-mono-num">
                  {item.laptop.code}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 font-semibold">
                  {item.laptop.name}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 font-mono-num">
                  {item.laptop.sku}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-num">
                  {formatRupiah(item.laptop.price)}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-num font-bold">
                  {formatDecimalID(item.score, 4)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="print-break-inside-avoid">
        <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-700">
          3. Matriks Keputusan (X) & Nilai Acuan
        </h2>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 px-2 py-1.5 text-left">Alternatif</th>
              {criteria.map((c) => (
                <th key={c.id} className="border border-slate-300 px-2 py-1.5 text-right">
                  {c.id} ({c.shortName})
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orderedByCode.map(({ laptop }) => (
              <tr key={laptop.id}>
                <td className="border border-slate-300 px-2 py-1.5 font-mono-num font-bold">
                  {laptop.code}
                </td>
                {criteria.map((c) => (
                  <td
                    key={c.id}
                    className="border border-slate-300 px-2 py-1.5 text-right font-mono-num"
                  >
                    {formatNumberID(laptop[c.key])}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="bg-slate-50 font-bold">
              <td className="border border-slate-300 px-2 py-1.5">Acuan</td>
              {criteria.map((c) => (
                <td
                  key={c.id}
                  className="border border-slate-300 px-2 py-1.5 text-right font-mono-num"
                >
                  {references[c.key].label} = {formatNumberID(references[c.key].value)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="print-break-inside-avoid">
        <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-700">
          4. Matriks Ternormalisasi (R)
        </h2>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 px-2 py-1.5 text-left">Alternatif</th>
              {criteria.map((c) => (
                <th key={c.id} className="border border-slate-300 px-2 py-1.5 text-right">
                  {c.id}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orderedByCode.map(({ laptop, normalized }) => (
              <tr key={laptop.id}>
                <td className="border border-slate-300 px-2 py-1.5 font-mono-num font-bold">
                  {laptop.code}
                </td>
                {criteria.map((c) => (
                  <td
                    key={c.id}
                    className="border border-slate-300 px-2 py-1.5 text-right font-mono-num"
                  >
                    {formatDecimalID(normalized[c.key], 4)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
