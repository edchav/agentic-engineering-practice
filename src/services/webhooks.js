/**
 * @description Handles a task-update webhook, which for now only logs the payload.
 * @param {*} payload - The webhook request body.
 * @returns {{ received: boolean }} `{ received: true }` as an acknowledgement.
 */
function handleTaskUpdate(payload) {
  // TODO: process webhook payload
  console.log('[WEBHOOK] Received:', payload);
  return { received: true };
}

module.exports = { handleTaskUpdate };
