const API_BASE = '/api';

async function request(url, options = {}) {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Error del servidor' }));
    throw new Error(error.error || 'Error del servidor');
  }
  return response.json();
}

export const productsApi = {
  getAll: () => request('/products'),
  get: (id) => request(`/products/${id}`),
  create: (data) => request('/products', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/products/${id}`, { method: 'DELETE' }),
};

export const clientsApi = {
  getAll: () => request('/clients'),
  get: (id) => request(`/clients/${id}`),
  create: (data) => request('/clients', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/clients/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/clients/${id}`, { method: 'DELETE' }),
};

export const salesApi = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/sales${qs ? `?${qs}` : ''}`);
  },
  create: (data) => request('/sales', { method: 'POST', body: JSON.stringify(data) }),
  delete: (id) => request(`/sales/${id}`, { method: 'DELETE' }),
};

export const costsApi = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/costs${qs ? `?${qs}` : ''}`);
  },
  create: (data) => request('/costs', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/costs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/costs/${id}`, { method: 'DELETE' }),
};

export const dashboardApi = {
  getSummary: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/dashboard/summary${qs ? `?${qs}` : ''}`);
  },
  getSalesByPeriod: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/dashboard/sales-by-period${qs ? `?${qs}` : ''}`);
  },
  getCostsDistribution: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/dashboard/costs-distribution${qs ? `?${qs}` : ''}`);
  },
  getProfitTrend: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/dashboard/profit-trend${qs ? `?${qs}` : ''}`);
  },
  getTopProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/dashboard/top-products${qs ? `?${qs}` : ''}`);
  },
  getAlerts: () => request('/dashboard/alerts'),
};
