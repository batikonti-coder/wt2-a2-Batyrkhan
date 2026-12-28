const GENRES = ['fiction', 'non-fiction', 'science', 'history', 'fantasy', 'biography', 'technology'];

const bookSchema = {
  title: { type: 'string', required: true, min: 2, max: 200 },
  author: { type: 'string', required: true, min: 2, max: 120 },
  isbn: { type: 'string', required: true, pattern: /^(\d{10}|\d{13})$/, message: 'isbn must have 10 or 13 digits' },
  year: { type: 'integer', required: true, min: 1450, max: new Date().getFullYear() },
  genre: { type: 'enum', required: true, values: GENRES },
  copiesTotal: { type: 'integer', required: true, min: 1, max: 1000 },
};
const createBookSchema = {
  ...bookSchema,
  title: { ...bookSchema.title, required: false },
  year: { ...bookSchema.year, required: false },
};

const isbnSchema = { isbn: bookSchema.isbn };
const listSchema = {
  q: { type: 'string', max: 100 },
  genre: { type: 'enum', values: GENRES },
  sort: { type: 'enum', values: ['title', 'year', 'createdAt'] },
  order: { type: 'enum', values: ['asc', 'desc'] },
};

const apiListSchema = {
  ...listSchema,
  page: { type: 'integer', min: 1, max: 10000 },
  limit: { type: 'integer', min: 1, max: 50 },
};

module.exports = { GENRES, bookSchema, createBookSchema, isbnSchema, listSchema, apiListSchema };