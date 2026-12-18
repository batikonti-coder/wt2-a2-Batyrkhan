const express = require('express');
const calculatorController = require('../controllers/calculator.controller');
const validate = require('../middlewares/validate');
const { calculatorSchema } = require('../schemas/calculator.schema');

const router = express.Router();

router.get(
  '/',
  calculatorController.emptyForm,
  validate(calculatorSchema, { source: 'query', view: 'calculator' }),
  calculatorController.page,
);

module.exports = router;
