import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { api, formatDate } from '../api';

const emptyForm = { name: '', phone: '', email: '', accountTypeId: '', isActive: true };

export default function AccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [accountTypes, setAccountTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [accountsData, typesData] = await Promise.all([
        api.getAccounts(),
        api.getAccountTypes(),
      ]);
      setAccounts(accountsData);
      setAccountTypes(typesData);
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
    setEditingId(null);
    setForm({
      ...emptyForm,
      accountTypeId: accountTypes[0]?.accountTypeId ? String(accountTypes[0].accountTypeId) : '',
    });
    setError('');
    setShowForm(true);
  }

  function openEdit(account) {
    setEditingId(account.accountId);
    setForm({
      name: account.name,
      phone: account.phone ?? '',
      email: account.email ?? '',
      accountTypeId: String(account.accountTypeId),
      isActive: account.isActive,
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
      phone: form.phone || null,
      email: form.email || null,
      accountTypeId: Number(form.accountTypeId),
    };

    try {
      if (editingId) {
        await api.updateAccount(editingId, { ...payload, isActive: form.isActive });
        setMessage('Cari güncellendi.');
      } else {
        await api.createAccount(payload);
        setMessage('Cari eklendi.');
      }
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(account) {
    if (!window.confirm(`"${account.name}" carisini silmek istediğine emin misin?`)) return;
    setError('');
    setMessage('');
    try {
      await api.deleteAccount(account.accountId);
      setMessage('Cari silindi.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Cariler</h2>
          <p className="text-sm text-zinc-500">Müşteri ve tedarikçi kartlarını yönet</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Yeni Cari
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
              {editingId ? 'Cari Güncelle' : 'Yeni Cari Ekle'}
            </h3>
            <button onClick={() => setShowForm(false)} className="text-zinc-400 hover:text-zinc-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">Cari Adı</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Örn: ABC Teknoloji"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">Cari Tipi</label>
              <select
                required
                value={form.accountTypeId}
                onChange={(e) => setForm({ ...form, accountTypeId: e.target.value })}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              >
                {accountTypes.map((t) => (
                  <option key={t.accountTypeId} value={t.accountTypeId}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">Telefon</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="0555..."
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">E-posta</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="info@firma.com"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-4">
              {editingId && (
                <label className="inline-flex items-center gap-2 text-sm text-zinc-700">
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
                <th className="px-5 py-3">Cari Adı</th>
                <th className="px-5 py-3">Tip</th>
                <th className="px-5 py-3">Telefon</th>
                <th className="px-5 py-3">E-posta</th>
                <th className="px-5 py-3">Durum</th>
                <th className="px-5 py-3">Oluşturulma</th>
                <th className="px-5 py-3 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {accounts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-6 text-center text-zinc-400">
                    {loading ? 'Yükleniyor...' : 'Henüz cari eklenmemiş.'}
                  </td>
                </tr>
              ) : (
                accounts.map((a) => (
                  <tr key={a.accountId} className="hover:bg-zinc-50">
                    <td className="px-5 py-3 text-zinc-500">#{a.accountId}</td>
                    <td className="px-5 py-3 font-medium text-zinc-900">{a.name}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          a.accountTypeId === 1
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {a.accountTypeName}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-zinc-600">{a.phone || '-'}</td>
                    <td className="px-5 py-3 text-zinc-600">{a.email || '-'}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          a.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-500'
                        }`}
                      >
                        {a.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-zinc-500">{formatDate(a.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => openEdit(a)}
                        className="mr-2 rounded-lg p-1.5 text-zinc-500 hover:bg-blue-50 hover:text-blue-600"
                        title="Düzenle"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(a)}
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

