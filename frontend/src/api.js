// All requests go through CRA's built-in proxy (localhost:4000)
// In production set REACT_APP_API_URL to your deployed backend URL.
const BASE = process.env.REACT_APP_API_URL || '';

async function request(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${BASE}${path}`, opts);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

// ── Health ────────────────────────────────────────────────
export const health = () => request('GET', '/api/health');

// ── Stats ─────────────────────────────────────────────────
export const getStats = () => request('GET', '/api/stats');

// ── Submissions ───────────────────────────────────────────
export const getSubmissions = ({ search = '', country = '' } = {}) => {
  const q = new URLSearchParams();
  if (search)  q.set('search', search);
  if (country) q.set('country', country);
  const qs = q.toString() ? `?${q}` : '';
  return request('GET', `/api/submissions${qs}`);
};

export const getSubmission = (id) =>
  request('GET', `/api/submissions/${id}`);

export const createSubmission = (body) =>
  request('POST', '/api/submissions', body);

export const deleteSubmission = (id) =>
  request('DELETE', `/api/submissions/${id}`);

export const clearSubmissions = () =>
  request('DELETE', '/api/submissions');

// ── Prompt logs ───────────────────────────────────────────
export const getPromptLogs = () => request('GET', '/api/prompt-logs');

// ── CSV export (triggers browser download) ────────────────
export function exportCSV() {
  window.open(`${BASE}/api/export/csv`, '_blank');
}
