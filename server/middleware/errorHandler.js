// Unknown /api routes get a JSON 404 instead of the React app.
function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Central error handler: turns every thrown error into a JSON response
// with a meaningful status code.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';

  // Translate common Postgres errors into client errors.
  if (err.code === '23505') { status = 409; message = 'That record already exists'; }
  else if (err.code === '23503') { status = 409; message = 'That record is referenced by other data'; }
  else if (err.code === '23514' || err.code === '22P02') { status = 400; message = 'Invalid value submitted'; }
  else if (err.type === 'entity.parse.failed') { status = 400; message = 'Request body must be valid JSON'; }

  if (status >= 500) {
    console.error(err);
    if (process.env.NODE_ENV === 'production') message = 'Internal server error';
  }

  res.status(status).json({ error: message, ...(err.details ? { details: err.details } : {}) });
}

module.exports = { notFound, errorHandler };
