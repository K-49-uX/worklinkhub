const request = require('supertest');
const app = require('../server');
const Organization = require('../models/Organization');
const Payment = require('../models/Payment');
const Plan = require('../models/Plan');
const { connect, closeDatabase, clearDatabase, seedUsers } = require('./setup');
const testPasswords = require('./testCredentials');

let adminToken;

beforeAll(async () => {
  await connect();
});

beforeEach(async () => {
  await clearDatabase();
  await seedUsers();
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@test.com', password: testPasswords.admin });
  adminToken = login.body.token;
  const organization = await Organization.findOne({ name: 'Test Organization' });
  const plan = await Plan.findOne({ name: 'Starter' });
  await Payment.create([
    { organization: organization._id, plan: plan._id, amount: 10, reference: 'REF-ALPHA' },
    { organization: organization._id, plan: plan._id, amount: 20, reference: 'REF-BETA' },
  ]);
});

afterEach(async () => await clearDatabase());
afterAll(async () => await closeDatabase());

describe('GET /api/admin/payments', () => {
  it('searches by payment reference and treats search input literally', async () => {
    const res = await request(app)
      .get('/api/admin/payments?q=REF-ALPHA')
      .set('Authorization', `Bearer ${adminToken}`);
    const literalRegex = await request(app)
      .get('/api/admin/payments?q=REF-%2A')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.map((payment) => payment.reference)).toEqual(['REF-ALPHA']);
    expect(literalRegex.status).toBe(200);
    expect(literalRegex.body.data).toEqual([]);
  });

  it('searches by organization name and keeps pagination metadata', async () => {
    const res = await request(app)
      .get('/api/admin/payments?q=test%20organization&page=1&limit=1')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].organization.name).toBe('Test Organization');
    expect(res.body.total).toBe(2);
    expect(res.body.pages).toBe(2);
  });
});

