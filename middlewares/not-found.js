const { NotFoundError } = require('../lib/errors');

function notFound(req, res, next) {
  next(new NotFoundError(`Page ${req.originalUrl} not found`));
}

module.exports = notFound;
