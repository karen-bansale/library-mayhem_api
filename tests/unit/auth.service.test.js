const authService = require('../../src/services/auth.service');
const userRepository = require('../../src/repositories/user.repository');
const password = require('../../src/security/password');

afterEach(() => {
  jest.restoreAllMocks();
});

test('unknown school ID and wrong password return the same login error', async () => {
  jest
    .spyOn(userRepository, 'findForLogin')
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({
      user_id: 1,
      school_id: '2099-00002',
      password_hash: 'fake-hash',
      role: 'PLAYER',
    });

  jest.spyOn(password, 'matches').mockResolvedValue(false);

  const unknownIdError = await authService
    .login({ school_id: 'not-found', password: 'WrongPass123' })
    .catch((error) => error);

  const wrongPasswordError = await authService
    .login({ school_id: '2099-00002', password: 'WrongPass123' })
    .catch((error) => error);

  expect(unknownIdError).toMatchObject({
    status: 401,
    code: 'INVALID_CREDENTIALS',
    message: 'Invalid credentials',
  });

  expect(wrongPasswordError).toMatchObject({
    status: 401,
    code: 'INVALID_CREDENTIALS',
    message: 'Invalid credentials',
  });

  expect([unknownIdError.status, unknownIdError.code, unknownIdError.message])
    .toEqual([wrongPasswordError.status, wrongPasswordError.code, wrongPasswordError.message]);
});