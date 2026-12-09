// TODO: replace with real email provider (SendGrid, SES, etc.)

/**
 * @description Stub email sender that logs the recipient and subject and resolves without sending anything.
 * @param {Object} message - The email to send.
 * @param {string} message.to - Recipient email address.
 * @param {string} message.subject - Subject line.
 * @param {string} message.body - Plain-text body (currently unused by the stub).
 * @returns {Promise<{ sent: boolean, to: string, subject: string }>} Resolves with a receipt for the message.
 */
function sendEmail({ to, subject, body }) {
  console.log('[EMAIL] Sending to:', to, '| Subject:', subject);
  return Promise.resolve({ sent: true, to, subject });
}

module.exports = { sendEmail };
