const express = require('express');
const router = express.Router();

const requireUser = require('../middlewares/require-user');
const userController = require('../controllers/user.controller');
const { roleRules } = require('../validators/auth.validator');
const { handleValidation } = require('../controllers/auth.controller');

router.use(requireUser('ADMIN'));

router.get('/', userController.listUsers);

router.patch(
  '/:id/role',
  roleRules,
  handleValidation,
  userController.updateUserRole
);

module.exports = router;
