const express = require('express');
const booksController = require('../controllers/books.controller');
const loansController = require('../controllers/loans.controller');
const externalController = require('../controllers/external.controller');
const calculatorController = require('../controllers/calculator.controller');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const { bookSchema, createBookSchema, isbnSchema, apiListSchema } = require('../schemas/books.schema');const { loanSchema, reportSchema } = require('../schemas/loans.schema');
const { calculatorSchema } = require('../schemas/calculator.schema');

const router = express.Router();

router.get('/books', validate(apiListSchema, { source: 'query' }), booksController.listJson);
router.post('/books', validate(createBookSchema), booksController.createJson);
router.get('/books/:id', booksController.showJson);
router.put('/books/:id', loadItem, validate(bookSchema), booksController.updateJson);
router.delete('/books/:id', loadItem, booksController.removeJson);

router.get('/books/:id/loans', loadItem, loansController.listJson);
router.post('/books/:id/loans', loadItem, validate(loanSchema), loansController.createJson);

router.get('/members', loansController.membersJson);
router.get('/reports/loans-per-member', validate(reportSchema, { source: 'query' }), loansController.reportJson);
router.get('/external/open-library', validate(isbnSchema, { source: 'query' }), externalController.openLibraryJson);
router.get('/calculate', validate(calculatorSchema, { source: 'query' }), calculatorController.calculateJson);

const { bookSchema, createBookSchema, isbnSchema, apiListSchema } = require('../schemas/books.schema');
module.exports = router;