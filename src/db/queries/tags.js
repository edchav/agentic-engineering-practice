const { db } = require('../connection');

/**
 * @description Fetches all tags in alphabetical order.
 * @returns {Object[]} The tag rows.
 */
function findAll() {
  return db.prepare('SELECT * FROM tags ORDER BY name ASC').all();
}

/**
 * @description Fetches a tag by id.
 * @param {number|bigint} id - Id of the tag.
 * @returns {Object|undefined} The tag row, or `undefined` if there is none.
 */
function findById(id) {
  return db.prepare('SELECT * FROM tags WHERE id = ?').get(id);
}

/**
 * @description Fetches the tags applied to a task.
 * @param {number} taskId - Id of the task.
 * @returns {Object[]} The tag rows.
 */
function findByTaskId(taskId) {
  return db.prepare(
    'SELECT t.* FROM tags t JOIN task_tags tt ON tt.tag_id = t.id WHERE tt.task_id = ?'
  ).all(taskId);
}

/**
 * @description Inserts a tag.
 * @param {string} name - Tag name; must be unique.
 * @returns {number|bigint} Id of the new tag.
 */
function insert(name) {
  return db.prepare('INSERT INTO tags (name) VALUES (?)').run(name).lastInsertRowid;
}

/**
 * @description Links a tag to a task.
 * @param {number} taskId - Id of the task.
 * @param {number} tagId - Id of the tag.
 * @returns {void} Nothing.
 */
function addToTask(taskId, tagId) {
  db.prepare('INSERT INTO task_tags (task_id, tag_id) VALUES (?, ?)').run(taskId, tagId);
}

/**
 * @description Unlinks a tag from a task.
 * @param {number} taskId - Id of the task.
 * @param {number} tagId - Id of the tag.
 * @returns {number} The number of links deleted (0 if the tag was not applied).
 */
function removeFromTask(taskId, tagId) {
  return db.prepare(
    'DELETE FROM task_tags WHERE task_id = ? AND tag_id = ?'
  ).run(taskId, tagId).changes;
}

module.exports = { findAll, findById, findByTaskId, insert, addToTask, removeFromTask };
