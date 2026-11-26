// Fetch API wrapper: attaches the access token and, on a 401, tries ONE refresh
// with the refresh token before retrying the original request.
const store = {
  get: () => ({
    access: localStorage.getItem('accessToken'),
    refresh: localStorage.getItem('refreshToken'),
  }),
  set: (access, refresh) => {
    localStorage.setItem('accessToken', access);
    localStorage.setItem('refreshToken', refresh);
  },
  clear: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  },
};

// In production set VITE_API_URL (e.g. https://shopeasy-api.onrender.com). In dev the Vite proxy is used.
const BASE = `${import.meta.env.VITE_API_URL || ''}/api`;

let onAuthFailure = () => {};
export const setAuthFailureHandler = (fn) => (onAuthFailure = fn);
export const tokenStore = store;

async function raw(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

async function tryRefresh() {
  const { refresh } = store.get();
  if (!refresh) return false;
  try {
    const data = await raw('/auth/refresh', { method: 'POST', body: { refreshToken: refresh } });
    store.set(data.accessToken, data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

export async function api(path, options = {}) {
  const { access } = store.get();
  try {
    return await raw(path, { ...options, token: access });
  } catch (err) {
    if (err.status === 401 && access && !path.startsWith('/auth/')) {
      if (await tryRefresh()) return raw(path, { ...options, token: store.get().access });
      store.clear();
      onAuthFailure();
    }
    throw err;
  }
}