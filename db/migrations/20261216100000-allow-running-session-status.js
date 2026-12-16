'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeConstraint('game_sessions', 'game_sessions_status_check');
    await queryInterface.addConstraint('game_sessions', {
      fields: ['status'],
      type: 'check',
      name: 'game_sessions_status_check',
      where: {
        status: {
          [Sequelize.Op.in]: ['LOBBY', 'ACTIVE', 'RUNNING', 'CLOSED'],
        },
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint('game_sessions', 'game_sessions_status_check');
    await queryInterface.addConstraint('game_sessions', {
      fields: ['status'],
      type: 'check',
      name: 'game_sessions_status_check',
      where: {
        status: {
          [Sequelize.Op.in]: ['LOBBY', 'ACTIVE', 'CLOSED'],
        },
      },
    });
  },
};
