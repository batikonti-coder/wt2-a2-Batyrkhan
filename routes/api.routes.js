const express = require('express');
const booksController = require('../controllers/books.controller');
const calculatorController = require('../controllers/calculator.controller');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const { bookSchema, apiListSchema } = require('../schemas/books.schema');
const { calculatorSchema } = require('../schemas/calculator.schema');

const router = express.Router();

router.get('/books', validate(apiListSchema, { source: 'query' }), booksController.listJson);
router.post('/books', validate(bookSchema), booksController.createJson);
router.get('/books/:id', booksController.showJson);
router.put('/books/:id', loadItem, validate(bookSchema), booksController.updateJson);
router.delete('/books/:id', loadItem, booksController.removeJson);

router.get('/calculate', validate(calculatorSchema, { source: 'query' }), calculatorController.calculateJson);

module.exports = router;