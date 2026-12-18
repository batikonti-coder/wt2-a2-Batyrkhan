const crypto = require('crypto');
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

function compare(a, b) {
  if (typeof a === 'string') return a.localeCompare(b);
  return a - b;
}

async function list(query) {
  let books = await repository.findAll();

  if (query.q) {
    const text = query.q.trim().toLowerCase();
    books = books.filter((book) =>
      book.title.toLowerCase().includes(text) || book.author.toLowerCase().includes(text));
  }

  if (query.genre) {
    books = books.filter((book) => book.genre === query.genre);
  }

  if (query.sort) {
    const direction = query.order === 'desc' ? -1 : 1;
    books.sort((a, b) => compare(a[query.sort], b[query.sort]) * direction);
  }

  return books;
}

function getById(id) {
  return repository.findById(id);
}

async function create(data) {
  const book = toBook(data);
  await checkIsbnIsFree(book.isbn);
  const now = new Date().toISOString();
  return repository.create({ id: crypto.randomUUID(), ...book, createdAt: now, updatedAt: now });
}

async function update(id, data) {
  const book = toBook(data);
  await checkIsbnIsFree(book.isbn, id);
  return repository.update(id, { ...book, updatedAt: new Date().toISOString() });
}

function remove(id) {
  return repository.remove(id);
}

module.exports = { list, getById, create, update, remove };
