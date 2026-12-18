const { calculateFee } = require('../lib/calculator');

function emptyForm(req, res, next) {
  if (Object.keys(req.query).length === 0) {
    return res.render('calculator', { values: {}, errors: {} });
  }
  next();
}

function page(req, res) {
  const result = calculateFee(req.query);
  res.render('calculator', { values: req.query, errors: {}, result });
}

function calculateJson(req, res) {
  const { dueDate, returnDate, bookType } = req.query;
  const input = { dueDate, returnDate, bookType };
  res.json({ input, result: calculateFee(input) });
}

module.exports = { emptyForm, page, calculateJson };
