import { useState } from 'react';
import { ErrorMsg } from './Status.jsx';

export default function ExpenseForm({ group, onAdd }) {
  const all = group.members.map((m) => m._id);
  const [f, setF] = useState({ description: '', amount: '', paidBy: all[0], participants: all });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const toggle = (id) => setF((p) => ({ ...p, participants: p.participants.includes(id) ? p.participants.filter((x) => x !== id) : [...p.participants, id] }));

  const submit = async (e) => {
    e.preventDefault();
    const problems = [];
    if (!f.description.trim()) problems.push({ message: 'Description is required' });
    if (!(Number(f.amount) > 0)) problems.push({ message: 'Amount must be greater than 0' });
    if (f.participants.length === 0) problems.push({ message: 'Select at least one participant' });
    if (problems.length) return setError({ message: 'Fix the following:', details: problems });
    setBusy(true); setError(null);
    try {
      await onAdd({ ...f, amount: Number(f.amount) });
      setF({ ...f, description: '', amount: '' });
    } catch (err) { setError(err); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit}>
      <label>Description<input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
      <label>Amount<input type="number" step="0.01" min="0" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></label>
      <label>Paid by
        <select value={f.paidBy} onChange={(e) => setF({ ...f, paidBy: e.target.value })}>
          {group.members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
        </select></label>
      <fieldset><legend>Split equally between</legend>
        {group.members.map((m) => (
          <label key={m._id} className="check"><input type="checkbox" checked={f.participants.includes(m._id)} onChange={() => toggle(m._id)} />{m.name}</label>))}
      </fieldset>
      <ErrorMsg error={error} />
      <button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Add expense'}</button>
    </form>
  );
}
