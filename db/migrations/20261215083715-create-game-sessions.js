'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('game_sessions', {
      session_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      session_code: {
        type: Sequelize.CHAR(6),
        allowNull: false,
        unique: true,
      },
      host_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'user_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      set_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'question_sets',
          key: 'set_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      status: {
        type: Sequelize.STRING(10),
        allowNull: false,
        defaultValue: 'LOBBY',
      },
      shift_timer_seconds: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 300,
      },
      chaos_meter: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('now'),
      },
      started_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      ended_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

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

    await queryInterface.addConstraint('game_sessions', {
      fields: ['shift_timer_seconds'],
      type: 'check',
      name: 'game_sessions_shift_timer_positive_check',
      where: {
        shift_timer_seconds: {
          [Sequelize.Op.gt]: 0,
        },
      },
    });

    await queryInterface.addConstraint('game_sessions', {
      fields: ['chaos_meter'],
      type: 'check',
      name: 'game_sessions_chaos_meter_range_check',
      where: {
        chaos_meter: {
          [Sequelize.Op.between]: [0, 100],
        },
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('game_sessions');
  },
};