import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { formatNumberID, formatRupiah } from '../utils/format.js';

const EMPTY_FORM = {
  name: '',
  sku: '',
  processor: '',
  source: '',
  price: 18000000,
  ram: 16,
  ssd: 512,
  cpuScore: 25000,
  battery: 70,
};

export default function LaptopDataTab({
  laptops,
  onAddLaptop,
  onUpdateLaptop,
  onDeleteLaptop,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
    setIsOpen(true);
  }

  function openEdit(laptop) {
    setEditingId(laptop.id);
    setForm({
      name: laptop.name,
      sku: laptop.sku,
      processor: laptop.processor,
      source: laptop.source,
      price: laptop.price,
      ram: laptop.ram,
      ssd: laptop.ssd,
      cpuScore: laptop.cpuScore,
      battery: laptop.battery,
    });
    setError('');
    setIsOpen(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.processor.trim()) {
      setError('Nama laptop dan prosesor wajib diisi.');
      return;
    }

    const nums = ['price', 'ram', 'ssd', 'cpuScore', 'battery'];
    for (const key of nums) {
      if (Number(form[key]) <= 0 || Number.isNaN(Number(form[key]))) {
        setError('Semua nilai spesifikasi & harga harus lebih dari 0.');
        return;
      }
    }

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim() || '-',
      processor: form.processor.trim(),
      source: form.source.trim() || 'Input Manual',
      price: Number(form.price),
      ram: Number(form.ram),
      ssd: Number(form.ssd),
      cpuScore: Number(form.cpuScore),
      battery: Number(form.battery),
    };

    if (editingId) {
      onUpdateLaptop(editingId, payload);
    } else {
      onAddLaptop(payload);
    }
    setIsOpen(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Daftar Alternatif Laptop ({laptops.length})
          </h2>
          <p className="text-xs text-slate-500">
            Tambah, ubah, atau hapus kandidat laptop. Perubahan tersimpan otomatis di server backend.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Tambah Laptop
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Kode</th>
                <th className="px-4 py-2.5 font-semibold">Laptop & Prosesor</th>
                <th className="px-4 py-2.5 font-semibold text-right">Harga</th>
                <th className="px-4 py-2.5 font-semibold text-right">RAM</th>
                <th className="px-4 py-2.5 font-semibold text-right">SSD</th>
                <th className="px-4 py-2.5 font-semibold text-right">CPU Mark</th>
                <th className="px-4 py-2.5 font-semibold text-right">Baterai</th>
                <th className="px-4 py-2.5 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {laptops.map((laptop) => (
                <tr key={laptop.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono-num font-bold text-blue-600">
                    {laptop.code}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{laptop.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {laptop.processor} • {laptop.sku}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-slate-800">
                    {formatRupiah(laptop.price)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-slate-700">
                    {laptop.ram} GB
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-slate-700">
                    {formatNumberID(laptop.ssd)} GB
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-slate-700">
                    {formatNumberID(laptop.cpuScore)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-slate-700">
                    {laptop.battery} Wh
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(laptop)}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600 cursor-pointer"
                        title="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteLaptop(laptop.id)}
                        disabled={laptops.length <= 1}
                        className={`rounded p-1.5 ${
                          laptops.length <= 1
                            ? 'text-slate-200 cursor-not-allowed'
                            : 'text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer'
                        }`}
                        title="Hapus"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form Tambah / Edit */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                {editingId ? 'Edit Data Laptop' : 'Tambah Laptop Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 p-5">
              {error && (
                <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Nama Laptop *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Contoh: ASUS Zenbook 14 OLED"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">SKU</label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="Opsional"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Sumber / Toko
                  </label>
                  <input
                    type="text"
                    value={form.source}
                    onChange={(e) => setForm({ ...form, source: e.target.value })}
                    placeholder="Contoh: Tokopedia Official"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Prosesor *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.processor}
                    onChange={(e) => setForm({ ...form, processor: e.target.value })}
                    placeholder="Intel Core Ultra 7 155H"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Skor CPU Mark (C4) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.cpuScore}
                    onChange={(e) => setForm({ ...form, cpuScore: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-num text-xs outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Harga Rp (C1) *
                  </label>
                  <input
                    type="number"
                    min={100000}
                    step={1000}
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-num text-xs outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Baterai Wh (C5) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.battery}
                    onChange={(e) => setForm({ ...form, battery: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-num text-xs outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    RAM GB (C2) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.ram}
                    onChange={(e) => setForm({ ...form, ram: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-num text-xs outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    SSD GB (C3, 1 TB = 1024) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.ssd}
                    onChange={(e) => setForm({ ...form, ssd: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-num text-xs outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
