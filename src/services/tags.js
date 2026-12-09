const tagQueries = require('../db/queries/tags');
const taskQueries = require('../db/queries/tasks');
const { httpError } = require('../utils/http-error');
const { isNonEmptyString } = require('../utils/validation');

/**
 * @description Checks whether an error is a SQLite unique-constraint violation.
 * @param {Error} err - The error thrown by a query.
 * @returns {boolean} `true` if the error message mentions `UNIQUE`, otherwise `false`.
 */
function isUniqueViolation(err) {
  return Boolean(err.message && err.message.includes('UNIQUE'));
}

/**
 * @description Lists all tags in alphabetical order.
 * @returns {Object[]} The tag rows.
 */
function listTags() {
  return tagQueries.findAll();
}

/**
 * @description Validates and creates a tag, storing its name trimmed and lowercased.
 * @param {Object} data - The request body.
 * @param {string} data.name - Tag name; must be a non-blank string.
 * @returns {Object} The created tag row.
 * @throws {Error} 400 if `name` is missing or blank; 409 if the tag already exists.
 */
function createTag({ name }) {
  if (!name || !isNonEmptyString(name)) throw httpError(400, 'name is required');

  try {
    const id = tagQueries.insert(name.toLowerCase().trim());
    return tagQueries.findById(id);
  } catch (err) {
    if (isUniqueViolation(err)) throw httpError(409, 'tag already exists');
    throw err;
  }
}

/**
 * @description Applies an existing tag to a task.
 * @param {number} taskId - Id of the task.
 * @param {Object} data - The request body.
 * @param {number|string} data.tag_id - Id of the tag to apply.
 * @returns {{ task_id: number, tag_id: number }} The created task–tag link.
 * @throws {Error} 404 if the task or tag does not exist; 400 if `tag_id` is missing; 409 if the tag is already applied to the task.
 */
function addTagToTask(taskId, { tag_id }) {
  if (!taskQueries.findById(taskId)) throw httpError(404, 'Task not found');
  if (!tag_id) throw httpError(400, 'tag_id is required');
  if (!tagQueries.findById(parseInt(tag_id))) throw httpError(404, 'Tag not found');

  try {
    tagQueries.addToTask(taskId, parseInt(tag_id));
  } catch (err) {
    if (isUniqueViolation(err)) throw httpError(409, 'tag already applied to this task');
    throw err;
  }
  return { task_id: taskId, tag_id: parseInt(tag_id) };
}

/**
 * @description Removes a tag from a task.
 * @param {number} taskId - Id of the task.
 * @param {number} tagId - Id of the tag to remove.
 * @returns {{ deleted: boolean }} `{ deleted: true }` once the link is removed.
 * @throws {Error} 404 if the tag is not applied to the task.
 */
function removeTagFromTask(taskId, tagId) {
  if (tagQueries.removeFromTask(taskId, tagId) === 0) {
    throw httpError(404, 'Tag not applied to this task');
  }
  return { deleted: true };
}

module.exports = { listTags, createTag, addTagToTask, removeTagFromTask };
