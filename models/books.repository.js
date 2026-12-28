const pool = require('../db/pool');

const COLUMNS = `books.id, books.title, books.author, books.isbn, books.year, books.genre,
  books.copies_total AS "copiesTotal", books.copies_available AS "copiesAvailable",
  books.cover_url AS "coverUrl", books.created_at AS "createdAt", books.updated_at AS "updatedAt"`;

const SORT_COLUMNS = { title: 'title', year: 'year', createdAt: 'created_at' };

function buildWhere({ q, genre }) {
  const conditions = [];
  const values = [];

  if (q) {
    values.push(`%${String(q).trim()}%`);
    conditions.push(`(title ILIKE $${values.length} OR author ILIKE $${values.length})`);
  }
  if (genre) {
    values.push(genre);
    conditions.push(`genre = $${values.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { where, values };
}

function buildOrder({ sort, order }) {
  const column = SORT_COLUMNS[sort] || 'created_at';
  const direction = order === 'desc' ? 'DESC' : 'ASC';
  return `ORDER BY ${column} ${direction}, id`;
}

async function findAll(query = {}) {
  const { where, values } = buildWhere(query);
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM books ${where} ${buildOrder(query)}`,
    values,
  );
  return result.rows;
}

async function findPage(query, page, limit) {
  const { where, values } = buildWhere(query);
  const count = await pool.query(`SELECT count(*) FROM books ${where}`, values);

  const n = values.length;
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM books ${where} ${buildOrder(query)}
     LIMIT $${n + 1} OFFSET $${n + 2}`,
    [...values, limit, (page - 1) * limit],
  );
  return { books: result.rows, total: Number(count.rows[0].count) };
}

async function findById(id) {
  const result = await pool.query(`SELECT ${COLUMNS} FROM books WHERE id = $1`, [id]);
  return result.rows[0] || null;
}

async function findByIdWithLoans(id) {
  const result = await pool.query(
    `SELECT ${COLUMNS},
       COALESCE(
         json_agg(
           json_build_object(
             'id', loans.id,
             'memberName', members.full_name,
             'loanedAt', loans.loaned_at,
             'dueAt', loans.due_at,
             'returnedAt', loans.returned_at
           ) ORDER BY loans.loaned_at DESC
         ) FILTER (WHERE loans.id IS NOT NULL),
         '[]'
       ) AS loans
     FROM books
     LEFT JOIN loans ON loans.book_id = books.id
     LEFT JOIN members ON members.id = loans.member_id
     WHERE books.id = $1
     GROUP BY books.id`,
    [id],
  );
  return result.rows[0] || null;
}
async function create(book) {
  const result = await pool.query(
    `INSERT INTO books (title, author, isbn, year, genre, copies_total, copies_available, cover_url)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7)
     RETURNING ${COLUMNS}`,
    [book.title, book.author, book.isbn, book.year, book.genre, book.copiesTotal, book.coverUrl],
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

module.exports = { findAll, findPage, findById, findByIdWithLoans, create, update, remove };