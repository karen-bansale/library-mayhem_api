'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const columns = await queryInterface.describeTable('users');

    // The current Week 10 schema already has this column, so align it with
    // the nullable 60-character password hash used by the Week 12 model.
    if (columns.password_hash) {
      await queryInterface.changeColumn('users', 'password_hash', {
        type: Sequelize.STRING(60),
        allowNull: true,
      });
      return;
    }

    await queryInterface.addColumn('users', 'password_hash', {
      type: Sequelize.STRING(60),
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    const columns = await queryInterface.describeTable('users');
    if (!columns.password_hash) return;

    // Restore the pre-Week 12 schema, which already included a required hash.
    await queryInterface.bulkUpdate('users', { password_hash: '' }, { password_hash: null });
    await queryInterface.changeColumn('users', 'password_hash', {
      type: Sequelize.STRING(255),
      allowNull: false,
    });
  },
};
