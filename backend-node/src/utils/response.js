export function sendError(res, status, message, details = undefined) {
  const payload = { message };
  if (details !== undefined) {
    payload.details = details;
  }
  return res.status(status).json(payload);
}
