import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Plus, X } from 'lucide-react';
import { api, formatDate } from '../api';

const emptyForm = {
  productId: '',
  warehouseId: '',
  stockMovementTypeId: '',
  quantity: '',
  description: '',
};

export default function StocksPage() {
  const [balances, setBalances] = useState([]);
  const [movements, setMovements] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [movementTypes, setMovementTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [bal, mov, prod, wh, types] = await Promise.all([
        api.getStockBalances(),
        api.getStockMovements(),
        api.getProducts(),
        api.getWarehouses(),
        api.getStockMovementTypes(),
      ]);
      setBalances(bal);
      setMovements(mov);
      setProducts(prod);
      setWarehouses(wh);
      setMovementTypes(types);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setForm({
      productId: products[0]?.productId ? String(products[0].productId) : '',
      warehouseId: warehouses[0]?.warehouseId ? String(warehouses[0].warehouseId) : '',
      stockMovementTypeId: movementTypes[0]?.stockMovementTypeId
        ? String(movementTypes[0].stockMovementTypeId)
        : '',
      quantity: '',
      description: '',
    });
    setError('');
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      await api.createStockMovement({
        productId: Number(form.productId),
        warehouseId: Number(form.warehouseId),
        stockMovementTypeId: Number(form.stockMovementTypeId),
        quantity: Number(form.quantity),
        description: form.description || null,
      });
      setMessage('Stok hareketi işlendi.');
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Stok Yönetimi</h2>
          <p className="text-sm text-zinc-500">Anlık depo bakiyeleri ve stok giriş/çıkış hareket defteri</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Yeni Stok Hareketi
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

      {/* Yeni Hareket Formu */}
      {showForm && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-zinc-900">Yeni Stok Hareketi Ekle</h3>
            <button onClick={() => setShowForm(false)} className="text-zinc-400 hover:text-zinc-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">Ürün</label>
              <select
                required
                value={form.productId}
                onChange={(e) => setForm({ ...form, productId: e.target.value })}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.productId} value={p.productId}>
                    {p.name} ({p.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">Depo</label>
              <select
                required
                value={form.warehouseId}
                onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              >
                {warehouses.map((w) => (
                  <option key={w.warehouseId} value={w.warehouseId}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">Hareket Tipi</label>
              <select
                required
                value={form.stockMovementTypeId}
                onChange={(e) => setForm({ ...form, stockMovementTypeId: e.target.value })}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              >
                {movementTypes.map((t) => (
                  <option key={t.stockMovementTypeId} value={t.stockMovementTypeId}>
                    {t.name} ({t.isIncoming ? 'Giriş' : 'Çıkış'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">Miktar</label>
              <input
                required
                type="number"
                step="0.01"
                min="0.01"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                placeholder="Örn: 10"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">Açıklama</label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="İsteğe bağlı not"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex gap-2 sm:col-span-2 lg:col-span-5">
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Hareketi İşle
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

      {/* Anlık Stok Bakiyeleri */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
        <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-3.5">
          <h3 className="font-semibold text-zinc-900">Anlık Stok Bakiyeleri</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-100 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-5 py-3">Ürün</th>
                <th className="px-5 py-3">Depo</th>
                <th className="px-5 py-3 text-right">Mevcut Miktar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {balances.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-5 py-6 text-center text-zinc-400">
                    {loading ? 'Yükleniyor...' : 'Stok bakiyesi yok.'}
                  </td>
                </tr>
              ) : (
                balances.map((b) => (
                  <tr key={b.stockBalanceId} className="hover:bg-zinc-50">
                    <td className="px-5 py-3 font-medium text-zinc-900">{b.productName}</td>
                    <td className="px-5 py-3 text-zinc-600">{b.warehouseName}</td>
                    <td className="px-5 py-3 text-right font-semibold text-blue-700">{b.quantity}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stok Hareket Defteri */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
        <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-3.5">
          <h3 className="font-semibold text-zinc-900">Stok Hareket Geçmişi</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-100 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-5 py-3">Yön</th>
                <th className="px-5 py-3">Tip</th>
                <th className="px-5 py-3">Ürün</th>
                <th className="px-5 py-3">Depo</th>
                <th className="px-5 py-3 text-right">Miktar</th>
                <th className="px-5 py-3">Sipariş</th>
                <th className="px-5 py-3">Açıklama</th>
                <th className="px-5 py-3">Tarih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {movements.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-6 text-center text-zinc-400">
                    {loading ? 'Yükleniyor...' : 'Hareket kaydı yok.'}
                  </td>
                </tr>
              ) : (
                movements.map((m) => (
                  <tr key={m.stockMovementId} className="hover:bg-zinc-50">
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          m.isIncoming
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {m.isIncoming ? (
                          <ArrowDownLeft className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        )}
                        {m.isIncoming ? 'Giriş' : 'Çıkış'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-zinc-700">{m.movementTypeName}</td>
                    <td className="px-5 py-3 font-medium text-zinc-900">{m.productName}</td>
                    <td className="px-5 py-3 text-zinc-600">{m.warehouseName}</td>
                    <td
                      className={`px-5 py-3 text-right font-semibold ${
                        m.isIncoming ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {m.isIncoming ? `+${m.quantity}` : `-${m.quantity}`}
                    </td>
                    <td className="px-5 py-3 text-zinc-500">{m.orderId ? `#${m.orderId}` : '-'}</td>
                    <td className="px-5 py-3 text-zinc-500">{m.description || '-'}</td>
                    <td className="px-5 py-3 text-zinc-500">{formatDate(m.createdAt)}</td>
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

