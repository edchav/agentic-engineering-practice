const { db } = require('../connection');

/**
 * @description Fetches a comment by id, joined with its author's name.
 * @param {number|bigint} id - Id of the comment.
 * @returns {Object|undefined} The comment row with `user_name`, or `undefined` if there is none.
 */
function findById(id) {
  return db.prepare(
    'SELECT c.*, u.name as user_name FROM comments c JOIN users u ON u.id = c.user_id WHERE c.id = ?'
  ).get(id);
}

/**
 * @description Fetches the comments on a task, oldest first, each joined with its author's name.
 * @param {number} taskId - Id of the task.
 * @returns {Object[]} The comment rows, each with `user_name`.
 */
function findByTaskId(taskId) {
  return db.prepare(
    'SELECT c.*, u.name as user_name FROM comments c JOIN users u ON u.id = c.user_id WHERE c.task_id = ? ORDER BY c.created_at ASC'
  ).all(taskId);
}

/**
 * @description Inserts a comment.
 * @param {Object} comment - The comment to insert.
 * @param {number} comment.task_id - Id of the task being commented on.
 * @param {number} comment.user_id - Id of the commenting user.
 * @param {string} comment.body - Comment text.
 * @returns {number|bigint} Id of the new comment.
 */
function insert({ task_id, user_id, body }) {
  const result = db.prepare(
    'INSERT INTO comments (task_id, user_id, body) VALUES (?, ?, ?)'
  ).run(task_id, user_id, body);
  return result.lastInsertRowid;
}

module.exports = { findById, findByTaskId, insert };
