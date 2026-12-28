const express = require('express');
const booksController = require('../controllers/books.controller');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const { bookSchema, listSchema } = require('../schemas/books.schema');

const router = express.Router();

const checkBook = validate(bookSchema, { view: 'books/form' });

router.get('/', validate(listSchema, { source: 'query' }), booksController.list);
router.get('/new', booksController.newForm); // must be before /:id
router.post('/', checkBook, booksController.create);
router.get('/:id', loadItem, booksController.show);
router.get('/:id/edit', loadItem, booksController.editForm);
router.post('/:id', loadItem, checkBook, booksController.update);
router.post('/:id/delete', loadItem, booksController.remove);

module.exports = router;
