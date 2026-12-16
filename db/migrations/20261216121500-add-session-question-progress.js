'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('game_sessions', 'current_position', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('game_sessions', 'question_started_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.sequelize.query(
      `UPDATE game_sessions
       SET current_position = 1,
           question_started_at = COALESCE(started_at, created_at)
       WHERE status = 'RUNNING'`
    );
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('game_sessions', 'question_started_at');
    await queryInterface.removeColumn('game_sessions', 'current_position');
  },
};
