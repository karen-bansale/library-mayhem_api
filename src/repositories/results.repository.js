'use strict';

const { QueryTypes } = require('sequelize');
const db = require('../models');

const sequelize = db.sequelize;

function parseSince(since) {
  if (since === undefined || since === null || String(since).trim() === '') {
    return null;
  }

  const raw = String(since).trim();
  const parsed = new Date(raw);

  if (Number.isNaN(parsed.getTime())) {
    const err = new Error('Query parameter "since" must be a valid ISO-8601 timestamp.');
    err.status = 400;
    err.code = 'INVALID_SINCE';
    throw err;
  }

  return parsed.toISOString();
}

async function findFinishedGamePlayers(since) {
  const sinceIso = parseSince(since);

  const sql = `
    SELECT
      s.session_code,
      s.started_at,
      s.ended_at,
      u.school_id,
      p.nickname,
      p.score,
      (
        (SELECT COUNT(*) FROM answers a WHERE a.player_id = p.player_id)
        = (SELECT COUNT(*) FROM questions q WHERE q.set_id = s.set_id)
      ) AS completed
    FROM game_sessions s
    JOIN players p ON p.session_id = s.session_id
    JOIN users u ON u.user_id = p.user_id
    WHERE s.status = 'CLOSED'
      AND s.ended_at IS NOT NULL
      AND (
        CAST(:since AS timestamptz) IS NULL
        OR s.ended_at > CAST(:since AS timestamptz)
      )
    ORDER BY s.ended_at DESC, p.score DESC, p.player_id ASC
  `;

  return sequelize.query(sql, {
    type: QueryTypes.SELECT,
    replacements: {
      since: sinceIso,
    },
  });
}

module.exports = {
  findFinishedGamePlayers,
};