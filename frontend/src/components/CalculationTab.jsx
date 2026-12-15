import React, { useState } from 'react';
import { formatDecimalID, formatNumberID, formatRupiah } from '../utils/format.js';

export default function CalculationTab({ criteria, sawOutput }) {
  const [showFormulas, setShowFormulas] = useState(false);
  const { weightInfo, references, orderedByCode = [], results = [] } = sawOutput;

  if (orderedByCode.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        Tidak ada alternatif aktif untuk dihitung.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Matriks Keputusan X */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-900">
            1. Matriks Keputusan (X) & Nilai Acuan
          </h2>
          <p className="text-xs text-slate-500">
            C1 Harga bersifat Cost (ambil nilai Min), sedangkan C2–C5 bersifat Benefit (ambil nilai Max).
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Alternatif</th>
                {criteria.map((c) => (
                  <th key={c.id} className="px-4 py-2.5 font-semibold text-right">
                    {c.id} {c.shortName}
                    <span className="block text-[10px] font-normal text-slate-400">
                      {c.type} • {formatDecimalID(weightInfo.normalized[c.key], 2)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orderedByCode.map(({ laptop }) => (
                <tr key={laptop.id}>
                  <td className="px-4 py-2.5 font-medium text-slate-800">
                    <span className="font-mono-num font-bold text-blue-600 mr-1.5">
                      {laptop.code}
                    </span>
                    {laptop.name}
                  </td>
                  {criteria.map((c) => (
                    <td key={c.id} className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {c.key === 'price' ? formatRupiah(laptop[c.key]) : formatNumberID(laptop[c.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 font-semibold text-slate-900">
              <tr>
                <td className="px-4 py-2.5">Nilai Acuan</td>
                {criteria.map((c) => (
                  <td key={c.id} className="px-4 py-2.5 text-right font-mono-num">
                    {references[c.key].label} ={' '}
                    {c.key === 'price'
                      ? formatRupiah(references[c.key].value)
                      : formatNumberID(references[c.key].value)}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* 2. Matriks Ternormalisasi R */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              2. Matriks Ternormalisasi (R)
            </h2>
            <p className="text-xs text-slate-500">
              Cost: min / x_ij • Benefit: x_ij / max (skala 0–1, 4 desimal).
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={showFormulas}
              onChange={(e) => setShowFormulas(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Tampilkan rumus
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Alternatif</th>
                {criteria.map((c) => (
                  <th key={c.id} className="px-4 py-2.5 font-semibold text-right">
                    {c.id} ({formatDecimalID(weightInfo.normalized[c.key], 2)})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orderedByCode.map(({ laptop, normalized, formulas }) => (
                <tr key={laptop.id}>
                  <td className="px-4 py-2.5 font-medium text-slate-800">
                    <span className="font-mono-num font-bold text-blue-600 mr-1.5">
                      {laptop.code}
                    </span>
                    {laptop.name}
                  </td>
                  {criteria.map((c) => (
                    <td key={c.id} className="px-4 py-2.5 text-right font-mono-num text-slate-800">
                      <div className={normalized[c.key] >= 0.9999 ? 'font-bold text-blue-700' : ''}>
                        {formatDecimalID(normalized[c.key], 4)}
                      </div>
                      {showFormulas && (
                        <div className="text-[10px] text-slate-400">{formulas[c.key]}</div>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Perhitungan Nilai Preferensi Vi */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-900">
            3. Perhitungan Nilai Preferensi (Vi = Σ Wj × rij)
          </h2>
        </div>

        <div className="divide-y divide-slate-100 px-5 py-2">
          {results.map(({ laptop, normalized, contributions, score, rank }) => (
            <div key={laptop.id} className="py-3 font-mono-num text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">
                  #{rank} {laptop.code} — {laptop.name}
                </span>
                <span className="font-bold text-blue-600">
                  Vi = {formatDecimalID(score, 4)}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-slate-500 overflow-x-auto">
                ={' '}
                {criteria.map((c, idx) => (
                  <span key={c.id}>
                    ({formatDecimalID(weightInfo.normalized[c.key], 2)} ×{' '}
                    {formatDecimalID(normalized[c.key], 4)})
                    {idx < criteria.length - 1 ? ' + ' : ''}
                  </span>
                ))}
              </div>
              <div className="text-[11px] text-slate-600">
                ={' '}
                {criteria.map((c, idx) => (
                  <span key={c.id}>
                    {formatDecimalID(contributions[c.key], 4)}
                    {idx < criteria.length - 1 ? ' + ' : ''}
                  </span>
                ))}{' '}
                = <strong>{formatDecimalID(score, 4)}</strong>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
