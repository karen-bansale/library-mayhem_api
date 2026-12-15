'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('questions', {
      question_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      set_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'question_sets',
          key: 'set_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      question_text: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      time_limit_seconds: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 15,
      },
      correct_choice_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('now'),
      },
    });

    await queryInterface.addConstraint('questions', {
      fields: ['time_limit_seconds'],
      type: 'check',
      name: 'questions_time_limit_positive_check',
      where: {
        time_limit_seconds: {
          [Sequelize.Op.gt]: 0,
        },
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('questions');
  },
};