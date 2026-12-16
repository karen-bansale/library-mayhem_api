const request = require('supertest');
const app = require('../../src/app');
const { sequelize, User } = require('../../src/models');

function makeUniqueId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function extractToken(body) {
  if (!body || typeof body !== 'object') return '';
  return (
    body.token ||
    body.accessToken ||
    body.access_token ||
    body.jwt ||
    body.data?.token ||
    body.data?.accessToken ||
    body.data?.access_token ||
    body.data?.jwt ||
    ''
  );
}

describe('Question Set HTTP API (tests/api/question-set.api.test.js)', () => {
  let hostOrAdminToken = '';
  let playerToken = '';

  beforeAll(async () => {
    const hostSchoolId = makeUniqueId('HOST');
    const hostPassword = 'Password123!';

    await request(app).post('/api/v1/auth/register').send({
      school_id: hostSchoolId,
      full_name: 'Test Host User',
      email: `${hostSchoolId}@example.edu`,
      password: hostPassword,
    });

    await User.update(
      { role: 'HOST' },
      { where: { school_id: hostSchoolId } }
    );

    const hostLogin = await request(app).post('/api/v1/auth/login').send({
      school_id: hostSchoolId,
      password: hostPassword,
    });
    hostOrAdminToken = extractToken(hostLogin.body);

    const playerSchoolId = makeUniqueId('2026');
    const playerPassword = 'Password123!';
    const regRes = await request(app).post('/api/v1/auth/register').send({
      school_id: playerSchoolId,
      full_name: 'Test Player',
      email: `${playerSchoolId}@example.edu`,
      password: playerPassword,
    });

    playerToken = extractToken(regRes.body);
    if (!playerToken) {
      const playerLogin = await request(app).post('/api/v1/auth/login').send({
        school_id: playerSchoolId,
        password: playerPassword,
      });
      playerToken = extractToken(playerLogin.body);
    }
  }, 30000);

  afterAll(async () => {
    await sequelize.close();
  });

  test('success: creates a question set with unique title', async () => {
    const uniqueTitle = makeUniqueId('QuestionSet');
    const res = await request(app)
      .post('/api/v1/question-sets')
      .set('Authorization', `Bearer ${hostOrAdminToken}`)
      .send({
        title: uniqueTitle,
        description: 'HTTP test question set',
        is_public: false,
      });

    expect([200, 201]).toContain(res.status);
  });

  test('400: rejects invalid payload with error.code', async () => {
    const res = await request(app)
      .post('/api/v1/question-sets')
      .set('Authorization', `Bearer ${hostOrAdminToken}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
    expect(res.body.error.code).toBeDefined();
  });

  test('401: rejects missing token with AUTH_REQUIRED', async () => {
    const res = await request(app)
      .post('/api/v1/question-sets')
      .send({ title: makeUniqueId('UnauthSet') });

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
    expect(res.body.error.code).toBe('AUTH_REQUIRED');
  });

  test('403: rejects PLAYER role with FORBIDDEN', async () => {
    const res = await request(app)
      .post('/api/v1/question-sets')
      .set('Authorization', `Bearer ${playerToken}`)
      .send({ title: makeUniqueId('ForbiddenSet') });

    expect(res.status).toBe(403);
    expect(res.body.error).toBeDefined();
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  test('404: returns error.code for non-existent ID', async () => {
    const nonExistentId = Math.floor(10000000 + Math.random() * 89999999);
    const res = await request(app)
      .get(`/api/v1/question-sets/${nonExistentId}`)
      .set('Authorization', `Bearer ${hostOrAdminToken}`);

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
    expect(res.body.error.code).toBeDefined();
  });
});