const token = require('../security/token');
const env = require('../config/env');
const userRepository = require('../repositories/user.repository');
const password = require('../security/password');
const { unauthorized, conflict } = require('../errors/app-error');

function buildAuthPayload(user) {
  return {
    token: token.issue(user),
    token_type: 'Bearer',
    expires_in: env.jwt.expiresIn,
    user,
  };
}

async function register(input) {
  const { school_id, full_name, email, password: plainPassword } = input;

  if (await userRepository.findBySchoolId(school_id)) {
    throw conflict('AUTH_SCHOOL_ID_TAKEN', 'School ID is already in use');
  }
  if (await userRepository.findByEmail(email)) {
    throw conflict('AUTH_EMAIL_TAKEN', 'Email is already in use');
  }

  try {
    const passwordHash = await password.hash(plainPassword);

    const createdUser = await userRepository.create({
      school_id,
      username: `user_${school_id}`,
      full_name,
      email,
      password_hash: passwordHash,
      role: 'PLAYER',
    });

    return createdUser;
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      const field = err.errors && err.errors[0] && err.errors[0].path;
      if (field === 'school_id') {
        throw conflict('SCHOOL_ID_TAKEN', 'School ID is already registered');
      }
      if (field === 'email') {
        throw conflict('EMAIL_TAKEN', 'Email is already registered');
      }
      throw conflict('DUPLICATE_ACCOUNT', 'Account already exists');
    }
    throw err;
  }
}

async function login(input) {
  const { school_id, password: plainPassword } = input;

  const user = await userRepository.findForLogin(school_id);
  const hashToCompare = user ? user.password_hash : null;
  const isMatch = await password.matches(plainPassword, hashToCompare);

  if (!user || !isMatch) {
    throw unauthorized('Invalid credentials', 'INVALID_CREDENTIALS');
  }

  return buildAuthPayload(user);
}

async function getCurrentUser(userId) {
  return userRepository.findById(userId);
}

module.exports = {
  register,
  login,
  getCurrentUser,
};
