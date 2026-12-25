const pool = require('../db/pool');

const COLUMNS = `id, title, author, isbn, year, genre,
  copies_total AS "copiesTotal", copies_available AS "copiesAvailable",
  cover_url AS "coverUrl", created_at AS "createdAt", updated_at AS "updatedAt"`;

const SORT_COLUMNS = { title: 'title', year: 'year', createdAt: 'created_at' };

async function findAll({ q, genre, sort, order } = {}) {
  const conditions = [];
  const values = [];

  if (q) {
    values.push(`%${q.trim()}%`);
    conditions.push(`(title ILIKE $${values.length} OR author ILIKE $${values.length})`);
  }
  if (genre) {
    values.push(genre);
    conditions.push(`genre = $${values.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const column = SORT_COLUMNS[sort] || 'created_at';
  const direction = order === 'desc' ? 'DESC' : 'ASC';

  const result = await pool.query(
    `SELECT ${COLUMNS} FROM books ${where} ORDER BY ${column} ${direction}, id`,
    values,
  );
  return result.rows;
}

async function findById(id) {
  const result = await pool.query(`SELECT ${COLUMNS} FROM books WHERE id = $1`, [id]);
  return result.rows[0] || null;
}

async function create(book) {
  const result = await pool.query(
    `INSERT INTO books (title, author, isbn, year, genre, copies_total, copies_available)
     VALUES ($1, $2, $3, $4, $5, $6, $6)
     RETURNING ${COLUMNS}`,
    [book.title, book.author, book.isbn, book.year, book.genre, book.copiesTotal],
  );
  return result.rows[0];
}

async function update(id, book) {
  const result = await pool.query(
    `UPDATE books
     SET title = $1, author = $2, isbn = $3, year = $4, genre = $5,
         copies_available = copies_available + ($6 - copies_total),
         copies_total = $6, updated_at = now()
     WHERE id = $7
     RETURNING ${COLUMNS}`,
    [book.title, book.author, book.isbn, book.year, book.genre, book.copiesTotal, id],
  );
  return result.rows[0] || null;
}

async function remove(id) {
  const result = await pool.query('DELETE FROM books WHERE id = $1', [id]);
  return result.rowCount > 0;
}

module.exports = { findAll, findById, create, update, remove };