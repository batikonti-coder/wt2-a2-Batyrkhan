function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const status = err.status || 500;
  const isApi = req.originalUrl.startsWith('/api/');

  if (status === 500) {
    console.error(err.stack);
  }
  const name = status === 500 ? 'InternalServerError' : err.name;
  const message = status === 500 ? 'Something went wrong' : err.message;

  if (isApi) {
    return res.status(status).json({ error: name, message, details: err.details });
  }

  if (err.details && res.locals.formView) {
    return res.status(status).render(res.locals.formView, { errors: err.details });
  }

  res.status(status).render('error', { status, message });
}

module.exports = errorHandler;
