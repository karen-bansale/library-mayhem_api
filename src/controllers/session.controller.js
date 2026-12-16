const { matchedData } = require('express-validator');
const sessionService = require('../services/session.service');
const gameplayService = require('../services/gameplay.service');

function toJson(session) {
  return {
    session_id: session.session_id,
    code: session.session_code,
    question_set_id: session.set_id,
    host_id: session.host_id,
    status: session.status,
    created_at: session.created_at,
    started_at: session.started_at,
    ended_at: session.ended_at,
    current_position: session.current_position,
    question_started_at: session.question_started_at,
  };
}

async function create(req, res) {
  const { question_set_id: questionSetId } = matchedData(req, { locations: ['body'] });
  const session = await sessionService.create(questionSetId, req.user);
  res.status(201).json(toJson(session));
}

async function get(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const session = await sessionService.findOrFail(code);
  res.status(200).json(toJson(session));
}

async function changeStatus(req, res) {
  const { code, status, current_position: currentPosition } = matchedData(req);
  const session = await sessionService.changeStatus(code, status, req.user, currentPosition);
  res.status(200).json(toJson(session));
}

async function getCurrentQuestion(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  res.status(200).json(await gameplayService.getCurrentQuestion(code));
}

async function submitAnswer(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const { question_id: questionId, choice_id: choiceId } = matchedData(req, { locations: ['body'] });
  const answer = await gameplayService.submitAnswer(code, { question_id: questionId, choice_id: choiceId }, req.user);
  res.status(201).json(answer);
}

async function getLeaderboard(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const { limit = 10 } = matchedData(req, { locations: ['query'] });
  const leaderboard = await gameplayService.getLeaderboard(code, limit);
  res.status(200).json({ code, limit, leaderboard });
}

module.exports = { create, get, changeStatus, getCurrentQuestion, submitAnswer, getLeaderboard };
