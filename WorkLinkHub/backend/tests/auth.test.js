const request = require('supertest');
const app = require('../server');
const { connect, closeDatabase, clearDatabase } = require('./setup');
const testPasswords = require('./testCredentials');

beforeAll(async () => await connect());
afterEach(async () => await clearDatabase());
afterAll(async () => await closeDatabase());

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new resident', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Jane Doe', email: 'jane@test.com', password: testPasswords.resident });
      expect(res.status).toBe(201);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('jane@test.com');
      expect(res.body.user.role).toBe('resident');
    });

    it('should reject duplicate email', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'Jane Doe', email: 'jane@test.com', password: testPasswords.resident });
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Jane Doe', email: 'jane@test.com', password: testPasswords.resident });
      expect(res.status).toBe(409);
      expect(res.body.message).toContain('already exists');
    });

    it('should reject missing fields', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Jane', email: 'jane@test.com' });
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/register-org', () => {
    it('should register a new organization', async () => {
      const res = await request(app)
        .post('/api/auth/register-org')
        .send({
          name: 'Org Admin',
          email: 'orgadmin@test.com',
          password: testPasswords.organization,
          organizationName: 'Test Org',
          description: 'We do good work',
        });
      expect(res.status).toBe(201);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.role).toBe('organization');
      expect(res.body.organization.status).toBe('pending');
    });

    it('should reject duplicate email', async () => {
      await request(app)
        .post('/api/auth/register-org')
        .send({
          name: 'Org Admin',
          email: 'orgadmin@test.com',
          password: testPasswords.organization,
          organizationName: 'Test Org',
        });
      const res = await request(app)
        .post('/api/auth/register-org')
        .send({
          name: 'Org Admin',
          email: 'orgadmin@test.com',
          password: testPasswords.organization,
          organizationName: 'Test Org',
        });
      expect(res.status).toBe(409);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'Jane Doe', email: 'jane@test.com', password: testPasswords.resident });
    });

    it('should login with correct credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
          .send({ identifier: 'jane@test.com', password: testPasswords.resident });
      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('jane@test.com');
    });

    it('should reject wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
          .send({ identifier: 'jane@test.com', password: testPasswords.incorrect });
      expect(res.status).toBe(401);
        expect(res.body.message).toBe('Email/phone or password is not correct.');
    });

    it('should reject non-existent email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
          .send({ identifier: 'none@test.com', password: testPasswords.resident });
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return current user with valid token', async () => {
      const reg = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Jane Doe', email: 'jane@test.com', password: testPasswords.resident });
      const token = reg.body.token;
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe('jane@test.com');
    });

    it('should reject without token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });
  });
});

