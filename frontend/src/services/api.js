const API_BASE = '/api';

async function handleResponse(res) {
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || res.statusText || 'Request failed');
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getCustomers(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${API_BASE}/customers${qs ? `?${qs}` : ''}`).then(handleResponse);
  },

  getCustomer(id) {
    return fetch(`${API_BASE}/customers/${id}`).then(handleResponse);
  },

  createCustomer(data) {
    return fetch(`${API_BASE}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(handleResponse);
  },

  updateCustomer(id, data) {
    return fetch(`${API_BASE}/customers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(handleResponse);
  },

  deleteCustomer(id) {
    return fetch(`${API_BASE}/customers/${id}`, { method: 'DELETE' }).then(handleResponse);
  },

  createAddress(customerId, data) {
    return fetch(`${API_BASE}/customers/${customerId}/addresses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(handleResponse);
  },

  updateAddress(id, data) {
    return fetch(`${API_BASE}/addresses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(handleResponse);
  },

  deleteAddress(id) {
    return fetch(`${API_BASE}/addresses/${id}`, { method: 'DELETE' }).then(handleResponse);
  },
};
