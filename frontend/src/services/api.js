const API_BASE = '/api';

/**
 * Handles fetch response: throws on error, returns JSON or null for 204.
 * Normalizes 5xx to a user-friendly message.
 * @param {Response} res
 * @returns {Promise<object|null>}
 */
async function handleResponse(res) {
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const msg = data.error || res.statusText || 'Request failed';
    if (res.status >= 500) {
      throw new Error('Server is temporarily unavailable. Please try again later.');
    }
    throw new Error(msg);
  }
  if (res.status === 204) return null;
  return res.json();
}

/**
 * Wraps fetch to handle network errors with a user-friendly message.
 * @param {string} url
 * @param {RequestInit} [options]
 * @returns {Promise<Response>}
 */
function apiFetch(url, options) {
  return fetch(url, options).catch((err) => {
    if (err.name === 'TypeError' || err.message?.includes('Failed') || err.message?.includes('Network')) {
      throw new Error('Unable to connect to server. Please check that the backend is running.');
    }
    throw err;
  });
}

/** API client for customer and address endpoints. */
export const api = {
  /**
   * @param {object} [params] - page, limit, sortBy, sortOrder, search, city, state, pincode
   * @returns {Promise<{data: object[], pagination: object}>}
   */
  getCustomers(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`${API_BASE}/customers${qs ? `?${qs}` : ''}`).then(handleResponse);
  },

  /** @param {string|number} id */
  getCustomer(id) {
    return apiFetch(`${API_BASE}/customers/${id}`).then(handleResponse);
  },

  /** @param {object} data - first_name, last_name, email, phone */
  createCustomer(data) {
    return apiFetch(`${API_BASE}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(handleResponse);
  },

  /** @param {string|number} id @param {object} data - partial customer */
  updateCustomer(id, data) {
    return apiFetch(`${API_BASE}/customers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(handleResponse);
  },

  deleteCustomer(id) {
    return apiFetch(`${API_BASE}/customers/${id}`, { method: 'DELETE' }).then(handleResponse);
  },

  /** @param {string|number} customerId @param {object} data - street, city, state, pincode, country */
  createAddress(customerId, data) {
    return apiFetch(`${API_BASE}/customers/${customerId}/addresses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(handleResponse);
  },

  /** @param {string|number} id @param {object} data - partial address */
  updateAddress(id, data) {
    return apiFetch(`${API_BASE}/addresses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(handleResponse);
  },

  deleteAddress(id) {
    return apiFetch(`${API_BASE}/addresses/${id}`, { method: 'DELETE' }).then(handleResponse);
  },

  getStats() {
    return apiFetch(`${API_BASE}/stats`).then(handleResponse);
  },
};
