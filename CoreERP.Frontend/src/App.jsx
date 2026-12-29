import { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Users,
  Warehouse,
  Boxes,
  ShoppingCart,
  Layers,
  LogOut,
} from 'lucide-react';
import { getStoredAuth, setStoredAuth } from './api';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import AccountsPage from './pages/AccountsPage';
import WarehousesPage from './pages/WarehousesPage';
import StocksPage from './pages/StocksPage';
import OrdersPage from './pages/OrdersPage';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Ürünler', icon: Package },
  { id: 'accounts', label: 'Cariler', icon: Users },
  { id: 'warehouses', label: 'Depolar', icon: Warehouse },
  { id: 'stocks', label: 'Stok', icon: Boxes },
  { id: 'orders', label: 'Siparişler', icon: ShoppingCart },
];

export default function App() {
  const [auth, setAuth] = useState(() => getStoredAuth());
  const [activePage, setActivePage] = useState('dashboard');
  const currentItem = menuItems.find((x) => x.id === activePage);

  if (!auth?.token) {
    return <LoginPage onLogin={setAuth} />;
  }

  function handleLogout() {
    setStoredAuth(null);
    setAuth(null);
    setActivePage('dashboard');
  }

  function renderPage() {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'products':
        return <ProductsPage />;
      case 'accounts':
        return <AccountsPage />;
      case 'warehouses':
        return <WarehousesPage />;
      case 'stocks':
        return <StocksPage />;
      case 'orders':
        return <OrdersPage />;
      default:
        return (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center shadow-sm">
            <h2 className="text-lg font-semibold text-zinc-800">{currentItem?.label}</h2>
            <p className="mt-1 text-sm text-zinc-500">Bu sayfayı bir sonraki adımda ekleyeceğiz.</p>
          </div>
        );
    }
  }

  return (
    <div className="flex min-h-screen bg-zinc-100">
      {/* Antrasit Sol Menü */}
      <aside className="flex w-64 shrink-0 flex-col bg-zinc-900 text-zinc-300">
        <div className="flex items-center gap-3 border-b border-zinc-800 px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">CoreERP</h1>
            <p className="text-[11px] text-zinc-400">Yönetim Paneli</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800 px-5 py-4 text-xs text-zinc-500">
          .NET 10 • EF Core • Dapper
        </div>
      </aside>

      {/* Sağ Alan */}
      <div className="flex flex-1 flex-col">
        {/* Üst Çubuk */}
        <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-8 py-4 shadow-xs">
          <span className="text-sm font-semibold text-zinc-800">{currentItem?.label}</span>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-semibold text-zinc-800">{auth.fullName}</p>
              <p className="text-[11px] text-zinc-500">{auth.email}</p>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                auth.roleName === 'Admin'
                  ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                  : 'bg-zinc-100 text-zinc-600 ring-1 ring-zinc-200'
              }`}
            >
              {auth.roleName}
            </span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              Çıkış
            </button>
          </div>
        </header>

        {/* Ana İçerik */}
        <main className="flex-1 p-8">{renderPage()}</main>
      </div>
    </div>
  );
}
