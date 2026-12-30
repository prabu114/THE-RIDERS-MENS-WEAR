import { env } from '../config/environment.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  console.error(`[ERROR] ${req.method} ${req.originalUrl} -> ${status}: ${message}`);
  if (env.nodeEnv === 'development' && err.stack) {
    console.error(err.stack);
  }

  res.status(status).json({
    message,
    ...(env.nodeEnv === 'development' && err.details ? { details: err.details } : {}),
  });
}
