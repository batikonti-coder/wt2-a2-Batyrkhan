const express = require('express');
const booksController = require('../controllers/books.controller');
const calculatorController = require('../controllers/calculator.controller');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const { listSchema } = require('../schemas/books.schema');
const { calculatorSchema } = require('../schemas/calculator.schema');

const router = express.Router();

router.get('/books', validate(listSchema, { source: 'query' }), booksController.listJson);
router.get('/books/:id', loadItem, booksController.showJson);
router.get('/calculate', validate(calculatorSchema, { source: 'query' }), calculatorController.calculateJson);

module.exports = router;
