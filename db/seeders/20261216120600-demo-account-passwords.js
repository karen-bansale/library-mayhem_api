'use strict';

const password = require('../../src/security/password');

const DEMO_PASSWORD = 'Aklat-Demo-2026';
const DEMO_SCHOOL_IDS = [
  '2099-00001',
  '2099-00002',
  '2099-00003',
  '2099-00004',
  '2099-00005',
  '2099-00006',
  '2099-0003',
];

module.exports = {
  async up(queryInterface) {
    const passwordHash = await password.hash(DEMO_PASSWORD);
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: passwordHash },
      { school_id: DEMO_SCHOOL_IDS }
    );
  },

  async down() {
    // Demo accounts are restored by the original seeders.
  },
};
