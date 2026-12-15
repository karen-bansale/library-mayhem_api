'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const db = queryInterface.sequelize;
    const answeredAt = new Date('2026-10-09T01:05:00Z');

    const [[session]] = await db.query(
      "SELECT session_id, set_id FROM game_sessions WHERE session_code = '418263' LIMIT 1"
    );
    if (!session) {
      throw new Error('Missing session 418263. Run demo-game-sessions first.');
    }

    const [questions] = await db.query(
      'SELECT question_id, correct_choice_id FROM questions WHERE set_id = :setId ORDER BY question_id ASC',
      { replacements: { setId: session.set_id } }
    );
    if (questions.length < 2) {
      throw new Error('Need at least 2 questions. Run demo-questions and demo-choices first.');
    }

    const q1 = questions[0];
    const q2 = questions[1];

    const [q2Choices] = await db.query(
      'SELECT choice_id FROM choices WHERE question_id = :questionId',
      { replacements: { questionId: q2.question_id } }
    );
    const q2Wrong = q2Choices.find((c) => c.choice_id !== q2.correct_choice_id);

    const [players] = await db.query(
      `SELECT p.player_id, u.school_id
       FROM players p
       JOIN users u ON p.user_id = u.user_id
       WHERE p.session_id = :sessionId`,
      { replacements: { sessionId: session.session_id } }
    );
    const bySchoolId = Object.fromEntries(players.map((p) => [p.school_id, p.player_id]));

    const answerRows = [
      {
        player_id: bySchoolId['2099-00002'],
        question_id: q1.question_id,
        submitted_choice_id: q1.correct_choice_id,
        is_correct: true,
        response_time_sec: '2.40',
        stars_earned: 5,
        answered_at: answeredAt,
      },
      {
        player_id: bySchoolId['2099-00002'],
        question_id: q2.question_id,
        submitted_choice_id: q2.correct_choice_id,
        is_correct: true,
        response_time_sec: '6.10',
        stars_earned: 3,
        answered_at: answeredAt,
      },
      {
        player_id: bySchoolId['2099-00003'],
        question_id: q1.question_id,
        submitted_choice_id: q1.correct_choice_id,
        is_correct: true,
        response_time_sec: '5.80',
        stars_earned: 3,
        answered_at: answeredAt,
      },
      {
        player_id: bySchoolId['2099-00003'],
        question_id: q2.question_id,
        submitted_choice_id: q2.correct_choice_id,
        is_correct: true,
        response_time_sec: '1.90',
        stars_earned: 5,
        answered_at: answeredAt,
      },
      {
        player_id: bySchoolId['2099-00004'],
        question_id: q1.question_id,
        submitted_choice_id: q1.correct_choice_id,
        is_correct: true,
        response_time_sec: '7.50',
        stars_earned: 3,
        answered_at: answeredAt,
      },
      {
        player_id: bySchoolId['2099-00004'],
        question_id: q2.question_id,
        submitted_choice_id: q2Wrong ? q2Wrong.choice_id : null,
        is_correct: false,
        response_time_sec: '9.20',
        stars_earned: 0,
        answered_at: answeredAt,
      },
      {
        player_id: bySchoolId['2099-00005'],
        question_id: q1.question_id,
        submitted_choice_id: null,
        is_correct: false,
        response_time_sec: '15.00',
        stars_earned: 0,
        answered_at: answeredAt,
      },
    ].filter((row) => Boolean(row.player_id));

    for (const row of answerRows) {
      const [[existing]] = await db.query(
        'SELECT answer_id FROM answers WHERE player_id = :playerId AND question_id = :questionId LIMIT 1',
        { replacements: { playerId: row.player_id, questionId: row.question_id } }
      );
      if (!existing) {
        await queryInterface.bulkInsert('answers', [row]);
      }
    }
  },

  async down(queryInterface) {
    const db = queryInterface.sequelize;
    const [[session]] = await db.query(
      "SELECT session_id FROM game_sessions WHERE session_code = '418263' LIMIT 1"
    );
    if (!session) return;

    const [players] = await db.query(
      'SELECT player_id FROM players WHERE session_id = :sessionId',
      { replacements: { sessionId: session.session_id } }
    );
    const playerIds = players.map((p) => p.player_id);
    if (playerIds.length > 0) {
      await queryInterface.bulkDelete('answers', { player_id: playerIds });
    }
  },
};