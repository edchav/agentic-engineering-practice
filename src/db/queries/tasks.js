const { db } = require('../connection');

/**
 * @description Fetches a page of tasks, newest first, optionally filtered by status, project and assignee.
 * @param {Object} [options] - Filters and paging.
 * @param {string} [options.status] - Only return tasks with this status.
 * @param {number} [options.projectId] - Only return tasks in this project.
 * @param {number} [options.assigneeId] - Only return tasks assigned to this user.
 * @param {number} [options.limit=20] - Maximum number of rows to return.
 * @param {number} [options.offset=0] - Number of rows to skip.
 * @returns {Object[]} The task rows.
 */
function findAll({ status, projectId, assigneeId, limit = 20, offset = 0 } = {}) {
  let query = 'SELECT * FROM tasks';
  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }
  if (projectId) {
    conditions.push('project_id = ?');
    params.push(projectId);
  }
  if (assigneeId) {
    conditions.push('assignee_id = ?');
    params.push(assigneeId);
  }
  if (conditions.length) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  return db.prepare(query).all(params);
}

/**
 * @description Fetches a task by id.
 * @param {number|bigint} id - Id of the task.
 * @returns {Object|undefined} The task row, or `undefined` if there is none.
 */
function findById(id) {
  return db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
}

/**
 * @description Inserts a task, leaving `status` to its column default.
 * @param {Object} task - The task to insert.
 * @param {string} task.title - Task title.
 * @param {string|null} task.description - Task description.
 * @param {number|null} task.project_id - Id of the project the task belongs to.
 * @param {number|null} task.assignee_id - Id of the assigned user.
 * @param {string|null} task.due_date - Due date.
 * @returns {number|bigint} Id of the new task.
 */
function insert({ title, description, project_id, assignee_id, due_date }) {
  const result = db.prepare(
    'INSERT INTO tasks (title, description, project_id, assignee_id, due_date) VALUES (?, ?, ?, ?, ?)'
  ).run(title, description, project_id, assignee_id, due_date);
  return result.lastInsertRowid;
}

/**
 * @description Overwrites every editable column of a task.
 * @param {number} id - Id of the task.
 * @param {Object} task - The full set of new column values.
 * @param {string} task.title - Task title.
 * @param {string|null} task.description - Task description.
 * @param {string} task.status - Task status.
 * @param {number|null} task.project_id - Id of the project the task belongs to.
 * @param {number|null} task.assignee_id - Id of the assigned user.
 * @param {string|null} task.due_date - Due date.
 * @param {string|null} task.completed_at - ISO timestamp of completion, or `null` if not completed.
 * @returns {void} Nothing.
 */
function update(id, { title, description, status, project_id, assignee_id, due_date, completed_at }) {
  db.prepare(
    'UPDATE tasks SET title=?, description=?, status=?, project_id=?, assignee_id=?, due_date=?, completed_at=? WHERE id=?'
  ).run(title, description, status, project_id, assignee_id, due_date, completed_at, id);
}

/**
 * @description Deletes a task by id.
 * @param {number} id - Id of the task.
 * @returns {number} The number of rows deleted (0 if the task did not exist).
 */
function remove(id) {
  return db.prepare('DELETE FROM tasks WHERE id = ?').run(id).changes;
}

/**
 * @description Counts a project's tasks grouped by status.
 * @param {number} projectId - Id of the project.
 * @returns {Array<{ status: string, count: number }>} One row per status that has at least one task.
 */
function countByStatusForProject(projectId) {
  return db.prepare(
    'SELECT status, COUNT(*) as count FROM tasks WHERE project_id = ? GROUP BY status'
  ).all(projectId);
}

module.exports = { findAll, findById, insert, update, remove, countByStatusForProject };
