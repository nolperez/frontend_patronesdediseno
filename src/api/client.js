import { getToken } from '../auth/session.js';

const BASE_URL = '/api';

let onUnauthorized = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export async function request(path, options = {}) {
  const { headers, ...rest } = options;
  const token = getToken();

  const response = await fetch(BASE_URL + path, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token && onUnauthorized) {
      onUnauthorized();
    }
    const error = new Error(data?.error || 'Error en la solicitud');
    error.status = response.status;
    throw error;
  }
  return data;
}