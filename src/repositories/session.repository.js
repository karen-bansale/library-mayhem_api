const { GameSession } = require('../models');

function create(data) {
  return GameSession.create(data);
}

function findByCode(code) {
  return GameSession.findOne({ where: { session_code: code } });
}

function update(session, changes) {
  return session.update(changes);
}

module.exports = { create, findByCode, update };
