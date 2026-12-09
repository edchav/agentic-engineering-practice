const commentQueries = require('../db/queries/comments');
const taskQueries = require('../db/queries/tasks');
const userQueries = require('../db/queries/users');
const { httpError } = require('../utils/http-error');
const { isNonEmptyString } = require('../utils/validation');

/**
 * @description Lists the comments on a task, oldest first.
 * @param {number} taskId - Id of the task whose comments to list.
 * @returns {Object[]} The comment rows, each with the author's `user_name`.
 * @throws {Error} 404 if the task does not exist.
 */
function listComments(taskId) {
  if (!taskQueries.findById(taskId)) throw httpError(404, 'Task not found');
  return commentQueries.findByTaskId(taskId);
}

/**
 * @description Validates and adds a comment to a task.
 * @param {number} taskId - Id of the task to comment on.
 * @param {Object} data - The request body.
 * @param {number|string} data.user_id - Id of the commenting user.
 * @param {string} data.body - Comment text; must be a non-blank string.
 * @returns {Object} The created comment row, with the author's `user_name`.
 * @throws {Error} 404 if the task does not exist; 400 if `body` or `user_id` is missing or the user does not exist.
 */
function addComment(taskId, { user_id, body }) {
  if (!taskQueries.findById(taskId)) throw httpError(404, 'Task not found');
  if (!body || !isNonEmptyString(body)) throw httpError(400, 'body is required');
  if (!user_id) throw httpError(400, 'user_id is required');
  if (!userQueries.findById(parseInt(user_id))) throw httpError(400, 'user not found');

  const id = commentQueries.insert({ task_id: taskId, user_id: parseInt(user_id), body });
  return commentQueries.findById(id);
}

module.exports = { listComments, addComment };
