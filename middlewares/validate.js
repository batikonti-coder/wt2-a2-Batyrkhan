const { ValidationError } = require('../lib/errors');

function checkDate(name, text, rule) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return `${name} must be in the format YYYY-MM-DD`;
  const date = new Date(text);
  if (isNaN(date) || date.toISOString().slice(0, 10) !== text) return `${name} is not a real date`;
  if (rule.min !== undefined && text < rule.min) return `${name} must be ${rule.min} or later`;
  if (rule.max !== undefined && text > rule.max) return `${name} must be ${rule.max} or earlier`;
  return null;
}

function checkNumber(name, text, rule) {
  const number = Number(text);
  if (Number.isNaN(number)) return `${name} must be a number`;
  if (rule.type === 'integer' && !Number.isInteger(number)) return `${name} must be a whole number`;
  if (rule.min !== undefined && number < rule.min) return `${name} must be at least ${rule.min}`;
  if (rule.max !== undefined && number > rule.max) return `${name} must be at most ${rule.max}`;
  return null;
}

function checkString(name, text, rule) {
  if (rule.min !== undefined && text.length < rule.min) return `${name} must have at least ${rule.min} characters`;
  if (rule.max !== undefined && text.length > rule.max) return `${name} must have at most ${rule.max} characters`;
  if (rule.pattern && !rule.pattern.test(text)) return rule.message || `${name} has a wrong format`;
  return null;
}

function checkField(name, value, rule) {
  const text = value === undefined || value === null ? '' : String(value).trim();

  if (text === '') {
    return rule.required ? `${name} is required` : null;
  }
  if (rule.type === 'string') return checkString(name, text, rule);
  if (rule.type === 'number' || rule.type === 'integer') return checkNumber(name, text, rule);
  if (rule.type === 'date') return checkDate(name, text, rule);
  if (rule.type === 'enum' && !rule.values.includes(text)) {
    return `${name} must be one of: ${rule.values.join(', ')}`;
  }
  return null;
}

function validate(schema, options = {}) {
  const source = options.source || 'body';

  return (req, res, next) => {
    const data = req[source] || {};
    res.locals.values = data;
    res.locals.formView = options.view;

    const errors = {};
    for (const name in schema) {
      const message = checkField(name, data[name], schema[name]);
      if (message) errors[name] = message;
    }

    if (Object.keys(errors).length > 0) {
      return next(new ValidationError(errors));
    }
    next();
  };
}

module.exports = validate;
