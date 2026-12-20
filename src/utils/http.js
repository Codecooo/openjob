export function respond(res, data, status = 200, message = 'Request completed successfully') {
  return res.status(status).json({ status: 'success', message, data });
}

export function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export function isUuid(value) {
  return typeof value === 'string'
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function addCachingHeader(res) {
  return res.setHeader('X-Data-Source', 'cache');
}

export function addDatabaseHeader(res) {
  return res.setHeader('X-Data-Source', 'database');
}

