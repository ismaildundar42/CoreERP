import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { api, formatCurrency, formatDate } from '../api';

const emptyForm = { code: '', name: '', unitPrice: '', isActive: true };

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Form / Modal state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  async function loadProducts() {
    setLoading(true);
    setError('');
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setShowForm(true);
  }

  function openEdit(product) {
    setEditingId(product.productId);
    setForm({
      code: product.code,
      name: product.name,
      unitPrice: String(product.unitPrice),
      isActive: product.isActive,
    });
    setError('');
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    const payload = {
      code: form.code,
      name: form.name,
      unitPrice: Number(form.unitPrice),
    };

    try {
      if (editingId) {
        await api.updateProduct(editingId, { ...payload, isActive: form.isActive });
        setMessage('Ürün güncellendi.');
      } else {
        await api.createProduct(payload);
        setMessage('Ürün eklendi.');
      }
      setShowForm(false);
      await loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`"${product.name}" ürününü silmek istediğine emin misin?`)) return;
    setError('');
    setMessage('');
    try {
      await api.deleteProduct(product.productId);
      setMessage('Ürün silindi.');
      await loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Ürünler</h2>
          <p className="text-sm text-zinc-500">Ürün kartlarını listele, ekle, güncelle veya sil</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Yeni Ürün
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

      {/* Ekle / Düzenle Formu */}
      {showForm && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-zinc-900">
              {editingId ? 'Ürün Güncelle' : 'Yeni Ürün Ekle'}
            </h3>
            <button onClick={() => setShowForm(false)} className="text-zinc-400 hover:text-zinc-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">Ürün Kodu</label>
              <input
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="Örn: PRO-102"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">Ürün Adı</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Örn: Monitör"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">Birim Fiyat (TL)</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={form.unitPrice}
                onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                placeholder="0.00"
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

      {/* Tablo */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Kod</th>
                <th className="px-5 py-3">Ürün Adı</th>
                <th className="px-5 py-3 text-right">Birim Fiyat</th>
                <th className="px-5 py-3">Durum</th>
                <th className="px-5 py-3">Oluşturulma</th>
                <th className="px-5 py-3 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-6 text-center text-zinc-400">
                    {loading ? 'Yükleniyor...' : 'Henüz ürün eklenmemiş.'}
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.productId} className="hover:bg-zinc-50">
                    <td className="px-5 py-3 text-zinc-500">#{p.productId}</td>
                    <td className="px-5 py-3">
                      <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700">
                        {p.code}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-medium text-zinc-900">{p.name}</td>
                    <td className="px-5 py-3 text-right font-semibold text-blue-700">
                      {formatCurrency(p.unitPrice)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          p.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-500'
                        }`}
                      >
                        {p.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-zinc-500">{formatDate(p.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => openEdit(p)}
                        className="mr-2 rounded-lg p-1.5 text-zinc-500 hover:bg-blue-50 hover:text-blue-600"
                        title="Düzenle"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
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

