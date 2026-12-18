const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongod;
beforeAll(async () => { mongod = await MongoMemoryServer.create(); await mongoose.connect(mongod.getUri()); });
afterAll(async () => { await mongoose.disconnect(); await mongod.stop(); });

test('validates group creation', async () => {
  const res = await request(app).post('/api/groups').send({ name: '', members: ['Solo'] });
  expect(res.status).toBe(400);
  expect(res.body.details.length).toBeGreaterThan(0);
});

test('full workflow: group -> expense -> balances', async () => {
  const g = (await request(app).post('/api/groups').send({ name: 'Trip', members: ['Ana', 'Ben'] })).body;
  const [ana, ben] = g.members.map((m) => m._id);
  const ex = await request(app).post(`/api/groups/${g._id}/expenses`)
    .send({ description: 'Dinner', amount: 40, paidBy: ana, participants: [ana, ben] });
  expect(ex.status).toBe(201);
  expect(ex.body.amountCents).toBe(4000);
  const { body } = await request(app).get(`/api/groups/${g._id}/balances`);
  expect(body.transfers).toEqual([{ from: ben, to: ana, amountCents: 2000 }]);
});

test('rejects non-member payer, bad ids and unknown groups', async () => {
  const g = (await request(app).post('/api/groups').send({ name: 'Flat', members: ['A', 'B'] })).body;
  const stranger = new mongoose.Types.ObjectId().toString();
  const bad = await request(app).post(`/api/groups/${g._id}/expenses`)
    .send({ description: 'x', amount: 5, paidBy: stranger, participants: [stranger] });
  expect(bad.status).toBe(400);
  expect((await request(app).get('/api/groups/not-an-id')).status).toBe(400);
  expect((await request(app).get(`/api/groups/${stranger}`)).status).toBe(404);
});
