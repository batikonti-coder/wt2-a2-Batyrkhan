const booksService = require('../services/books.service');
const { NotFoundError } = require('../lib/errors');

async function loadItem(req, res, next) {
  const book = await booksService.getById(req.params.id);
  if (!book) {
    throw new NotFoundError(`Book ${req.params.id} not found`);
  }
  req.item = book;
  res.locals.item = book;
  next();
}

module.exports = loadItem;
