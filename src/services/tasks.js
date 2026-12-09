const taskQueries = require('../db/queries/tasks');
const projectQueries = require('../db/queries/projects');
const userQueries = require('../db/queries/users');
const tagQueries = require('../db/queries/tags');
const commentQueries = require('../db/queries/comments');
const { VALID_TASK_STATUSES } = require('../utils/constants');
const { httpError } = require('../utils/http-error');
const { paginate } = require('../utils/pagination');
const { isNonEmptyString } = require('../utils/validation');

/**
 * @description Throws if a status is given and is not one of `VALID_TASK_STATUSES`.
 * @param {string} [status] - The status to check; falsy values are accepted.
 * @returns {void} Nothing when the status is valid or absent.
 * @throws {Error} 400 if the status is not a valid task status.
 */
function assertValidStatus(status) {
  if (status && !VALID_TASK_STATUSES.includes(status)) {
    throw httpError(400, `status must be one of: ${VALID_TASK_STATUSES.join(', ')}`);
  }
}

/**
 * @description Lists tasks, newest first, optionally filtered by status, project and assignee, one page at a time.
 * @param {Object} query - The request query string.
 * @param {string} [query.status] - Only return tasks with this status.
 * @param {number|string} [query.project_id] - Only return tasks in this project.
 * @param {number|string} [query.assignee_id] - Only return tasks assigned to this user.
 * @param {number|string} [query.page] - 1-based page number (default 1).
 * @param {number|string} [query.page_size] - Rows per page (default 20, max 100).
 * @returns {Object[]} The task rows for the requested page.
 * @throws {Error} 400 if `status` is not a valid task status.
 */
function listTasks({ status, project_id, assignee_id, page, page_size }) {
  assertValidStatus(status);

  const { limit, offset } = paginate(page, page_size);
  return taskQueries.findAll({
    status: status || undefined,
    projectId: project_id ? parseInt(project_id) : undefined,
    assigneeId: assignee_id ? parseInt(assignee_id) : undefined,
    limit,
    offset
  });
}

/**
 * @description Validates and creates a task.
 * @param {Object} data - The request body.
 * @param {string} data.title - Task title; must be a non-blank string.
 * @param {string} [data.description] - Task description; stored as `null` when omitted.
 * @param {number|string} [data.project_id] - Id of an existing project to put the task in.
 * @param {number|string} [data.assignee_id] - Id of an existing user to assign the task to.
 * @param {string} [data.due_date] - Due date; stored as `null` when omitted.
 * @returns {Object} The created task row.
 * @throws {Error} 400 if `title` is missing or blank, or the project or assignee does not exist.
 */
function createTask({ title, description, project_id, assignee_id, due_date }) {
  if (!title || !isNonEmptyString(title)) throw httpError(400, 'title is required');
  if (project_id && !projectQueries.findById(parseInt(project_id))) {
    throw httpError(400, 'project not found');
  }
  if (assignee_id && !userQueries.findById(parseInt(assignee_id))) {
    throw httpError(400, 'assignee not found');
  }

  const id = taskQueries.insert({
    title,
    description: description || null,
    project_id: project_id ? parseInt(project_id) : null,
    assignee_id: assignee_id ? parseInt(assignee_id) : null,
    due_date: due_date || null
  });
  return taskQueries.findById(id);
}

/**
 * @description Fetches a task with its tags and comments embedded.
 * @param {number} id - Id of the task.
 * @returns {Object} The task row with `tags` and `comments` arrays.
 * @throws {Error} 404 if the task does not exist.
 */
function getTaskById(id) {
  const task = taskQueries.findById(id);
  if (!task) throw httpError(404, 'Task not found');

  task.tags = tagQueries.findByTaskId(id);
  task.comments = commentQueries.findByTaskId(id);
  return task;
}

/**
 * @description Partially updates a task, keeping the existing value of any field left `undefined` and managing `completed_at` from the status transition.
 * @param {number} id - Id of the task.
 * @param {Object} data - The request body.
 * @param {string} [data.title] - New title.
 * @param {string|null} [data.description] - New description.
 * @param {string} [data.status] - New status; one of `VALID_TASK_STATUSES`.
 * @param {number|null} [data.project_id] - New project id; not checked for existence.
 * @param {number|null} [data.assignee_id] - New assignee id; not checked for existence.
 * @param {string|null} [data.due_date] - New due date.
 * @returns {Object} The updated task row.
 * @throws {Error} 404 if the task does not exist; 400 if `status` is not a valid task status.
 */
function updateTask(id, data) {
  const existing = taskQueries.findById(id);
  if (!existing) throw httpError(404, 'Task not found');

  const { title, description, status, project_id, assignee_id, due_date } = data;
  assertValidStatus(status);

  const updatedStatus = status !== undefined ? status : existing.status;
  let completedAt = existing.completed_at;
  if (updatedStatus !== 'completed') {
    completedAt = null;
  } else if (existing.status !== 'completed') {
    completedAt = new Date().toISOString();
  }

  taskQueries.update(id, {
    title: title !== undefined ? title : existing.title,
    description: description !== undefined ? description : existing.description,
    status: updatedStatus,
    project_id: project_id !== undefined ? project_id : existing.project_id,
    assignee_id: assignee_id !== undefined ? assignee_id : existing.assignee_id,
    due_date: due_date !== undefined ? due_date : existing.due_date,
    completed_at: completedAt
  });
  return taskQueries.findById(id);
}

/**
 * @description Deletes a task.
 * @param {number} id - Id of the task.
 * @returns {{ deleted: boolean }} `{ deleted: true }` once the row is removed.
 * @throws {Error} 404 if the task does not exist.
 */
function deleteTask(id) {
  if (taskQueries.remove(id) === 0) throw httpError(404, 'Task not found');
  return { deleted: true };
}

module.exports = { listTasks, createTask, getTaskById, updateTask, deleteTask };
