const { matchedData } = require('express-validator');
const userService = require('../services/user.service');

function toJson(user) {
  const raw = typeof user.toJSON === 'function' ? user.toJSON() : { ...user };
  const { password_hash, passwordHash, ...safeUser } = raw;
  return safeUser;
}

async function listUsers(req, res) {
  const users = await userService.listUsers();
  res.status(200).json(users.map(toJson));
}

async function updateUserRole(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const { role } = matchedData(req, { locations: ['body'] });
  const user = await userService.updateRole(id, role, req.user);
  res.status(200).json(toJson(user));
}

module.exports = { listUsers, updateUserRole };
