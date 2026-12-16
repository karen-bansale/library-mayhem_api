const { Answer } = require('../models');

function findByPlayerAndQuestion(playerId, questionId, transaction) {
  return Answer.findOne({ where: { player_id: playerId, question_id: questionId }, transaction });
}

function create(data, transaction) {
  return Answer.create(data, { transaction });
}

function countByPlayer(playerId, transaction) {
  return Answer.count({ where: { player_id: playerId }, transaction });
}

module.exports = { findByPlayerAndQuestion, create, countByPlayer };
