const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request gagal (${response.status})`);
  }
  return data;
}

export function fetchConfig() {
  return request('/api/config');
}

export function fetchLaptops() {
  return request('/api/laptops');
}

export function createLaptopApi(payload) {
  return request('/api/laptops', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateLaptopApi(id, payload) {
  return request(`/api/laptops/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteLaptopApi(id) {
  return request(`/api/laptops/${id}`, {
    method: 'DELETE',
  });
}

export function resetLaptopsApi() {
  return request('/api/laptops/reset', {
    method: 'POST',
  });
}

export function calculateSawApi({ weights, maxBudget }, signal) {
  return request('/api/saw/calculate', {
    method: 'POST',
    body: JSON.stringify({ weights, maxBudget }),
    signal,
  });
}
