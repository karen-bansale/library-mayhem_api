const { body, param } = require('express-validator');

const ALLOWED_ROLES = ['PLAYER', 'HOST', 'ADMIN'];

const registerRules = [
  body('school_id')
    .trim()
    .notEmpty()
    .withMessage('school_id is required')
    .isString()
    .withMessage('school_id must be text')
    .matches(/^[A-Za-z0-9-]+$/)
    .withMessage('school_id format is invalid'),

  body('full_name')
    .trim()
    .notEmpty()
    .withMessage('full_name is required')
    .isString()
    .withMessage('full_name must be text')
    .isLength({ min: 2, max: 120 })
    .withMessage('full_name must be between 2 and 120 characters'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('email is required')
    .isEmail()
    .withMessage('email must be a valid email address')
    .normalizeEmail(),

  body('password')
    .isString()
    .withMessage('password must be text')
    .isLength({ min: 8, max: 72 })
    .withMessage('password must be 8 to 72 characters')
    .matches(/[A-Za-z]/)
    .withMessage('password must contain at least one letter')
    .matches(/\d/)
    .withMessage('password must contain at least one number'),
];

const loginRules = [
  body('school_id')
    .exists({ checkFalsy: true })
    .withMessage('school_id is required')
    .isString()
    .withMessage('school_id must be text')
    .trim(),

  body('password')
    .exists({ checkFalsy: true })
    .withMessage('password is required')
    .isString()
    .withMessage('password must be text'),
];

const roleRules = [
  param('id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('id must be a positive integer')
    .toInt(),

  body('role')
    .trim()
    .notEmpty()
    .withMessage('role is required')
    .isString()
    .withMessage('role must be text')
    .isIn(ALLOWED_ROLES)
    .withMessage(`role must be one of: ${ALLOWED_ROLES.join(', ')}`),
];

module.exports = {
  registerRules,
  loginRules,
  roleRules,
};