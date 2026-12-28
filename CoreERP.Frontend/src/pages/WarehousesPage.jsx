import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { api, formatDate } from '../api';

const emptyForm = { name: '', location: '', isActive: true };

export default function WarehousesPage() {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  async function loadWarehouses() {
    setLoading(true);
    setError('');
    try {
      const data = await api.getWarehouses();
      setWarehouses(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWarehouses();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setShowForm(true);
  }

  function openEdit(warehouse) {
    setEditingId(warehouse.warehouseId);
    setForm({
      name: warehouse.name,
      location: warehouse.location ?? '',
      isActive: warehouse.isActive,
    });
    setError('');
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    const payload = {
      name: form.name,
      location: form.location || null,
    };

    try {
      if (editingId) {
        await api.updateWarehouse(editingId, { ...payload, isActive: form.isActive });
        setMessage('Depo güncellendi.');
      } else {
        await api.createWarehouse(payload);
        setMessage('Depo eklendi.');
      }
      setShowForm(false);
      await loadWarehouses();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(warehouse) {
    if (!window.confirm(`"${warehouse.name}" deposunu silmek istediğine emin misin?`)) return;
    setError('');
    setMessage('');
    try {
      await api.deleteWarehouse(warehouse.warehouseId);
      setMessage('Depo silindi.');
      await loadWarehouses();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Depolar</h2>
          <p className="text-sm text-zinc-500">Depo tanımlarını listele, ekle, güncelle veya sil</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Yeni Depo
        </button>
      </div>

      {message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-zinc-900">
              {editingId ? 'Depo Güncelle' : 'Yeni Depo Ekle'}
            </h3>
            <button onClick={() => setShowForm(false)} className="text-zinc-400 hover:text-zinc-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">Depo Adı</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Örn: Ankara Depo"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">Konum</label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Örn: Organize Sanayi"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex items-end gap-2">
              {editingId && (
                <label className="mb-2 mr-2 inline-flex items-center gap-2 text-sm text-zinc-700">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  Aktif
                </label>
              )}
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                {editingId ? 'Güncelle' : 'Kaydet'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50"
              >
                Vazgeç
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Depo Adı</th>
                <th className="px-5 py-3">Konum</th>
                <th className="px-5 py-3">Durum</th>
                <th className="px-5 py-3">Oluşturulma</th>
                <th className="px-5 py-3 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {warehouses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-zinc-400">
                    {loading ? 'Yükleniyor...' : 'Henüz depo eklenmemiş.'}
                  </td>
                </tr>
              ) : (
                warehouses.map((w) => (
                  <tr key={w.warehouseId} className="hover:bg-zinc-50">
                    <td className="px-5 py-3 text-zinc-500">#{w.warehouseId}</td>
                    <td className="px-5 py-3 font-medium text-zinc-900">{w.name}</td>
                    <td className="px-5 py-3 text-zinc-600">{w.location || '-'}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          w.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-500'
                        }`}
                      >
                        {w.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-zinc-500">{formatDate(w.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => openEdit(w)}
                        className="mr-2 rounded-lg p-1.5 text-zinc-500 hover:bg-blue-50 hover:text-blue-600"
                        title="Düzenle"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(w)}
                        className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-50 hover:text-red-600"
                        title="Sil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

