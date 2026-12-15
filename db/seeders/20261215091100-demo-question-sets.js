'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const [hosts] = await queryInterface.sequelize.query(
      "SELECT user_id FROM users WHERE username = 'host_alex' LIMIT 1"
    );

    if (!hosts.length) {
      throw new Error('Missing host_alex user. Run demo-users seeder first.');
    }

    const hostId = hosts[0].user_id;
    const sets = [
      {
        host_id: hostId,
        title: 'Library Orientation & Dewey Basics',
        description: 'Demo question set for Library Mayhem tournament.',
        created_at: now,
      },
      {
        host_id: hostId,
        title: 'Cataloging & Circulation Rules',
        description: 'Secondary set for testing session creation.',
        created_at: now,
      },
    ];

    for (const set of sets) {
      const [existing] = await queryInterface.sequelize.query(
        'SELECT set_id FROM question_sets WHERE title = :title LIMIT 1',
        { replacements: { title: set.title } }
      );
      if (existing.length === 0) {
        await queryInterface.bulkInsert('question_sets', [set]);
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('question_sets', {
      title: [
        'Library Orientation & Dewey Basics',
        'Cataloging & Circulation Rules',
      ],
    });
  },
};