const booksService = require('../services/books.service');

const MESSAGES = {
  created: 'Book created',
  updated: 'Book updated',
  deleted: 'Book deleted',
};

async function list(req, res) {
  const books = await booksService.list(req.query);
  res.render('books/list', { books, query: req.query, message: MESSAGES[req.query.msg] });
}

function show(req, res) {
  res.render('books/show', { message: MESSAGES[req.query.msg] });
}

function newForm(req, res) {
  res.render('books/form', { values: {}, errors: {} });
}

function editForm(req, res) {
  res.render('books/form', { values: req.item, errors: {} });
}

async function create(req, res) {
  const book = await booksService.create(req.body);
  res.redirect(303, `/books/${book.id}?msg=created`);
}

async function update(req, res) {
  await booksService.update(req.item.id, req.body);
  res.redirect(303, `/books/${req.item.id}?msg=updated`);
}

async function remove(req, res) {
  await booksService.remove(req.item.id);
  res.redirect(303, '/books?msg=deleted');
}

async function listJson(req, res) {
  res.json(await booksService.list(req.query));
}

function showJson(req, res) {
  res.json(req.item);
}

module.exports = { list, show, newForm, editForm, create, update, remove, listJson, showJson };
