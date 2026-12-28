# A3 — Library API with PostgreSQL and Open Library (Variant 1)

Bogdat Batyrkhan · Student ID 251088 · Variant 1: Library and Book Loans

The JSON file from A2 is replaced with a PostgreSQL database of three tables. The project has a JSON API
for books and loans, a loan transaction, a report, and book data from the Open Library API.
The A2 pages and the A1 late fee calculator still work.

## Setup

You need Node.js 20.6 or newer and PostgreSQL 13 or newer.

1. Install the packages: `npm install`
2. Create an empty database, for example `library`.
3. Copy `.env.example` to `.env` and write your own user, password and port in `DATABASE_URL`.
4. Create the tables and the test data: `npm run db:setup`. **It deletes the old tables first.**
5. Start the server: `npm start`, then open http://localhost:3000

| Command | What it does |
|---|---|
| `npm start` | starts the server |
| `npm run dev` | restarts the server after every save |
| `npm run db:setup` | runs `db/schema.sql` and `db/seed.sql` |
| `npm test` | A1 calculator tests |

| Variable in `.env` | Meaning |
|---|---|
| `PORT` | server port |
| `DATABASE_URL` | PostgreSQL connection string |
| `OPEN_LIBRARY_URL` | base URL of the Open Library API |
| `OPEN_LIBRARY_COVERS_URL` | base URL of the book covers |

## ER diagram

```mermaid
erDiagram
  BOOKS ||--o{ LOANS : "is loaned in"
  MEMBERS ||--o{ LOANS : "takes"
  BOOKS {
    uuid id PK
    text title
    text author
    text isbn UK
    integer year
    text genre
    integer copies_total
    integer copies_available
    text cover_url
    timestamptz created_at
    timestamptz updated_at
  }
  MEMBERS {
    uuid id PK
    text full_name
    text email UK
    timestamptz created_at
  }
  LOANS {
    uuid id PK
    uuid book_id FK
    uuid member_id FK
    date loaned_at
    date due_at
    date returned_at
    timestamptz created_at
  }
```

- **1:N** `books` → `loans`: one book can be loaned many times.
- **1:N** `members` → `loans`: one member can have many loans.
- **M:N** `books` ↔ `members`: the link table is `loans`.

### Rules in the database

| Rule | How |
|---|---|
| ISBN and email are not repeated | `UNIQUE` |
| ISBN has 10 or 13 digits | `CHECK` |
| genre is one of the list | `CHECK (genre IN (...))` |
| available copies are from 0 to the total | `CHECK (copies_available BETWEEN 0 AND copies_total)` |
| a loan cannot end before it starts | `CHECK (due_at >= loaned_at)`, `CHECK (returned_at >= loaned_at)` |

Indexes: `books(title)`, `loans(book_id)`, `loans(member_id)`. `UNIQUE` also creates an index for `isbn` and `email`.

### ON DELETE

Both foreign keys in `loans` use **`ON DELETE RESTRICT`**. Loans are the history of the library.
With `CASCADE`, deleting a book would also delete its loans, and nobody would know who has the book.
`SET NULL` would leave a loan without a book or a member. With `RESTRICT` the database refuses, and the API answers **409**.

## Why `pg` and not Sequelize

The project uses `pg` because I can see the exact SQL of every query, and there are only three tables.
User values always go as parameters (`$1`, `$2`). A column name cannot be a parameter,
so the sort column comes from the whitelist `SORT_COLUMNS` in `models/books.repository.js`.
There is one pool for the whole application (`db/pool.js`). `server.js` closes it on SIGINT and SIGTERM.

## JSON API

| Method | Path | Body or query | Success | Errors |
|---|---|---|---|---|
| GET | `/api/books` | `q`, `genre`, `sort`, `order`, `page`, `limit` (≤ 50) | 200 `{ data, meta }` | 400 |
| GET | `/api/books/:id` | — | 200, the book with its loans | 400, 404 |
| POST | `/api/books` | `isbn`, `author`, `genre`, `copiesTotal`; `title` and `year` are optional | 201 + `Location` | 400, 409, 502, 504 |
| PUT | `/api/books/:id` | all fields | 200 | 400, 404, 409 |
| DELETE | `/api/books/:id` | — | 204 | 400, 404, 409 |
| GET | `/api/books/:id/loans` | — | 200, array | 400, 404 |
| POST | `/api/books/:id/loans` | `memberId`, optional `dueAt` (default: 14 days) | 201 | 400, 404, 409 |
| GET | `/api/members` | — | 200, array | — |
| GET | `/api/reports/loans-per-member` | optional `from`, `to` (YYYY-MM-DD) | 200, array | 400 |
| GET | `/api/external/open-library` | `isbn` | 200 | 400, 404, 502, 504 |
| GET | `/api/calculate` | `dueDate`, `returnDate`, `bookType` | 200 | 400 |

