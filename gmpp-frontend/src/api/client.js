const BASE_URL = process.env.REACT_APP_API_URL || '';

export const getApiBaseUrl = () => BASE_URL;

export const getToken = () => localStorage.getItem('gmpp_token');
export const setToken = (token) => localStorage.setItem('gmpp_token', token);
export const setRefreshToken = (token) => localStorage.setItem('gmpp_refresh', token);
export const getRefreshToken = () => localStorage.getItem('gmpp_refresh');
export const clearTokens = () => {
  localStorage.removeItem('gmpp_token');
  localStorage.removeItem('gmpp_refresh');
  localStorage.removeItem('gmpp_user');
};

async function parseResponse(res) {
  if (res.status === 204) return null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return res.json();
  const text = await res.text();
  return text || null;
}

async function errorMessage(res) {
  let msg = `Erreur ${res.status}`;
  try {
    const body = await parseResponse(res);
    if (typeof body === 'string' && body.trim()) msg = body;
    if (body?.message) msg = body.message;
    if (body?.error) msg = body.error;
    if (body?.errors) msg = Object.values(body.errors).join(', ');
  } catch (_) {}
  return msg;
}

async function refreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  const res = await fetch(`${BASE_URL}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: refresh }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  setToken(data.accessToken);
  setRefreshToken(data.refreshToken);
  return data.accessToken;
}

async function apiFetch(path, options = {}, retry = true) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 401 && retry) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiFetch(path, options, false);
    }

    clearTokens();
    window.location.assign('/');
    throw new Error('Session expiree');
  }

  if (!res.ok) {
    throw new Error(await errorMessage(res));
  }

  return parseResponse(res);
}

export const api = {
  get: (path) => apiFetch(path),
  post: (path, body) => apiFetch(path, { method: 'POST', body: JSON.stringify(body) }),
  postForm: (path, formData) => apiFetch(path, { method: 'POST', body: formData }),
  put: (path, body) => apiFetch(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (path, body) => apiFetch(path, { method: 'PATCH', body: body !== undefined ? JSON.stringify(body) : undefined }),
  delete: (path) => apiFetch(path, { method: 'DELETE' }),
};
