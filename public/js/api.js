let authHeaders = async () => ({});
export const setAuthHeaders = (fn) => { authHeaders = fn; };

export async function api(path, { method = 'GET', body, sdp } = {}) {
  const headers = await authHeaders();
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (sdp !== undefined) headers['Content-Type'] = 'application/sdp';
  const res = await fetch(`/api${path}`, { method, headers, body: sdp ?? (body === undefined ? undefined : JSON.stringify(body)) });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw Object.assign(new Error(err.error || `Permintaan gagal (${res.status})`), { status: res.status });
  }
  if (res.status === 204) return null;
  return res.headers.get('content-type')?.includes('json') ? res.json() : res.text();
}
