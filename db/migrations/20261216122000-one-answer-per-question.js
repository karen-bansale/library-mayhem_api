'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.addConstraint('answers', {
      fields: ['player_id', 'question_id'],
      type: 'unique',
      name: 'answers_player_question_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('answers', 'answers_player_question_unique');
  },
};
