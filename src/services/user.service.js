const userRepository = require('../repositories/user.repository');
const { conflict, notFound } = require('../errors/app-error');

function listUsers() {
  return userRepository.findAll();
}

async function updateRole(id, role, actor) {
  if (Number(id) === actor.user_id) {
    throw conflict('SELF_ROLE_CHANGE', 'An admin cannot change their own role.');
  }

  const user = await userRepository.findById(id);
  if (!user) throw notFound('USER_NOT_FOUND', `No user has the id ${id}.`);

  return userRepository.update(user, { role });
}

module.exports = { listUsers, updateRole };
