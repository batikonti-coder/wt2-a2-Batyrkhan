const repository = require('../models/books.repository');
const openLibrary = require('./open-library.client');
const { ConflictError, NotFoundError, ValidationError } = require('../lib/errors');
function toBook(data) {
  return {
    title: String(data.title).trim(),
    author: String(data.author).trim(),
    isbn: String(data.isbn).trim(),
    year: Number(data.year),
    genre: String(data.genre).trim(),
    copiesTotal: Number(data.copiesTotal),
  };
}

async function checkIsbnIsFree(isbn, exceptId) {
  const books = await repository.findAll();
  const taken = books.some((book) => book.isbn === isbn && book.id !== exceptId);
  if (taken) {
    throw new ConflictError(`A book with ISBN ${isbn} already exists`, {
      isbn: `A book with ISBN ${isbn} already exists`,
    });
  }
}

function list(query) {
  return repository.findAll(query);
}

async function listPage(query) {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 10);
  const { books, total } = await repository.findPage(query, page, limit);
  return { data: books, meta: { page, limit, total } };
}

function getById(id) {
  return repository.findById(id);
}

async function getWithLoans(id) {
  const book = await repository.findByIdWithLoans(id);
  if (!book) {
    throw new NotFoundError(`Book ${id} not found`);
  }
  return book;
}

async function findExternal(isbn, isComplete) {
  try {
    return await openLibrary.findByIsbn(isbn);
  } catch (err) {
    if (isComplete || err.status === 404) return {};
    throw err;
  }
}

async function create(data) {
  const isbn = String(data.isbn).trim();
  await checkIsbnIsFree(isbn);

  const ownTitle = String(data.title || '').trim();
  const ownYear = String(data.year || '').trim();
  const external = await findExternal(isbn, Boolean(ownTitle && ownYear));

  const title = ownTitle || external.title;
  const year = ownYear || external.publishYear;
  const missing = {};
  if (!title) missing.title = 'title is required: Open Library does not know it';
  if (!year) missing.year = 'year is required: Open Library does not know it';
  if (!title || !year) throw new ValidationError(missing);

  const book = toBook({ ...data, isbn, title, year });
  return repository.create({ ...book, coverUrl: external.coverUrl || null });
}

async function update(id, data) {
  const book = toBook(data);
  await checkIsbnIsFree(book.isbn, id);
  return repository.update(id, book);
}

function remove(id) {
  return repository.remove(id);
}

module.exports = { list, listPage, getById, getWithLoans, create, update, remove };