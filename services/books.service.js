const repository = require('../models/books.repository');
const { ConflictError } = require('../lib/errors');

function toBook(data) {
  return {
    title: data.title.trim(),
    author: data.author.trim(),
    isbn: data.isbn.trim(),
    year: Number(data.year),
    genre: data.genre,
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

function getById(id) {
  return repository.findById(id);
}

async function create(data) {
  const book = toBook(data);
  await checkIsbnIsFree(book.isbn);
  return repository.create(book);
}

async function update(id, data) {
  const book = toBook(data);
  await checkIsbnIsFree(book.isbn, id);
  return repository.update(id, book);
}

function remove(id) {
  return repository.remove(id);
}

module.exports = { list, getById, create, update, remove };