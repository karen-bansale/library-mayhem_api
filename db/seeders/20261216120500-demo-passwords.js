'use strict';

const password = require('../../src/security/password');

const DEMO_PASSWORD = 'Aklat-Demo-2026';

module.exports = {
  async up(queryInterface) {
    const passwordHash = await password.hash(DEMO_PASSWORD);
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: passwordHash },
      { password_hash: null }
    );
  },

  async down() {
    // This seeder only fills hashes that were null; existing hashes are preserved.
  },
};
