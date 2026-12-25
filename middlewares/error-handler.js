const DB_ERRORS = {
  23505: { status: 409, name: 'Conflict', message: 'This value already exists' },
  23503: { status: 409, name: 'Conflict', message: 'This record is used by other records' },
  23514: { status: 400, name: 'BadRequest', message: 'The data breaks a database rule' },
  '22P02': { status: 400, name: 'BadRequest', message: 'The id or value has a wrong format' },
};

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const dbError = DB_ERRORS[err.code];
  const known = dbError || err;
  const status = known.status || 500;
  const isApi = req.originalUrl.startsWith('/api/');

  if (dbError) {
    console.error(`Database error ${err.code}: ${err.message}`);
  } else if (status === 500) {
    console.error(err.stack);
  }
  const name = status === 500 ? 'InternalServerError' : known.name;
  const message = status === 500 ? 'Something went wrong' : known.message;

  if (isApi) {
    return res.status(status).json({ error: name, message, details: known.details });
  }

  if (known.details && res.locals.formView) {
    return res.status(status).render(res.locals.formView, { errors: known.details });
  }

  res.status(status).render('error', { status, message });
}

module.exports = errorHandler;