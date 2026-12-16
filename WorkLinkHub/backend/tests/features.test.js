const request = require('supertest');
const app = require('../server');
const Follow = require('../models/Follow');
const Organization = require('../models/Organization');
const { connect, closeDatabase, clearDatabase, seedUsers, makeToken } = require('./setup');

beforeAll(async () => connect());
afterEach(async () => clearDatabase());
afterAll(async () => closeDatabase());

describe('Additional platform features', () => {
  it('returns follow state for an authenticated resident and remains public without a token', async () => {
    const { resident, orgUser } = await seedUsers();
    const organization = await Organization.findOne({ user: orgUser._id });
    await Follow.create({ resident: resident._id, organization: organization._id });

    const publicResponse = await request(app).get('/api/public/organizations');
    expect(publicResponse.status).toBe(200);
    expect(publicResponse.body[0].isFollowing).toBeUndefined();

    const residentResponse = await request(app)
      .get('/api/public/organizations')
      .set('Authorization', `Bearer ${makeToken(resident)}`);
    expect(residentResponse.status).toBe(200);
    expect(residentResponse.body[0].isFollowing).toBe(true);
  });

  it('lets administrators configure payment instructions for organizations', async () => {
    const { orgUser, admin } = await seedUsers();
    const adminToken = makeToken(admin);

    const updateResponse = await request(app)
      .put('/api/admin/payment-instructions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ method: 'Mobile money', number: '0700000000' });
    expect(updateResponse.status).toBe(200);

    const organizationResponse = await request(app)
      .get('/api/organization/payment-instructions')
      .set('Authorization', `Bearer ${makeToken(orgUser)}`);
    expect(organizationResponse.body).toMatchObject({ method: 'Mobile money', number: '0700000000' });

    const residentResponse = await request(app)
      .put('/api/admin/payment-instructions')
      .set('Authorization', `Bearer ${makeToken(orgUser)}`)
      .send({ method: 'Mobile money', number: '0700000000' });
    expect(residentResponse.status).toBe(403);
  });

  it('only exposes an organization preview to its authenticated organization account', async () => {
    const { orgUser, resident } = await seedUsers();
    const organizationResponse = await request(app)
      .get('/api/organization/preview')
      .set('Authorization', `Bearer ${makeToken(orgUser)}`);
    expect(organizationResponse.status).toBe(200);
    expect(organizationResponse.body.organization.name).toBe('Test Organization');

    const residentResponse = await request(app)
      .get('/api/organization/preview')
      .set('Authorization', `Bearer ${makeToken(resident)}`);
    expect(residentResponse.status).toBe(403);
  });
});
