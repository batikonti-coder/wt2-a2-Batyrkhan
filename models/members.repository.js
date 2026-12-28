const pool = require('../db/pool');

async function findAll() {
  const result = await pool.query(
    'SELECT id, full_name AS "fullName", email FROM members ORDER BY full_name',
  );
  return result.rows;
}

async function loansReport(from, to) {
  const result = await pool.query(
    `SELECT members.id AS "memberId",
            members.full_name AS "memberName",
            COUNT(loans.id)::int AS "totalLoans",
            COUNT(loans.id) FILTER (WHERE loans.returned_at IS NULL)::int AS "activeLoans"
     FROM members
     LEFT JOIN loans ON loans.member_id = members.id
       AND ($1::date IS NULL OR loans.loaned_at >= $1::date)
       AND ($2::date IS NULL OR loans.loaned_at <= $2::date)
     GROUP BY members.id
     ORDER BY "totalLoans" DESC, "memberName"`,
    [from, to],
  );
  return result.rows;
}

module.exports = { findAll, loansReport };