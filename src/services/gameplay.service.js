const { sequelize } = require('../models');
const sessionService = require('./session.service');
const playerRepository = require('../repositories/player.repository');
const questionRepository = require('../repositories/question.repository');
const answerRepository = require('../repositories/answer.repository');
const { forbidden, conflict, badRequest } = require('../errors/app-error');

async function getCurrentQuestion(code) {
  const session = await sessionService.findOrFail(code);
  if (session.status !== 'RUNNING' || !session.current_position) {
    throw conflict('GAME_NOT_RUNNING', 'The game has no current question right now.');
  }

  const question = await questionRepository.findAtPosition(session.set_id, session.current_position);
  if (!question) throw conflict('NO_MORE_QUESTIONS', 'There is no question at the current position.');
  const choices = await questionRepository.findChoices(question.question_id);

  return {
    question: {
      question_id: question.question_id,
      position: session.current_position,
      question_text: question.question_text,
      time_limit_seconds: question.time_limit_seconds,
    },
    choices: choices.map((choice) => ({
      choice_id: choice.choice_id,
      choice_label: choice.choice_label,
      choice_text: choice.choice_text,
    })),
  };
}

function pointsFor(question, isCorrect, elapsedMs) {
  if (!isCorrect) return 0;
  const timeLimitMs = Number(question.time_limit_seconds) * 1000;
  if (!Number.isFinite(timeLimitMs) || timeLimitMs <= 0 || elapsedMs > timeLimitMs) return 0;
  if (elapsedMs <= timeLimitMs / 3) return 5;
  if (elapsedMs <= (timeLimitMs * 2) / 3) return 3;
  return 1;
}

async function submitAnswer(code, { question_id: questionId, choice_id: choiceId }, user) {
  const session = await sessionService.findOrFail(code);

  // Check in contract order: game state, player's seat, current question, choice ownership.
  if (session.status !== 'RUNNING') {
    throw conflict('GAME_NOT_RUNNING', 'Answers are accepted only while the game is RUNNING.');
  }

  const player = await playerRepository.findSeat(session.session_id, user.user_id);
  if (!player) throw forbidden('Join this session before submitting an answer.');

  const question = await questionRepository.findAtPosition(session.set_id, session.current_position);
  if (!question || Number(questionId) !== question.question_id) {
    throw conflict('NOT_CURRENT_QUESTION', 'Answers must be for the current question.');
  }

  const choice = await questionRepository.findChoiceForQuestion(question.question_id, choiceId);
  if (!choice) {
    throw badRequest('CHOICE_NOT_IN_QUESTION', 'The selected choice does not belong to the current question.');
  }

  const now = new Date();
  if (!session.question_started_at) {
    throw conflict('QUESTION_TIMER_NOT_STARTED', 'The current question timer has not started.');
  }
  const elapsedMs = Math.max(0, now.getTime() - new Date(session.question_started_at).getTime());
  const isCorrect = Number(choice.choice_id) === Number(question.correct_choice_id);
  const points = pointsFor(question, isCorrect, elapsedMs);
  const responseTimeSeconds = Number((elapsedMs / 1000).toFixed(2));

  try {
    await sequelize.transaction(async (transaction) => {
      const existing = await answerRepository.findByPlayerAndQuestion(
        player.player_id,
        question.question_id,
        transaction
      );
      if (existing) {
        throw conflict('ANSWER_ALREADY_SUBMITTED', 'You already submitted an answer to this question.');
      }

      await answerRepository.create({
        player_id: player.player_id,
        question_id: question.question_id,
        submitted_choice_id: choice.choice_id,
        is_correct: isCorrect,
        response_time_sec: responseTimeSeconds,
        stars_earned: points,
        answered_at: now,
      }, transaction);

      await player.increment('score', { by: points, transaction });

      const [answerCount, questionCount] = await Promise.all([
        answerRepository.countByPlayer(player.player_id, transaction),
        questionRepository.countBySetId(session.set_id, { transaction }),
      ]);
      if (answerCount >= questionCount) {
        await player.update({ finished_at: now }, { transaction });
      }
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      throw conflict('ANSWER_ALREADY_SUBMITTED', 'You already submitted an answer to this question.');
    }
    throw error;
  }

  const updatedPlayer = await playerRepository.findSeat(session.session_id, user.user_id);
  return {
    question_id: question.question_id,
    choice_id: choice.choice_id,
    is_correct: isCorrect,
    points,
    elapsed_ms: elapsedMs,
    score: updatedPlayer.score,
    completed: updatedPlayer.finished_at !== null,
  };
}

async function getLeaderboard(code, limit = 10) {
  const session = await sessionService.findOrFail(code);
  const players = await playerRepository.findBySession(session.session_id);
  players.sort((a, b) => b.score - a.score || a.nickname.localeCompare(b.nickname));

  return players.slice(0, limit).map((player, index) => ({
    rank: index + 1,
    player_id: player.player_id,
    nickname: player.nickname,
    score: player.score,
    completed: player.finished_at !== null,
  }));
}

module.exports = { getCurrentQuestion, submitAnswer, getLeaderboard, pointsFor };
