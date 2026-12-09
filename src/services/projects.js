const projectQueries = require('../db/queries/projects');
const taskQueries = require('../db/queries/tasks');
const { httpError } = require('../utils/http-error');
const { isNonEmptyString } = require('../utils/validation');

/**
 * @description Counts a project's tasks in total and by status.
 * @param {number} projectId - Id of the project.
 * @returns {{ total: number, active: number, completed: number, archived: number }} The task counts.
 */
function getProjectStats(projectId) {
  const stats = { total: 0, active: 0, completed: 0, archived: 0 };
  for (const row of taskQueries.countByStatusForProject(projectId)) {
    stats[row.status] = row.count;
    stats.total += row.count;
  }
  return stats;
}

/**
 * @description Lists all projects, newest first.
 * @returns {Object[]} The project rows.
 */
function listProjects() {
  return projectQueries.findAll();
}

/**
 * @description Validates and creates a project.
 * @param {Object} data - The request body.
 * @param {string} data.name - Project name; must be a non-blank string.
 * @param {string} [data.description] - Project description; stored as `null` when omitted.
 * @param {number} [data.owner_id] - Id of the owning user; stored as `null` when omitted, and not checked for existence.
 * @returns {Object} The created project row.
 * @throws {Error} 400 if `name` is missing or blank.
 */
function createProject({ name, description, owner_id }) {
  if (!name || !isNonEmptyString(name)) throw httpError(400, 'name is required');

  const id = projectQueries.insert({
    name,
    description: description || null,
    owner_id: owner_id || null
  });
  return projectQueries.findById(id);
}

/**
 * @description Fetches a project together with its task statistics.
 * @param {number} id - Id of the project.
 * @returns {Object} The project row with a `stats` object (`total`, `active`, `completed`, `archived`).
 * @throws {Error} 404 if the project does not exist.
 */
function getProjectById(id) {
  const project = projectQueries.findById(id);
  if (!project) throw httpError(404, 'Project not found');
  return { ...project, stats: getProjectStats(id) };
}

/**
 * @description Partially updates a project, keeping the existing value of any field left `undefined`.
 * @param {number} id - Id of the project.
 * @param {Object} data - The request body.
 * @param {string} [data.name] - New project name.
 * @param {string|null} [data.description] - New description.
 * @param {number|null} [data.owner_id] - New owner id.
 * @returns {Object} The updated project row.
 * @throws {Error} 404 if the project does not exist.
 */
function updateProject(id, data) {
  const existing = projectQueries.findById(id);
  if (!existing) throw httpError(404, 'Project not found');

  projectQueries.update(id, {
    name: data.name !== undefined ? data.name : existing.name,
    description: data.description !== undefined ? data.description : existing.description,
    owner_id: data.owner_id !== undefined ? data.owner_id : existing.owner_id
  });
  return projectQueries.findById(id);
}

/**
 * @description Deletes a project.
 * @param {number} id - Id of the project.
 * @returns {{ deleted: boolean }} `{ deleted: true }` once the row is removed.
 * @throws {Error} 404 if the project does not exist.
 */
function deleteProject(id) {
  if (projectQueries.remove(id) === 0) throw httpError(404, 'Project not found');
  return { deleted: true };
}

module.exports = { listProjects, createProject, getProjectById, updateProject, deleteProject };
