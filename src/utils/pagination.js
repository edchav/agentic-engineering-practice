const { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } = require('./constants');

/**
 * @description Converts a 1-based page number and a page size into SQL `LIMIT`/`OFFSET` values.
 * @param {number|string} [page] - 1-based page number, typically from the query string; missing, non-numeric or below-1 values become 1.
 * @param {number|string} [pageSize] - Rows per page, typically from the query string; missing, non-numeric or zero values become `DEFAULT_PAGE_SIZE`, and values above `MAX_PAGE_SIZE` are capped to it.
 * @returns {{ limit: number, offset: number }} The row limit and the number of rows to skip.
 */
function paginate(page, pageSize) {
  const p = Math.max(1, parseInt(page) || 1);
  const ps = Math.min(MAX_PAGE_SIZE, parseInt(pageSize) || DEFAULT_PAGE_SIZE);
  return { limit: ps, offset: (p - 1) * ps };
}

module.exports = { paginate };
