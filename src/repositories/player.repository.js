const { Player } = require('../models');

function findSeat(sessionId, userId) {
  return Player.findOne({ where: { session_id: sessionId, user_id: userId } });
}

function findBySessionAndNickname(sessionId, nickname) {
  return Player.findOne({
    where: { session_id: sessionId, nickname },
    order: [['player_id', 'ASC']],
  });
}

function findBySession(sessionId) {
  return Player.findAll({
    where: { session_id: sessionId },
    order: [['player_id', 'ASC']],
  });
}

function countBySession(sessionId) {
  return Player.count({ where: { session_id: sessionId } });
}

function create(data) {
  return Player.create(data);
}

function markSeen(player) {
  return player;
}

module.exports = { findSeat, findBySession, findBySessionAndNickname, countBySession, create, markSeen };
