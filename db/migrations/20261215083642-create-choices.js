'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('choices', {
      choice_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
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
      choice_label: {
        type: Sequelize.CHAR(1),
        allowNull: false,
      },
      choice_text: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
    });

    await queryInterface.addConstraint('choices', {
      fields: ['question_id', 'choice_label'],
      type: 'unique',
      name: 'choices_question_id_choice_label_unique',
    });

    await queryInterface.addConstraint('choices', {
      fields: ['choice_label'],
      type: 'check',
      name: 'choices_label_abcd_check',
      where: {
        choice_label: {
          [Sequelize.Op.in]: ['A', 'B', 'C', 'D'],
        },
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('choices');
  },
};