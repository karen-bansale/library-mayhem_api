'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('answers', {
      answer_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      player_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'players',
          key: 'player_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      question_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'questions',
          key: 'question_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      submitted_choice_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'choices',
          key: 'choice_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      is_correct: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      response_time_sec: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },
      stars_earned: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      answered_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('now'),
      },
    });

    await queryInterface.addConstraint('answers', {
      fields: ['response_time_sec'],
      type: 'check',
      name: 'answers_response_time_non_negative_check',
      where: {
        response_time_sec: {
          [Sequelize.Op.gte]: 0,
        },
      },
    });

    await queryInterface.addConstraint('answers', {
      fields: ['stars_earned'],
      type: 'check',
      name: 'answers_stars_earned_valid_check',
      where: {
        stars_earned: {
          [Sequelize.Op.in]: [0, 1, 3, 5],
        },
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('answers');
  },
};