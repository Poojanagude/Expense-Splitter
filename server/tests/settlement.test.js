const { computeBalances, settle } = require('../src/services/settlement');

test('splits evenly and distributes leftover cents', () => {
  const bal = computeBalances(['a', 'b', 'c'], [{ amountCents: 100, paidBy: 'a', participants: ['a', 'b', 'c'] }]);
  expect(bal.a + bal.b + bal.c).toBe(0);
  expect(bal.a).toBe(66);
});

test('settle produces at most n-1 transfers that zero all balances', () => {
  const bal = { a: 3000, b: -1000, c: -2000 };
  const t = settle(bal);
  expect(t).toHaveLength(2);
  const net = { ...bal };
  t.forEach((x) => { net[x.from] += x.amountCents; net[x.to] -= x.amountCents; });
  expect(Object.values(net).every((v) => v === 0)).toBe(true);
});

test('no transfers when everyone is even', () => {
  expect(settle({ a: 0, b: 0 })).toEqual([]);
});
