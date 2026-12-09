const userQueries = require('../db/queries/users');
const { sendEmail } = require('./email');
const { httpError } = require('../utils/http-error');
const { validateEmail, isNonEmptyString } = require('../utils/validation');

/**
 * @description Lists all users, newest first.
 * @returns {Object[]} The user rows.
 */
function listUsers() {
  return userQueries.findAll();
}

/**
 * @description Fetches a single user.
 * @param {number} id - Id of the user.
 * @returns {Object} The user row.
 * @throws {Error} 404 if the user does not exist.
 */
function getUserById(id) {
  const user = userQueries.findById(id);
  if (!user) throw httpError(404, 'User not found');
  return user;
}

/**
 * @description Validates and creates a user, then sends them a welcome email.
 * @param {Object} data - The request body.
 * @param {string} data.name - User's name; must be a non-blank string.
 * @param {string} data.email - User's email address; must be valid and unique.
 * @returns {Promise<Object>} Resolves with the created user row.
 * @throws {Error} 400 if `name` or `email` is missing or the email is invalid; 409 if the email already exists.
 */
async function createUser({ name, email }) {
  if (!name || !isNonEmptyString(name)) throw httpError(400, 'name is required');
  if (!email || !isNonEmptyString(email)) throw httpError(400, 'email is required');
  if (!validateEmail(email)) throw httpError(400, 'Invalid email address');

  let id;
  try {
    id = userQueries.insert({ name, email });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE')) {
      throw httpError(409, 'email already exists');
    }
    throw err;
  }
  const user = userQueries.findById(id);

  await sendEmail({
    to: user.email,
    subject: 'Welcome to Taskr!',
    body: `Hi ${user.name}, your account is ready. Start managing your tasks at taskr.io.`
  });

  return user;
}

/**
 * @description Partially updates a user, keeping the existing value of any field left `undefined`.
 * @param {number} id - Id of the user.
 * @param {Object} data - The request body.
 * @param {string} [data.name] - New name.
 * @param {string} [data.email] - New email address; not validated.
 * @returns {Object} The updated user row.
 * @throws {Error} 404 if the user does not exist.
 */
function updateUser(id, data) {
  const existing = userQueries.findById(id);
  if (!existing) throw httpError(404, 'User not found');

  const name = data.name !== undefined ? data.name : existing.name;
  const email = data.email !== undefined ? data.email : existing.email;
  userQueries.update(id, { name, email });
  return userQueries.findById(id);
}

/**
 * @description Deletes a user.
 * @param {number} id - Id of the user.
 * @returns {{ deleted: boolean }} `{ deleted: true }` once the row is removed.
 * @throws {Error} 404 if the user does not exist.
 */
function deleteUser(id) {
  if (userQueries.remove(id) === 0) throw httpError(404, 'User not found');
  return { deleted: true };
}

module.exports = { listUsers, getUserById, createUser, updateUser, deleteUser };
