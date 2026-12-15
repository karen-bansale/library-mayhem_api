'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('question_sets', 'subject', {
      type: Sequelize.STRING(60),
      allowNull: true,
    });
    await queryInterface.addColumn('question_sets', 'is_public', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('question_sets', 'is_public');
    await queryInterface.removeColumn('question_sets', 'subject');
  },
};
