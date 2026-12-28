const pool = require('../db/pool');
const { NotFoundError, ConflictError, ValidationError } = require('../lib/errors');

const COLUMNS = `loans.id, loans.book_id AS "bookId", loans.member_id AS "memberId",
  loans.loaned_at::text AS "loanedAt", loans.due_at::text AS "dueAt",
  loans.returned_at::text AS "returnedAt"`;

async function findByBook(bookId) {
  const result = await pool.query(
    `SELECT ${COLUMNS}, members.full_name AS "memberName"
     FROM loans
     JOIN members ON members.id = loans.member_id
     WHERE loans.book_id = $1
     ORDER BY loans.loaned_at DESC, loans.created_at DESC`,
    [bookId],
  );
  return result.rows;
}

async function create(bookId, memberId, dueAt) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const found = await client.query(
      'SELECT copies_available FROM books WHERE id = $1 FOR UPDATE',
      [bookId],
    );
    const book = found.rows[0];
    if (!book) throw new NotFoundError(`Book ${bookId} not found`);
    if (book.copies_available === 0) throw new ConflictError('No copies available');

    await client.query(
      'UPDATE books SET copies_available = copies_available - 1, updated_at = now() WHERE id = $1',
      [bookId],
    );
    const created = await client.query(
      `INSERT INTO loans (book_id, member_id, due_at)
       VALUES ($1, $2, COALESCE($3::date, CURRENT_DATE + 14))
       RETURNING ${COLUMNS}`,
      [bookId, memberId, dueAt],
    );

    await client.query('COMMIT');
    return created.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23503') {
      throw new ValidationError({ memberId: 'This member does not exist' });
    }
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { findByBook, create };