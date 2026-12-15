'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const db = queryInterface.sequelize;

    const [[session]] = await db.query(
      "SELECT session_id, started_at, ended_at FROM game_sessions WHERE session_code = '418263' LIMIT 1"
    );
    if (!session) {
      throw new Error('Missing session 418263. Run demo-game-sessions first.');
    }

    const playersToSeed = [
      {
        schoolId: '2099-00002',
        nickname: 'SamStar',
        score: 8,
        joined_at: session.started_at,
        finished_at: session.ended_at,
      },
      {
        schoolId: '2099-00003',
        nickname: 'JamieAce',
        score: 8,
        joined_at: session.started_at,
        finished_at: session.ended_at,
      },
      {
        schoolId: '2099-00004',
        nickname: 'RileyBook',
        score: 3,
        joined_at: session.started_at,
        finished_at: session.ended_at,
      },
      {
        schoolId: '2099-00005',
        nickname: 'QuinnLeft',
        score: 0,
        joined_at: session.started_at,
        finished_at: null,
      },
    ];

    for (const p of playersToSeed) {
      const [[user]] = await db.query(
        'SELECT user_id FROM users WHERE school_id = :schoolId LIMIT 1',
        { replacements: { schoolId: p.schoolId } }
      );
      if (!user) continue;

      const [[existing]] = await db.query(
        'SELECT player_id FROM players WHERE session_id = :sessionId AND user_id = :userId LIMIT 1',
        { replacements: { sessionId: session.session_id, userId: user.user_id } }
      );

      if (!existing) {
        await queryInterface.bulkInsert('players', [
          {
            session_id: session.session_id,
            user_id: user.user_id,
            nickname: p.nickname,
            score: p.score,
            joined_at: p.joined_at,
            finished_at: p.finished_at,
          },
        ]);
      }
    }
  },

  async down(queryInterface) {
    const db = queryInterface.sequelize;
    const [[session]] = await db.query(
      "SELECT session_id FROM game_sessions WHERE session_code = '418263' LIMIT 1"
    );
    if (!session) return;

    await queryInterface.bulkDelete('players', {
      session_id: session.session_id,
    });
  },
};