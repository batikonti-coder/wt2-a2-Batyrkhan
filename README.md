# A2 — Library books with Express (Variant 1)

Bogdat Batyrkhan · Student ID 251088 · Variant 1: Library and Book Loans

The A1 project moved to Express 5 with the MVC pattern. The main resource is **Book**
(title, author, isbn, year, genre, copiesTotal). Data is stored in `data/books.json`.
The A1 late fee calculator is still here at `/calculator`.

## How to run

```
npm install
npm start        # http://localhost:3000
npm run dev      # restarts after every save
npm test         # A1 calculator tests
```

## Structure

| Folder | What is inside |
|---|---|
| `app.js` | creates the Express app and connects middleware and routers |
| `server.js` | only starts the app on `process.env.PORT` or 3000 |
| `routes/` | URL → middleware → controller |
| `controllers/` | read `req`, call the service, answer with `res.render` or `res.json` |
| `services/` | business rules (no `req`, `res`, status codes) |
| `models/` | `books.repository.js` reads and writes `data/books.json` |
| `middlewares/` | logger, validate(schema), loadItem, not found, error handler |
| `schemas/` | validation schemas for books, list query and calculator |
| `views/` | EJS pages with header and footer partials |
| `lib/` | A1 calculator (unchanged) and error classes |

## Pages

| Method | Path | Purpose | Success | Errors |
|---|---|---|---|---|
| GET | `/` | Home | 200 | — |
| GET | `/books` | List with search, genre filter and sort | 200 | 400 |
| GET | `/books/new` | Empty form | 200 | — |
| POST | `/books` | Create | 303 → `/books/:id` | 400, 409 |
| GET | `/books/:id` | Details | 200 | 404 |
| GET | `/books/:id/edit` | Filled form | 200 | 404 |
| POST | `/books/:id` | Update | 303 → `/books/:id` | 400, 404, 409 |
| POST | `/books/:id/delete` | Delete (browser confirm) | 303 → `/books` | 404 |
| GET | `/calculator` | A1 late fee calculator | 200 | 400 |
| GET | `/about` | Name, ID, variant | 200 | — |

List query: `?q=` (title or author), `?genre=`, `?sort=title|year|createdAt`, `?order=asc|desc`.
Any other value for `sort`, `order` or `genre` returns 400.

## JSON endpoints

| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/api/books` | 200, array (same q, genre, sort, order) | 400 |
| GET | `/api/books/:id` | 200, object | 404 `{ "error": "NotFound", "message": "…" }` |
| GET | `/api/calculate?dueDate=&returnDate=&bookType=` | 200 | 400 |

## Business rule

**ISBN must be unique.** When a new book or an edited book has an ISBN that another book
already has, the service throws a `ConflictError`, and the answer is **409 Conflict**.
The form is shown again with the message "A book with ISBN … already exists".
The rule is in `services/books.service.js` (`checkIsbnIsFree`).

## Middleware order

parsers and static → logger → routes → not found → error handler.
The error handler is last because Express sends errors only to handlers that come after the place where the error happened.

## Screenshots

(add your own: list with filters, form with errors, details, 404, `<script>` test)
