const sessionService = require('./session.service');
const playerRepository = require('../repositories/player.repository');
const { conflict } = require('../errors/app-error');
const { constraintOf } = require('../errors/db-errors');
const gameInfo = require('../config/game-info');

async function join(code, nickname, user) {
  const session = await sessionService.findOrFail(code);

  const seat = await playerRepository.findSeat(session.session_id, user.user_id);
  const nicknameOwner = await playerRepository.findBySessionAndNickname(session.session_id, nickname);
  if (nicknameOwner && (!seat || nicknameOwner.player_id !== seat.player_id)) {
    throw conflict('NICKNAME_TAKEN', 'That nickname is already used in this game.');
  }

  if (seat) {
    await playerRepository.markSeen(seat);
    return { session, player: seat, created: false };
  }

  if (session.status === 'CLOSED') {
    throw conflict('SESSION_ENDED', 'This game has ended.');
  }

  if (session.status !== 'LOBBY') {
    throw conflict('SESSION_NOT_JOINABLE', 'This game has already started.');
  }

  const seatsTaken = await playerRepository.countBySession(session.session_id);
  if (seatsTaken >= gameInfo.max_players) {
    throw conflict('SESSION_FULL', 'This game is full.');
  }

  try {
    const player = await playerRepository.create({
      session_id: session.session_id,
      user_id: user.user_id,
      nickname,
    });
    return { session, player, created: true };
  } catch (error) {
    const constraint = constraintOf(error);
    if (constraint === 'uq_player_nickname') {
      throw conflict('NICKNAME_TAKEN', 'That nickname is already used in this game.');
    }
    if (constraint === 'players_session_id_user_id_unique') {
      const existing = await playerRepository.findSeat(session.session_id, user.user_id);
      return { session, player: existing, created: false };
    }
    throw error;
  }
}

async function list(code) {
  const session = await sessionService.findOrFail(code);
  return playerRepository.findBySession(session.session_id);
}

module.exports = { join, list };
