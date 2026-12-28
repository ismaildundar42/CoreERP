import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { api, formatCurrency, formatDate } from '../api';

const statusBadgeStyles = {
  1: 'bg-amber-50 text-amber-700', // Beklemede
  2: 'bg-blue-50 text-blue-700', // Onaylandı
  3: 'bg-emerald-50 text-emerald-700', // Tamamlandı
  4: 'bg-red-50 text-red-700', // İptal
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [accountId, setAccountId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [items, setItems] = useState([]);

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [ord, acc, wh, prod, st] = await Promise.all([
        api.getOrders(),
        api.getAccounts(),
        api.getWarehouses(),
        api.getProducts(),
        api.getOrderStatuses(),
      ]);
      setOrders(ord);
      setAccounts(acc);
      setWarehouses(wh);
      setProducts(prod);
      setStatuses(st);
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
    const nextNo = `OR-${orders.length + 1}`;
    setOrderNumber(nextNo);
    setAccountId(accounts[0]?.accountId ? String(accounts[0].accountId) : '');
    setWarehouseId(warehouses[0]?.warehouseId ? String(warehouses[0].warehouseId) : '');
    setItems([
      {
        productId: products[0]?.productId ? String(products[0].productId) : '',
        quantity: '1',
      },
    ]);
    setError('');
    setShowForm(true);
  }

  function addRow() {
    setItems([
      ...items,
      {
        productId: products[0]?.productId ? String(products[0].productId) : '',
        quantity: '1',
      },
    ]);
  }

  function removeRow(index) {
    setItems(items.filter((_, idx) => idx !== index));
  }

  function updateRow(index, field, value) {
    const updated = items.map((row, idx) => (idx === index ? { ...row, [field]: value } : row));
    setItems(updated);
  }

  const estimatedTotal = items.reduce((sum, row) => {
    const prod = products.find((p) => String(p.productId) === String(row.productId));
    return sum + (prod ? prod.unitPrice * Number(row.quantity || 0) : 0);
  }, 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      await api.createOrder({
        orderNumber,
        accountId: Number(accountId),
        warehouseId: Number(warehouseId),
        items: items.map((x) => ({
          productId: Number(x.productId),
          quantity: Number(x.quantity),
        })),
      });
      setMessage('Sipariş oluşturuldu ve stoktan düşüldü.');
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusChange(order, newStatusId) {
    setError('');
    setMessage('');
    if (Number(newStatusId) === 4) {
      const ok = window.confirm(
        `"${order.orderNumber}" siparişini iptal etmek istediğine emin misin? Stoklar depoya geri iade edilecek.`
      );
      if (!ok) return;
    }

    try {
      await api.updateOrderStatus(order.orderId, Number(newStatusId));
      setMessage(
        Number(newStatusId) === 4
          ? 'Sipariş iptal edildi ve stoklar depoya iade edildi.'
          : 'Sipariş durumu güncellendi.'
      );
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Siparişler</h2>
          <p className="text-sm text-zinc-500">
            Sipariş oluştur (otomatik stok düşer) veya durumu güncelle (iptalde stok iade edilir)
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Yeni Sipariş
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

      {/* Yeni Sipariş Formu */}
      {showForm && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-zinc-900">Yeni Sipariş Oluştur</h3>
            <button onClick={() => setShowForm(false)} className="text-zinc-400 hover:text-zinc-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600">Sipariş No</label>
                <input
                  required
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600">Cari</label>
                <select
                  required
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                >
                  {accounts.map((a) => (
                    <option key={a.accountId} value={a.accountId}>
                      {a.name} ({a.accountTypeName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600">Depo</label>
                <select
                  required
                  value={warehouseId}
                  onChange={(e) => setWarehouseId(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                >
                  {warehouses.map((w) => (
                    <option key={w.warehouseId} value={w.warehouseId}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Sipariş Satırları */}
            <div className="space-y-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-zinc-500">Sipariş Satırları</span>
                <button
                  type="button"
                  onClick={addRow}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  + Satır Ekle
                </button>
              </div>

              {items.map((row, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <select
                    required
                    value={row.productId}
                    onChange={(e) => updateRow(idx, 'productId', e.target.value)}
                    className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    {products.map((p) => (
                      <option key={p.productId} value={p.productId}>
                        {p.name} — {formatCurrency(p.unitPrice)}
                      </option>
                    ))}
                  </select>

                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={row.quantity}
                    onChange={(e) => updateRow(idx, 'quantity', e.target.value)}
                    className="w-28 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />

                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      className="rounded-lg p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-600">
                Tahmini Toplam:{' '}
                <span className="text-lg font-bold text-zinc-900">{formatCurrency(estimatedTotal)}</span>
              </p>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Siparişi Oluştur
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50"
                >
                  Vazgeç
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Sipariş Listesi */}
      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-400">
            {loading ? 'Yükleniyor...' : 'Henüz sipariş yok.'}
          </div>
        ) : (
          orders.map((o) => (
            <div key={o.orderId} className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 bg-zinc-50 px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded bg-zinc-900 px-2 py-0.5 text-xs font-semibold text-white">
                    {o.orderNumber}
                  </span>
                  <span className="font-semibold text-zinc-900">{o.accountName}</span>
                  <span className="text-sm text-zinc-500">• {o.warehouseName}</span>
                  <span className="text-xs text-zinc-400">{formatDate(o.createdAt)}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      statusBadgeStyles[o.orderStatusId] ?? 'bg-zinc-100 text-zinc-600'
                    }`}
                  >
                    {o.orderStatusName}
                  </span>

                  <select
                    disabled={o.orderStatusId === 4}
                    value={o.orderStatusId}
                    onChange={(e) => handleStatusChange(o, e.target.value)}
                    className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 disabled:bg-zinc-100 disabled:text-zinc-400"
                  >
                    {statuses.map((s) => (
                      <option key={s.orderStatusId} value={s.orderStatusId}>
                        {s.name}
                      </option>
                    ))}
                  </select>

                  <span className="min-w-28 text-right text-base font-bold text-emerald-700">
                    {formatCurrency(o.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-zinc-100 text-xs uppercase text-zinc-400">
                    <tr>
                      <th className="px-5 py-2">Ürün</th>
                      <th className="px-5 py-2 text-right">Miktar</th>
                      <th className="px-5 py-2 text-right">Birim Fiyat</th>
                      <th className="px-5 py-2 text-right">Satır Toplamı</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {o.items.map((item) => (
                      <tr key={item.orderItemId}>
                        <td className="px-5 py-2.5 font-medium text-zinc-800">{item.productName}</td>
                        <td className="px-5 py-2.5 text-right text-zinc-600">{item.quantity}</td>
                        <td className="px-5 py-2.5 text-right text-zinc-600">
                          {formatCurrency(item.unitPrice)}
                        </td>
                        <td className="px-5 py-2.5 text-right font-semibold text-zinc-900">
                          {formatCurrency(item.lineTotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

