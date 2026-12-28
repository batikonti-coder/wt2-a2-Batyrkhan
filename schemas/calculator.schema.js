const calculatorSchema = {
  dueDate: { type: 'date', required: true, min: '2000-01-01', max: '2100-12-31' },
  returnDate: { type: 'date', required: true, min: '2000-01-01', max: '2100-12-31' },
  bookType: { type: 'enum', required: true, values: ['regular', 'rare'] },
};

module.exports = { calculatorSchema };
