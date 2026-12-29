import { useState } from 'react';
import {
  Layers,
  LogIn,
  UserPlus,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  Database,
  BarChart3,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { api, setStoredAuth } from '../api';

export default function LoginPage({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (mode === 'register') {
        await api.register({ fullName, email, password });
        setMessage('Kayıt başarılı! Şimdi giriş yapabilirsin.');
        setMode('login');
        setPassword('');
      } else {
        const authData = await api.login({ email, password });
        setStoredAuth(authData);
        onLogin(authData);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-zinc-50">
      {/* Sol Marka Paneli */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-zinc-950 p-12 text-white lg:flex">
        {/* Hafif mavi ışıma */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/30">
            <Layers className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight">CoreERP</p>
            <p className="text-xs text-zinc-400">Kurumsal Kaynak Planlama</p>
          </div>
        </div>

        {/* Orta İçerik */}
        <div className="relative max-w-md space-y-8">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
              .NET 10 • EF Core • Dapper • React
            </span>
            <h2 className="text-4xl font-bold leading-tight tracking-tight text-white">
              Stok, cari ve sipariş süreçleriniz tek merkezde.
            </h2>
            <p className="text-sm leading-relaxed text-zinc-400">
              4 katmanlı N-Tier mimari, işlem bütünlüğü garantili stok yönetimi ve gerçek zamanlı
              raporlama ile modern ERP deneyimi.
            </p>
          </div>

          <div className="space-y-4">
            <FeatureItem
              icon={Database}
              title="Hibrit Veri Erişimi"
              desc="EF Core Unit of Work transaction'ları ve Dapper ile hızlı SQL raporları."
            />
            <FeatureItem
              icon={ShieldCheck}
              title="Rol Bazlı Güvenlik (JWT)"
              desc="BCrypt şifreleme, Bearer token ve Admin / User yetki kontrolü."
            />
            <FeatureItem
              icon={BarChart3}
              title="Anlık Stok & Raporlama"
              desc="RowVersion eşzamanlılık koruması ve otomatik iptal iade takibi."
            />
          </div>
        </div>

        {/* Alt Bilgi */}
        <div className="relative flex items-center justify-between border-t border-zinc-800/80 pt-6 text-xs text-zinc-500">
          <span>© 2026 CoreERP</span>
          <span>v1.0 • Portfolio Edition</span>
        </div>
      </div>

      {/* Sağ Form Paneli */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          {/* Mobil Logo */}
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-zinc-900">CoreERP</h1>
              <p className="text-xs text-zinc-500">Yönetim Paneli</p>
            </div>
          </div>

          {/* Başlık */}
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              {mode === 'login' ? 'Tekrar hoş geldin' : 'Hesap oluştur'}
            </h1>
            <p className="text-sm text-zinc-500">
              {mode === 'login'
                ? 'Devam etmek için e-posta ve şifrenle giriş yap.'
                : 'Yeni kullanıcı kaydı varsayılan olarak User rolüyle açılır.'}
            </p>
          </div>

          {/* Sekme Geçişi */}
          <div className="grid grid-cols-2 rounded-xl bg-zinc-200/70 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setMessage('');
              }}
              className={`rounded-lg py-2 text-sm font-medium transition ${
                mode === 'login'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Giriş Yap
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
                setMessage('');
              }}
              className={`rounded-lg py-2 text-sm font-medium transition ${
                mode === 'register'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Kayıt Ol
            </button>
          </div>

          {/* Mesaj / Hata */}
          {message && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{message}</span>
            </div>
          )}
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700">Ad Soyad</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Örn: İsmail Dündar"
                    className="w-full rounded-xl border border-zinc-300 bg-white py-2.5 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-700">E-posta</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@coreerp.com"
                  className="w-full rounded-xl border border-zinc-300 bg-white py-2.5 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-700">Şifre</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-zinc-300 bg-white py-2.5 pl-10 pr-11 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 transition hover:text-zinc-700"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/30 disabled:opacity-60"
            >
              {mode === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              {loading ? 'İşleniyor...' : mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function FeatureItem({ icon: Icon, title, desc }) {
  return (
    <div className="flex items-start gap-3.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-blue-400">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-sm font-semibold text-white">{title}</p>
        <p className="text-xs leading-relaxed text-zinc-400">{desc}</p>
      </div>
    </div>
  );
}
