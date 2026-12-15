'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const users = [
      {
        school_id: '2099-00001',
        username: 'host_alex',
        password_hash: 'loveyouforever',
        role: 'HOST',
        created_at: now,
      },
      {
        school_id: '2099-00002',
        username: 'player_sam',
        password_hash: 'hashed_demo_password_2',
        role: 'PLAYER',
        created_at: now,
      },
      {
        school_id: '2099-00003',
        username: 'player_jamie',
        password_hash: 'hashed_demo_password_3',
        role: 'PLAYER',
        created_at: now,
      },
      {
        school_id: '2099-00004',
        username: 'player_riley',
        password_hash: 'hashed_demo_password_4',
        role: 'PLAYER',
        created_at: now,
      },
      {
        school_id: '2099-00005',
        username: 'player_quinn',
        password_hash: 'hashed_demo_password_5',
        role: 'PLAYER',
        created_at: now,
      },
      {
        school_id: '2099-00006',
        username: 'player_idle_only',
        password_hash: 'hashed_demo_password_6',
        role: 'PLAYER',
        created_at: now,
      },
    ];

    for (const user of users) {
      const [existing] = await queryInterface.sequelize.query(
        'SELECT user_id FROM users WHERE username = :username LIMIT 1',
        { replacements: { username: user.username } }
      );
      if (existing.length === 0) {
        await queryInterface.bulkInsert('users', [user]);
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', {
      school_id: [
        '2099-00001',
        '2099-00002',
        '2099-00003',
        '2099-00004',
        '2099-00005',
        '2099-00006',
      ],
    });
  },
};
