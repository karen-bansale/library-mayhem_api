const { matchedData, validationResult } = require('express-validator');
const authService = require('../services/auth.service');
const { conflict } = require('../errors/app-error');

function toJson(user) {
  if (!user) {
    return null;
  }

  const raw = typeof user.toJSON === 'function' ? user.toJSON() : { ...user };
  const { password_hash, passwordHash, ...safeUser } = raw;

  return safeUser;
}

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: errors.array(),
      },
    });
  }
  return next();
}

function mapConstraintError(err) {
  if (!err) {
    return err;
  }

  const constraintText = [
    err.name,
    err.message,
    err.parent && err.parent.message,
    err.parent && err.parent.constraint,
    ...(Array.isArray(err.errors)
      ? err.errors.flatMap((e) => [e.path, e.message, e.type])
      : []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (
    err.name === 'SequelizeUniqueConstraintError' ||
    err.name === 'SequelizeDatabaseError' ||
    constraintText.includes('unique') ||
    constraintText.includes('duplicate key')
  ) {
    if (constraintText.includes('school_id') || constraintText.includes('schoolid')) {
      return conflict('AUTH_SCHOOL_ID_TAKEN', 'School ID is already in use');
    }
    if (constraintText.includes('email')) {
      return conflict('AUTH_EMAIL_TAKEN', 'Email is already in use');
    }
    return conflict('AUTH_CONFLICT', 'Account already exists');
  }

  return err;
}

async function register(req, res, next) {
  try {
    const payload = matchedData(req, { locations: ['body'] });
    const user = await authService.register(payload);

    return res.status(201).json({
      user: toJson(user),
    });
  } catch (err) {
    return next(mapConstraintError(err));
  }
}

async function login(req, res, next) {
  try {
    const payload = matchedData(req, { locations: ['body'] });
    const result = await authService.login(payload);

    return res.status(200).json({
      token: result.token,
      token_type: result.token_type || 'Bearer',
      expires_in: result.expires_in,
      user: toJson(result.user),
    });
  } catch (err) {
    return next(mapConstraintError(err));
  }
}

async function me(req, res, next) {
  try {
    const userId = req.user && req.user.user_id;
    const user = await authService.getCurrentUser(userId);

    return res.status(200).json({
      user: toJson(user),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  toJson,
  handleValidation,
  mapConstraintError,
  register,
  login,
  me,
};
