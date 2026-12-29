const BASE_URL = '/api';

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem('coreerp_auth');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(auth) {
  if (auth) {
    localStorage.setItem('coreerp_auth', JSON.stringify(auth));
  } else {
    localStorage.removeItem('coreerp_auth');
  }
}

async function request(path, options = {}) {
  const auth = getStoredAuth();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (auth?.token) {
    headers['Authorization'] = `Bearer ${auth.token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const message = typeof data === 'string' && data ? data : `İstek başarısız (${response.status})`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  // Auth
  login: (body) => request('/Auths/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/Auths/register', { method: 'POST', body: JSON.stringify(body) }),

  // Lookups
  getAccountTypes: () => request('/Lookups/GetAccountTypes'),
  getStockMovementTypes: () => request('/Lookups/GetStockMovementTypes'),
  getOrderStatuses: () => request('/Lookups/GetOrderStatuses'),

  // Products
  getProducts: () => request('/Products'),
  createProduct: (body) => request('/Products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct: (id, body) => request(`/Products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteProduct: (id) => request(`/Products/${id}`, { method: 'DELETE' }),

  // Accounts
  getAccounts: () => request('/Accounts'),
  createAccount: (body) => request('/Accounts', { method: 'POST', body: JSON.stringify(body) }),
  updateAccount: (id, body) => request(`/Accounts/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteAccount: (id) => request(`/Accounts/${id}`, { method: 'DELETE' }),

  // Warehouses
  getWarehouses: () => request('/Warehouses'),
  createWarehouse: (body) => request('/Warehouses', { method: 'POST', body: JSON.stringify(body) }),
  updateWarehouse: (id, body) => request(`/Warehouses/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteWarehouse: (id) => request(`/Warehouses/${id}`, { method: 'DELETE' }),

  // Stocks
  getStockBalances: () => request('/Stocks/GetBalances'),
  getStockMovements: () => request('/Stocks/GetMovements'),
  createStockMovement: (body) => request('/Stocks', { method: 'POST', body: JSON.stringify(body) }),

  // Orders
  getOrders: () => request('/Orders'),
  createOrder: (body) => request('/Orders', { method: 'POST', body: JSON.stringify(body) }),
  updateOrderStatus: (id, statusId) => request(`/Orders/${id}/status/${statusId}`, { method: 'PUT' }),

  // Reports (Dapper)
  getStockSummary: () => request('/Reports/stock-summary'),
  getSalesByAccount: () => request('/Reports/sales-by-account'),
};

export const formatCurrency = (value) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value ?? 0);

export const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

