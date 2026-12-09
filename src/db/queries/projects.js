const { db } = require('../connection');

/**
 * @description Fetches all projects, newest first.
 * @returns {Object[]} The project rows.
 */
function findAll() {
  return db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all();
}

/**
 * @description Fetches a project by id.
 * @param {number|bigint} id - Id of the project.
 * @returns {Object|undefined} The project row, or `undefined` if there is none.
 */
function findById(id) {
  return db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
}

/**
 * @description Inserts a project.
 * @param {Object} project - The project to insert.
 * @param {string} project.name - Project name.
 * @param {string|null} project.description - Project description.
 * @param {number|null} project.owner_id - Id of the owning user.
 * @returns {number|bigint} Id of the new project.
 */
function insert({ name, description, owner_id }) {
  const result = db.prepare(
    'INSERT INTO projects (name, description, owner_id) VALUES (?, ?, ?)'
  ).run(name, description, owner_id);
  return result.lastInsertRowid;
}

/**
 * @description Overwrites every editable column of a project.
 * @param {number} id - Id of the project.
 * @param {Object} project - The full set of new column values.
 * @param {string} project.name - Project name.
 * @param {string|null} project.description - Project description.
 * @param {number|null} project.owner_id - Id of the owning user.
 * @returns {void} Nothing.
 */
function update(id, { name, description, owner_id }) {
  db.prepare(
    'UPDATE projects SET name = ?, description = ?, owner_id = ? WHERE id = ?'
  ).run(name, description, owner_id, id);
}

/**
 * @description Deletes a project by id.
 * @param {number} id - Id of the project.
 * @returns {number} The number of rows deleted (0 if the project did not exist).
 */
function remove(id) {
  return db.prepare('DELETE FROM projects WHERE id = ?').run(id).changes;
}

module.exports = { findAll, findById, insert, update, remove };
