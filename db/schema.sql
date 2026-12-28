DROP TABLE IF EXISTS loans, members, books;

CREATE TABLE books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (length(title) BETWEEN 2 AND 200),
  author text NOT NULL CHECK (length(author) BETWEEN 2 AND 120),
  isbn text NOT NULL UNIQUE CHECK (isbn ~ '^([0-9]{10}|[0-9]{13})$'),
  year integer NOT NULL CHECK (year >= 1450),
  genre text NOT NULL CHECK (genre IN ('fiction', 'non-fiction', 'science', 'history', 'fantasy', 'biography', 'technology')),
  copies_total integer NOT NULL CHECK (copies_total >= 1),
  copies_available integer NOT NULL,
  cover_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (copies_available BETWEEN 0 AND copies_total)
);

CREATE TABLE members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE loans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL REFERENCES books(id) ON DELETE RESTRICT,
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
  loaned_at date NOT NULL DEFAULT CURRENT_DATE,
  due_at date NOT NULL,
  returned_at date,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (due_at >= loaned_at),
  CHECK (returned_at >= loaned_at)
);

CREATE INDEX books_title_idx ON books (title);
CREATE INDEX loans_book_id_idx ON loans (book_id);
CREATE INDEX loans_member_id_idx ON loans (member_id);