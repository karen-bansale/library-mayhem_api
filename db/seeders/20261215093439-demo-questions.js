'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const db = queryInterface.sequelize;
    const now = new Date('2026-10-09T00:54:00Z');

    const [[set]] = await db.query(
      "SELECT set_id FROM question_sets WHERE title = 'Library Orientation & Dewey Basics' LIMIT 1"
    );
    if (!set) {
      throw new Error('Missing question_set. Run demo-question-sets first.');
    }

    const questions = [
      {
        set_id: set.set_id,
        question_text: 'Which section covers general reference encyclopedias?',
        time_limit_seconds: 15,
        correct_choice_id: null,
        created_at: now,
      },
      {
        set_id: set.set_id,
        question_text: 'What should a player do before leaving the reading area?',
        time_limit_seconds: 15,
        correct_choice_id: null,
        created_at: now,
      },
    ];

    for (const q of questions) {
      const [[existing]] = await db.query(
        'SELECT question_id FROM questions WHERE set_id = :setId AND question_text = :questionText LIMIT 1',
        { replacements: { setId: q.set_id, questionText: q.question_text } }
      );
      if (!existing) {
        await queryInterface.bulkInsert('questions', [q]);
      }
    }
  },

  async down(queryInterface) {
    const db = queryInterface.sequelize;
    const [[set]] = await db.query(
      "SELECT set_id FROM question_sets WHERE title = 'Library Orientation & Dewey Basics' LIMIT 1"
    );
    if (!set) return;

    await queryInterface.bulkDelete('questions', {
      set_id: set.set_id,
      question_text: [
        'Which section covers general reference encyclopedias?',
        'What should a player do before leaving the reading area?',
      ],
    });
  },
};