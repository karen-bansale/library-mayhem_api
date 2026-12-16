const { Question, Choice } = require('../models');

function countBySetId(setId) {
  return Question.count({ where: { set_id: setId } });
}

function findAtPosition(setId, position, options = {}) {
  return Question.findOne({
    where: { set_id: setId },
    order: [['question_id', 'ASC']],
    offset: position - 1,
    transaction: options.transaction,
  });
}

function findChoices(questionId, options = {}) {
  return Choice.findAll({
    where: { question_id: questionId },
    attributes: ['choice_id', 'choice_label', 'choice_text'],
    order: [['choice_label', 'ASC']],
    transaction: options.transaction,
  });
}

function findChoiceForQuestion(questionId, choiceId, options = {}) {
  return Choice.findOne({
    where: { question_id: questionId, choice_id: choiceId },
    transaction: options.transaction,
  });
}

module.exports = { countBySetId, findAtPosition, findChoices, findChoiceForQuestion };
