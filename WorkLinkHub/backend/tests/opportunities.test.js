const request = require('supertest');
const app = require('../server');
const { connect, closeDatabase, clearDatabase, seedUsers } = require('./setup');
const testPasswords = require('./testCredentials');

let orgToken;

beforeAll(async () => {
  await connect();
});

beforeEach(async () => {
  await clearDatabase();
  await seedUsers();
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'org@test.com', password: testPasswords.organization });
  orgToken = loginRes.body.token;
});

afterEach(async () => await clearDatabase());
afterAll(async () => await closeDatabase());

describe('Opportunities API', () => {
  describe('GET /api/opportunities', () => {
    it('should return empty list initially', async () => {
      const res = await request(app)
        .get('/api/opportunities')
        .set('Authorization', `Bearer ${orgToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
      expect(res.body.page).toBe(1);
    });

    it('should create and list an opportunity', async () => {
      const created = await request(app)
        .post('/api/opportunities')
        .set('Authorization', `Bearer ${orgToken}`)
        .send({
          title: 'Community Garden Helper',
          category: 'volunteer',
          description: 'Help care for the community garden.',
          howToApply: 'Visit our office.',
          requirements: ['Interest in gardening'],
        });
      expect(created.status).toBe(201);

      const listRes = await request(app)
        .get('/api/opportunities')
        .set('Authorization', `Bearer ${orgToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.length).toBe(1);
      expect(listRes.body.data[0].title).toBe('Community Garden Helper');
    });

    it('should filter by category', async () => {
      await request(app)
        .post('/api/opportunities')
        .set('Authorization', `Bearer ${orgToken}`)
        .send({
          title: 'Math Tutor',
          category: 'training',
          description: 'Tutor students in math.',
          howToApply: 'Contact us.',
        });

      const res = await request(app)
        .get('/api/opportunities?category=training')
        .set('Authorization', `Bearer ${orgToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.every((o) => o.category === 'training')).toBe(true);
    });
  });

  describe('POST /api/opportunities', () => {
    it('should create an opportunity', async () => {
      const res = await request(app)
        .post('/api/opportunities')
        .set('Authorization', `Bearer ${orgToken}`)
        .send({
          title: 'Food Distribution Volunteer',
          category: 'volunteer',
          description: 'Help distribute food to families.',
          howToApply: 'Sign up at the community center.',
          requirements: ['Available on weekends'],
        });
      expect(res.status).toBe(201);
      expect(res.body.title).toBe('Food Distribution Volunteer');
      expect(res.body.category).toBe('volunteer');
    });

    it('should reject missing required fields', async () => {
      const res = await request(app)
        .post('/api/opportunities')
        .set('Authorization', `Bearer ${orgToken}`)
        .send({ title: 'Incomplete' });
      expect(res.status).toBe(400);
    });

    it('should reject invalid category', async () => {
      const res = await request(app)
        .post('/api/opportunities')
        .set('Authorization', `Bearer ${orgToken}`)
        .send({
          title: 'Bad Category',
          category: 'invalid',
          description: 'Test',
          howToApply: 'Apply',
        });
      expect(res.status).toBe(400);
    });

    it('should reject non-organization users', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'resident@test.com', password: testPasswords.resident });
      const residentToken = loginRes.body.token;
      const res = await request(app)
        .post('/api/opportunities')
        .set('Authorization', `Bearer ${residentToken}`)
        .send({
          title: 'Should Fail',
          category: 'job',
          description: 'Test',
          howToApply: 'Apply',
        });
      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/opportunities/:id', () => {
    it('should return a single opportunity', async () => {
      const created = await request(app)
        .post('/api/opportunities')
        .set('Authorization', `Bearer ${orgToken}`)
        .send({
          title: 'Single Opp',
          category: 'job',
          description: 'A single opportunity.',
          howToApply: 'Apply here.',
        });
      const res = await request(app)
        .get(`/api/opportunities/${created.body._id}`)
        .set('Authorization', `Bearer ${orgToken}`);
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Single Opp');
    });

    it('should return 404 for non-existent ID', async () => {
      const res = await request(app)
        .get('/api/opportunities/000000000000000000000000')
        .set('Authorization', `Bearer ${orgToken}`);
      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/opportunities/:id', () => {
    it('should update an opportunity', async () => {
      const created = await request(app)
        .post('/api/opportunities')
        .set('Authorization', `Bearer ${orgToken}`)
        .send({
          title: 'Old Title',
          category: 'job',
          description: 'Old description.',
          howToApply: 'Old apply.',
        });
      const res = await request(app)
        .put(`/api/opportunities/${created.body._id}`)
        .set('Authorization', `Bearer ${orgToken}`)
        .send({ title: 'New Title', description: 'New description.' });
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('New Title');
    });
  });

  describe('PATCH /api/opportunities/:id/status', () => {
    it('should change opportunity status', async () => {
      const created = await request(app)
        .post('/api/opportunities')
        .set('Authorization', `Bearer ${orgToken}`)
        .send({
          title: 'Status Test',
          category: 'job',
          description: 'Test.',
          howToApply: 'Apply.',
        });
      const res = await request(app)
        .patch(`/api/opportunities/${created.body._id}/status`)
        .set('Authorization', `Bearer ${orgToken}`)
        .send({ status: 'closed' });
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('closed');
    });

    it('should reject invalid status', async () => {
      const created = await request(app)
        .post('/api/opportunities')
        .set('Authorization', `Bearer ${orgToken}`)
        .send({
          title: 'Status Test',
          category: 'job',
          description: 'Test.',
          howToApply: 'Apply.',
        });
      const res = await request(app)
        .patch(`/api/opportunities/${created.body._id}/status`)
        .set('Authorization', `Bearer ${orgToken}`)
        .send({ status: 'invalid' });
      expect(res.status).toBe(400);
    });
  });

  describe('DELETE /api/opportunities/:id', () => {
    it('should delete an opportunity', async () => {
      const created = await request(app)
        .post('/api/opportunities')
        .set('Authorization', `Bearer ${orgToken}`)
        .send({
          title: 'To Delete',
          category: 'job',
          description: 'Test.',
          howToApply: 'Apply.',
        });
      const res = await request(app)
        .delete(`/api/opportunities/${created.body._id}`)
        .set('Authorization', `Bearer ${orgToken}`);
      expect(res.status).toBe(200);

      const listRes = await request(app)
        .get('/api/opportunities')
        .set('Authorization', `Bearer ${orgToken}`);
      expect(listRes.body.data.length).toBe(0);
    });
  });
});

