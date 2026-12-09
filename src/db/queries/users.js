const { db } = require('../connection');

/**
 * @description Fetches all users, newest first.
 * @returns {Object[]} The user rows.
 */
function findAll() {
  return db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
}

/**
 * @description Fetches a user by id.
 * @param {number|bigint} id - Id of the user.
 * @returns {Object|undefined} The user row, or `undefined` if there is none.
 */
function findById(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

/**
 * @description Inserts a user.
 * @param {Object} user - The user to insert.
 * @param {string} user.name - User's name.
 * @param {string} user.email - User's email address; must be unique.
 * @returns {number|bigint} Id of the new user.
 */
function insert({ name, email }) {
  const result = db.prepare('INSERT INTO users (name, email) VALUES (?, ?)').run(name, email);
  return result.lastInsertRowid;
}

/**
 * @description Overwrites the name and email of a user.
 * @param {number} id - Id of the user.
 * @param {Object} user - The full set of new column values.
 * @param {string} user.name - User's name.
 * @param {string} user.email - User's email address; must be unique.
 * @returns {void} Nothing.
 */
function update(id, { name, email }) {
  db.prepare('UPDATE users SET name = ?, email = ? WHERE id = ?').run(name, email, id);
}

/**
 * @description Deletes a user by id.
 * @param {number} id - Id of the user.
 * @returns {number} The number of rows deleted (0 if the user did not exist).
 */
function remove(id) {
  return db.prepare('DELETE FROM users WHERE id = ?').run(id).changes;
}

module.exports = { findAll, findById, insert, update, remove };
