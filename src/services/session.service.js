const { randomInt } = require('node:crypto');
const sessionRepository = require('../repositories/session.repository');
const questionSetRepository = require('../repositories/question-set.repository');
const questionRepository = require('../repositories/question.repository');
const { notFound, forbidden, conflict, badRequest } = require('../errors/app-error');
const { constraintOf } = require('../errors/db-errors');

function randomCode() {
  return String(randomInt(100000, 1000000));
}

async function findOrFail(code) {
  const session = await sessionRepository.findByCode(code);
  if (!session) throw notFound('SESSION_NOT_FOUND', `No session has the code ${code}.`);
  return session;
}

async function create(questionSetId, user) {
  const questionSet = await questionSetRepository.findById(questionSetId);
  if (!questionSet) {
    throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${questionSetId}.`);
  }

  if (questionSet.host_id !== user.user_id && user.role !== 'ADMIN') {
    throw forbidden('This question set belongs to another host.');
  }

  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      return await sessionRepository.create({
        session_code: randomCode(),
        set_id: questionSet.set_id,
        host_id: user.user_id,
        status: 'LOBBY',
        created_at: new Date(),
      });
    } catch (error) {
      if (constraintOf(error) !== 'game_sessions_session_code_key') throw error;
    }
  }

  throw new Error('Could not find a free session code after 5 attempts.');
}

async function changeStatus(code, status, user, requestedPosition) {
  const session = await findOrFail(code);
  if (session.host_id !== user.user_id && user.role !== 'ADMIN') {
    throw forbidden('This session belongs to another host.');
  }

  if (session.status === 'CLOSED') {
    throw conflict('SESSION_CLOSED', 'A closed session cannot change status.');
  }

  const now = new Date();
  const changes = { status };

  if (requestedPosition !== undefined && status !== 'RUNNING') {
    throw badRequest('VALIDATION_FAILED', 'current_position can only be sent while status is RUNNING.');
  }

  if (status === 'RUNNING' && session.status === 'LOBBY') {
    if (requestedPosition !== undefined && requestedPosition !== 1) {
      throw conflict('NOT_NEXT_QUESTION', 'A running session must start at question 1.');
    }

    const questionCount = await questionRepository.countBySetId(session.set_id);
    if (questionCount === 0) {
      throw conflict('NO_QUESTIONS', 'This question set has no questions to run.');
    }

    changes.started_at = now;
    changes.current_position = 1;
    changes.question_started_at = now;
  } else if (status === 'RUNNING' && requestedPosition !== undefined) {
    if (session.status !== 'RUNNING' || !Number.isInteger(session.current_position)) {
      throw conflict('SESSION_NOT_RUNNING', 'Start the session before advancing its questions.');
    }

    const questionCount = await questionRepository.countBySetId(session.set_id);
    if (session.current_position >= questionCount) {
      throw conflict('NO_MORE_QUESTIONS', 'There are no more questions in this set.');
    }
    if (requestedPosition !== session.current_position + 1) {
      throw conflict('NOT_NEXT_QUESTION', `The next question position is ${session.current_position + 1}.`);
    }

    changes.current_position = requestedPosition;
    changes.question_started_at = now;
  }

  if (status === 'CLOSED') changes.ended_at = now;
  return sessionRepository.update(session, changes);
}

module.exports = { create, findOrFail, changeStatus };
