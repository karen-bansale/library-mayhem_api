'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const db = queryInterface.sequelize;

    const [[host]] = await db.query(
      "SELECT user_id FROM users WHERE school_id = '2099-00001' LIMIT 1"
    );
    const [[set]] = await db.query(
      "SELECT set_id FROM question_sets WHERE title = 'Library Orientation & Dewey Basics' LIMIT 1"
    );
    if (!host || !set) {
      throw new Error('Missing host or question_set. Run earlier seeders first.');
    }

    const sessions = [
      {
        session_code: '418263',
        host_id: host.user_id,
        set_id: set.set_id,
        status: 'CLOSED',
        shift_timer_seconds: 300,
        chaos_meter: 20,
        created_at: new Date('2026-10-09T00:55:00Z'),
        started_at: new Date('2026-10-09T01:00:00Z'),
        ended_at: new Date('2026-10-09T01:12:00Z'),
      },
    ];

    for (const s of sessions) {
      const [[existing]] = await db.query(
        'SELECT session_id FROM game_sessions WHERE session_code = :sessionCode LIMIT 1',
        { replacements: { sessionCode: s.session_code } }
      );
      if (!existing) {
        await queryInterface.bulkInsert('game_sessions', [s]);
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('game_sessions', {
      session_code: ['418263'],
    });
  },
};