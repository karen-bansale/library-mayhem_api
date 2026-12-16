const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const { registerRules, loginRules } = require('../validators/auth.validator');
const currentUser = require('../middlewares/current-user');
const requireUser = require('../middlewares/require-user');

router.post(
  '/register',
  registerRules,
  authController.handleValidation,
  authController.register
);

router.post(
  '/login',
  loginRules,
  authController.handleValidation,
  authController.login
);

router.get(
  '/me',
  currentUser,
  requireUser(),
  authController.me
);

module.exports = router;
