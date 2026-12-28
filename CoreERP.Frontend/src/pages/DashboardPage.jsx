import { useEffect, useState } from 'react';
import { Boxes, ShoppingCart, TrendingUp, Package, RefreshCw } from 'lucide-react';
import { api, formatCurrency } from '../api';

export default function DashboardPage() {
  const [stockSummary, setStockSummary] = useState([]);
  const [salesByAccount, setSalesByAccount] = useState([]);
  const [orderCount, setOrderCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [stock, sales, orders, products] = await Promise.all([
        api.getStockSummary(),
        api.getSalesByAccount(),
        api.getOrders(),
        api.getProducts(),
      ]);
      setStockSummary(stock);
      setSalesByAccount(sales);
      setOrderCount(orders.length);
      setProductCount(products.length);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const totalStockValue = stockSummary.reduce((sum, x) => sum + Number(x.totalValue || 0), 0);
  const totalSales = salesByAccount.reduce((sum, x) => sum + Number(x.totalSales || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Dashboard</h2>
          <p className="text-sm text-zinc-500">Anlık stok, sipariş ve cari ciro özeti (Dapper raporları)</p>
        </div>
        <button
          onClick={loadData}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Yenile
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          API bağlantı hatası: {error}
        </div>
      )}

      {/* Özet Kartlar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Toplam Stok Değeri"
          value={formatCurrency(totalStockValue)}
          icon={Boxes}
          accent="border-t-blue-600"
          iconBg="bg-blue-50 text-blue-600"
        />
        <SummaryCard
          title="Toplam Satış (İptal Hariç)"
          value={formatCurrency(totalSales)}
          icon={TrendingUp}
          accent="border-t-emerald-600"
          iconBg="bg-emerald-50 text-emerald-600"
        />
        <SummaryCard
          title="Sipariş Sayısı"
          value={orderCount}
          icon={ShoppingCart}
          accent="border-t-amber-500"
          iconBg="bg-amber-50 text-amber-600"
        />
        <SummaryCard
          title="Ürün Çeşidi"
          value={productCount}
          icon={Package}
          accent="border-t-zinc-800"
          iconBg="bg-zinc-100 text-zinc-700"
        />
      </div>

      {/* Tablolar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
          <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-3.5">
            <h3 className="font-semibold text-zinc-900">Depo Bazlı Stok Özeti</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-100 text-xs uppercase text-zinc-500">
                <tr>
                  <th className="px-5 py-3">Ürün</th>
                  <th className="px-5 py-3">Depo</th>
                  <th className="px-5 py-3 text-right">Miktar</th>
                  <th className="px-5 py-3 text-right">Toplam Değer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {stockSummary.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-6 text-center text-zinc-400">
                      {loading ? 'Yükleniyor...' : 'Stok kaydı bulunamadı.'}
                    </td>
                  </tr>
                ) : (
                  stockSummary.map((row, idx) => (
                    <tr key={idx} className="hover:bg-zinc-50">
                      <td className="px-5 py-3 font-medium text-zinc-800">
                        {row.productName}
                        <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-500">
                          {row.productCode}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-zinc-600">{row.warehouseName}</td>
                      <td className="px-5 py-3 text-right font-medium text-zinc-700">{row.quantity}</td>
                      <td className="px-5 py-3 text-right font-semibold text-blue-700">
                        {formatCurrency(row.totalValue)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
          <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-3.5">
            <h3 className="font-semibold text-zinc-900">Cari Bazlı Satış Özeti</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-100 text-xs uppercase text-zinc-500">
                <tr>
                  <th className="px-5 py-3">Cari</th>
                  <th className="px-5 py-3 text-right">Sipariş</th>
                  <th className="px-5 py-3 text-right">Toplam Satış</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {salesByAccount.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-5 py-6 text-center text-zinc-400">
                      {loading ? 'Yükleniyor...' : 'Cari kaydı bulunamadı.'}
                    </td>
                  </tr>
                ) : (
                  salesByAccount.map((row) => (
                    <tr key={row.accountId} className="hover:bg-zinc-50">
                      <td className="px-5 py-3 font-medium text-zinc-800">{row.accountName}</td>
                      <td className="px-5 py-3 text-right text-zinc-600">{row.orderCount}</td>
                      <td className="px-5 py-3 text-right font-semibold text-emerald-700">
                        {formatCurrency(row.totalSales)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon, accent, iconBg }) {
  return (
    <div className={`rounded-xl border border-zinc-200 border-t-4 ${accent} bg-white p-5 shadow-xs`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-zinc-500">{title}</p>
        <div className={`rounded-lg p-2 ${iconBg}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-zinc-900">{value}</p>
    </div>
  );
}
