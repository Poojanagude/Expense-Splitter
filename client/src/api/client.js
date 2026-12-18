async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.details = data.details || [];
    throw err;
  }
  return data;
}
const json = (method, body) => ({ method, body: JSON.stringify(body) });

export const api = {
  groups: () => request('/groups'),
  createGroup: (b) => request('/groups', json('POST', b)),
  group: (id) => request(`/groups/${id}`),
  deleteGroup: (id) => request(`/groups/${id}`, { method: 'DELETE' }),
  expenses: (id) => request(`/groups/${id}/expenses`),
  addExpense: (id, b) => request(`/groups/${id}/expenses`, json('POST', b)),
  deleteExpense: (id, eid) => request(`/groups/${id}/expenses/${eid}`, { method: 'DELETE' }),
  balances: (id) => request(`/groups/${id}/balances`),
};
export const money = (cents) => (cents / 100).toLocaleString(undefined, { style: 'currency', currency: 'USD' });
