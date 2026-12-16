const request = require('supertest');
const app = require('../../src/app');
const { sequelize } = require('../../src/models');

describe('Auth API (tests/api/auth.api.test.js)', () => {
  afterAll(async () => {
    await sequelize.close();
  });

  test('registers a new user with unique school_id and email (201)', async () => {
    const uniquePart = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const res = await request(app)
      .post('/api/v1/auth/register') // palitan kung iba ang mount path sa app.js
      .send({
        school_id: `2026-${uniquePart}`,
        full_name: 'Test Student',
        email: `student.${uniquePart}@example.edu`,
        password: 'Password123!',
      });

    if (![200, 201].includes(res.status)) {
      console.log('Register failed response:', res.status, res.body);
    }

    expect([200, 201]).toContain(res.status);
  });

  test('rejects missing login fields with 400 and error.code', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
    expect(res.body.error.code).toBeDefined();
  });

  test('rejects invalid credentials with 401 and INVALID_CREDENTIALS', async () => {
    const uniquePart = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        school_id: `2026-${uniquePart}`,
        password: 'WrongPassword123!',
      });

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });
});