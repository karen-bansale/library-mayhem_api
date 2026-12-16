'use strict';

const password = require('../../src/security/password');

const ADMIN_SCHOOL_ID = '2099-00000';
const DEMO_PASSWORD = 'Aklat-Demo-2026';

module.exports = {
  async up(queryInterface) {
    const [rows] = await queryInterface.sequelize.query(
      'SELECT user_id FROM users WHERE school_id = :schoolId LIMIT 1',
      { replacements: { schoolId: ADMIN_SCHOOL_ID } }
    );

    const passwordHash = await password.hash(DEMO_PASSWORD);

    if (rows.length > 0) {
      await queryInterface.bulkUpdate(
        'users',
        { role: 'ADMIN', password_hash: passwordHash },
        { user_id: rows[0].user_id }
      );
      return;
    }

    await queryInterface.bulkInsert('users', [
      {
        school_id: ADMIN_SCHOOL_ID,
        username: 'demo_admin',
        full_name: 'Demo Administrator',
        email: 'demo.admin@library-mayhem.test',
        password_hash: passwordHash,
        role: 'ADMIN',
        created_at: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', { school_id: ADMIN_SCHOOL_ID });
  },
};