Every error has the same shape: `{ "error": "...", "message": "...", "details": { ... } }`.

| PostgreSQL code | Meaning | Answer |
|---|---|---|
| 23505 | unique value is repeated | 409 |
| 23503 | the row is used by other rows | 409 (400 for an unknown member in a new loan) |
| 23514 | a CHECK rule is broken | 400 |
| 22P02 | wrong format, for example a bad uuid | 400 |

The original database message is written only to the server console.

## Transaction: create a loan

`POST /api/books/:id/loans` changes two tables (`models/loans.repository.js`):

1. `BEGIN`
2. `SELECT copies_available ... FOR UPDATE` locks the book row. If there are 0 copies, the answer is 409.
3. `UPDATE books` takes one copy.
4. `INSERT INTO loans` saves the loan.
5. `COMMIT`

If any step fails, `ROLLBACK` cancels everything. For example, with an unknown `memberId` step 4 fails,
and `copies_available` returns to the old value. Because of `FOR UPDATE`, two people cannot take the last copy at the same time.

## Report: loans per member

`GET /api/reports/loans-per-member?from=2026-11-01&to=2026-11-30`

```sql
SELECT members.id AS "memberId",
       members.full_name AS "memberName",
       COUNT(loans.id)::int AS "totalLoans",
       COUNT(loans.id) FILTER (WHERE loans.returned_at IS NULL)::int AS "activeLoans"
FROM members
LEFT JOIN loans ON loans.member_id = members.id
  AND ($1::date IS NULL OR loans.loaned_at >= $1::date)
  AND ($2::date IS NULL OR loans.loaned_at <= $2::date)
GROUP BY members.id
ORDER BY "totalLoans" DESC, "memberName"
```

`LEFT JOIN` also shows members who have no loans, with 0.

## External API: Open Library

The client is `services/open-library.client.js`. It calls `GET {OPEN_LIBRARY_URL}/isbn/{isbn}.json`. No key is needed.

| Field | Source |
|---|---|
| `isbn`, `title`, `publisher`, `pages` | from the API |
| `publishYear` | the year found in the API publish date |
| `coverUrl` | built from the cover id |
| `ageYears` | **computed on the server**: current year − `publishYear` |

- When a book is created, the server fills `title`, `year` and the cover by ISBN. The user's own title and year are more important than the API values.
- If the API is down but the title and year are given, the book is saved without a cover.
- `year` from the API is the year of this edition, not of the first publication.
- Good answers are kept in memory for 10 minutes (`Map`). The console shows `from cache`.

| Problem | Status |
|---|---|
| wrong ISBN format (the API is not called) | 400 |
| the API does not know the book | 404 |
| the API returns 5xx or invalid JSON, or is not reachable | 502 |
| no answer in 5 seconds | 504 |

## Postman

Import both files from `postman/` and choose the environment **A3 Library local**.

1. Run `npm run db:setup`, so the data is clean.
2. Start the server: `npm start`.
3. For the 502 test, start a second server with a wrong API address in another PowerShell window:

```powershell
$env:PORT=3001; $env:OPEN_LIBRARY_URL='http://localhost:9'; npm.cmd start
```

4. Run the whole collection from top to bottom. The requests save ids into collection variables for the next requests.

## Pages from A2

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | home |
| GET | `/books` | list with search, filter and sort |
| GET, POST | `/books/new`, `/books` | form and create |
| GET | `/books/:id` | details with the cover |
| GET, POST | `/books/:id/edit`, `/books/:id` | form and update |
| POST | `/books/:id/delete` | delete |
| GET | `/calculator` | late fee calculator |
| GET | `/about` | name, ID, variant |

## Structure

| Folder | What is inside |
|---|---|
| `db/` | schema, seed, setup script and the pool |
| `routes/` | URL → middleware → controller |
| `controllers/` | read `req`, call the service, send the answer |
| `services/` | business rules and the Open Library client |
| `models/` | repositories with SQL |
| `middlewares/` | logger, validate, loadItem, not found, error handler |
| `schemas/` | validation rules |
| `views/` | EJS pages |
| `lib/` | calculator and error classes |
| `postman/` | collection and environment |
| `screenshots/` | screenshots of the pages |
