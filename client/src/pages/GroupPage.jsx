import { useCallback, useEffect, useState } from 'react';
import { api, money } from '../api/client.js';
import { Loading, ErrorMsg } from '../components/Status.jsx';
import ExpenseForm from '../components/ExpenseForm.jsx';

export default function GroupPage({ id, onBack }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      const [group, expenses, balances] = await Promise.all([api.group(id), api.expenses(id), api.balances(id)]);
      setData({ group, expenses, ...balances });
    } catch (e) { setError(e); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  if (error && !data) return <><ErrorMsg error={error} /><button onClick={onBack}>Back</button></>;
  if (!data) return <Loading />;

  const name = (mid) => data.group.members.find((m) => m._id === mid)?.name ?? 'Unknown';
  const act = (fn) => async () => { try { await fn(); setError(null); await load(); } catch (e) { setError(e); } };

  return (
    <>
      <button className="link" onClick={onBack}>All groups</button>
      <h2>{data.group.name}</h2>
      <ErrorMsg error={error} />

      <section>
        <h3>Who owes whom</h3>
        {data.transfers.length === 0
          ? <p className="muted">Everyone is settled up.</p>
          : <ul className="list">{data.transfers.map((t, i) => (
              <li key={i}><strong>{name(t.from)}</strong> pays <strong>{name(t.to)}</strong> <span className="amt">{money(t.amountCents)}</span></li>))}</ul>}
        <ul className="balances">{data.balances.map((b) => (
          <li key={b.memberId}>{b.name}
            <span className={b.balanceCents < 0 ? 'neg' : 'pos'}>{b.balanceCents >= 0 ? 'is owed ' : 'owes '}{money(Math.abs(b.balanceCents))}</span></li>))}</ul>
      </section>

      <section>
        <h3>Add expense</h3>
        <ExpenseForm group={data.group} onAdd={async (body) => { await api.addExpense(id, body); await load(); }} />
      </section>

      <section>
        <h3>Expenses</h3>
        {data.expenses.length === 0 && <p className="muted">No expenses yet. Add the first one above.</p>}
        <ul className="list">{data.expenses.map((e) => (
          <li key={e._id}>
            <span>{e.description} <span className="muted">paid by {name(e.paidBy)}, split {e.participants.length} ways</span></span>
            <span className="amt">{money(e.amountCents)}</span>
            <button className="link danger" onClick={act(() => api.deleteExpense(id, e._id))}>Delete</button>
          </li>))}</ul>
      </section>

      <button className="danger" onClick={() => window.confirm('Delete this group and all its expenses?') && act(async () => { await api.deleteGroup(id); onBack(); })()}>Delete group</button>
    </>
  );
}
