// All amounts are integer cents. Ids are strings.
function computeBalances(memberIds, expenses) {
  const bal = Object.fromEntries(memberIds.map((id) => [id, 0]));
  for (const e of expenses) {
    const parts = e.participants.map(String);
    const base = Math.floor(e.amountCents / parts.length);
    let extra = e.amountCents - base * parts.length;
    bal[String(e.paidBy)] += e.amountCents;
    for (const p of parts) { bal[p] -= base + (extra-- > 0 ? 1 : 0); }
  }
  return bal; // positive = is owed, negative = owes
}

function settle(balances) {
  const cred = [], debt = [];
  for (const [id, v] of Object.entries(balances)) {
    if (v > 0) cred.push({ id, v }); else if (v < 0) debt.push({ id, v: -v });
  }
  const transfers = [];
  while (cred.length && debt.length) {
    cred.sort((a, b) => b.v - a.v); debt.sort((a, b) => b.v - a.v);
    const c = cred[0], d = debt[0], amt = Math.min(c.v, d.v);
    transfers.push({ from: d.id, to: c.id, amountCents: amt });
    c.v -= amt; d.v -= amt;
    if (!c.v) cred.shift();
    if (!d.v) debt.shift();
  }
  return transfers;
}

module.exports = { computeBalances, settle };
