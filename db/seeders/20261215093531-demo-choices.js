'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const db = queryInterface.sequelize;

    const choicesByQuestion = [
      {
        questionText: 'Which section covers general reference encyclopedias?',
        choices: [
          { choice_label: 'A', choice_text: 'Reference Section', isCorrect: true },
          { choice_label: 'B', choice_text: 'Periodicals Archive', isCorrect: false },
          { choice_label: 'C', choice_text: 'Audio Visual Room', isCorrect: false },
          { choice_label: 'D', choice_text: 'Reserve Counter', isCorrect: false },
        ],
      },
      {
        questionText: 'What should a player do before leaving the reading area?',
        choices: [
          { choice_label: 'A', choice_text: 'Leave books on the floor', isCorrect: false },
          { choice_label: 'B', choice_text: 'Return or re-shelve properly', isCorrect: true },
          { choice_label: 'C', choice_text: 'Remove call number tags', isCorrect: false },
          { choice_label: 'D', choice_text: 'Skip library log out', isCorrect: false },
        ],
      },
    ];

    for (const group of choicesByQuestion) {
      const [[question]] = await db.query(
        'SELECT question_id FROM questions WHERE question_text = :questionText LIMIT 1',
        { replacements: { questionText: group.questionText } }
      );
      if (!question) {
        throw new Error(`Missing question: ${group.questionText}. Run demo-questions first.`);
      }

      let correctChoiceId = null;

      for (const c of group.choices) {
        let [[choice]] = await db.query(
          'SELECT choice_id FROM choices WHERE question_id = :questionId AND choice_label = :choiceLabel LIMIT 1',
          { replacements: { questionId: question.question_id, choiceLabel: c.choice_label } }
        );

        if (!choice) {
          await queryInterface.bulkInsert('choices', [
            {
              question_id: question.question_id,
              choice_label: c.choice_label,
              choice_text: c.choice_text,
            },
          ]);

          [[choice]] = await db.query(
            'SELECT choice_id FROM choices WHERE question_id = :questionId AND choice_label = :choiceLabel LIMIT 1',
            { replacements: { questionId: question.question_id, choiceLabel: c.choice_label } }
          );
        }

        if (c.isCorrect) {
          correctChoiceId = choice.choice_id;
        }
      }

      if (correctChoiceId !== null) {
        await db.query(
          'UPDATE questions SET correct_choice_id = :correctChoiceId WHERE question_id = :questionId',
          { replacements: { correctChoiceId, questionId: question.question_id } }
        );
      }
    }
  },

  async down(queryInterface) {
    const db = queryInterface.sequelize;
    const [questions] = await db.query(
      `SELECT question_id FROM questions WHERE question_text IN (
        'Which section covers general reference encyclopedias?',
        'What should a player do before leaving the reading area?'
      )`
    );
    const questionIds = questions.map((q) => q.question_id);
    if (questionIds.length > 0) {
      await db.query(
        'UPDATE questions SET correct_choice_id = NULL WHERE question_id IN (:questionIds)',
        { replacements: { questionIds } }
      );
      await queryInterface.bulkDelete('choices', { question_id: questionIds });
    }
  },
};