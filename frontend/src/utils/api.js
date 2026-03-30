const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export async function apiRequest(path, { method = "GET", token, body, headers = {}, raw = false } = {}) {
  const requestHeaders = {
    ...headers
  };

  if (body !== undefined) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  if (raw) {
    return response;
  }

  const payload = await response.json().catch(() => ({}));

  return {
    ok: response.ok,
    status: response.status,
    payload
  };
}
