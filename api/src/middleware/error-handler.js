export function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.status = 404;
  next(error);
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let status = error.status ?? 500;
  let message = status === 500 ? 'Internal server error' : error.message;

  if (error.code === '23505') {
    status = 409;
    message = 'A record with the provided unique value already exists';
  } else if (error.code === '23503' || error.code === '22P02') {
    status = 400;
    message = 'The provided resource reference is invalid';
  } else if (error.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body contains invalid JSON';
  }

  if (status === 500) console.error(error);
  res.status(status).json({ status: 'failed', message });
}
