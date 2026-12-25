INSERT INTO books (title, author, isbn, year, genre, copies_total, copies_available) VALUES
  ('1984', 'George Orwell', '9780451524935', 1949, 'fiction', 4, 3),
  ('To Kill a Mockingbird', 'Harper Lee', '9780061120084', 1960, 'fiction', 3, 3),
  ('A Brief History of Time', 'Stephen Hawking', '9780553380163', 1988, 'science', 2, 1),
  ('Sapiens: A Brief History of Humankind', 'Yuval Noah Harari', '9780062316097', 2011, 'history', 5, 5),
  ('The Hobbit', 'J. R. R. Tolkien', '9780547928227', 1937, 'fantasy', 3, 2),
  ('Steve Jobs', 'Walter Isaacson', '9781451648539', 2011, 'biography', 2, 2),
  ('Atomic Habits', 'James Clear', '9780735211292', 2018, 'non-fiction', 4, 4),
  ('Clean Code', 'Robert C. Martin', '9780132350884', 2008, 'technology', 2, 2),
  ('Express Notes for Web Technologies 2', 'Bogdat Batyrkhan (251088)', '1234567890', 2026, 'technology', 1, 0),
  ('Cosmos', 'Carl Sagan', '9780345539434', 1980, 'science', 2, 2);

INSERT INTO members (full_name, email) VALUES
  ('Bogdat Batyrkhan', 'bogdat@example.com'),
  ('Aruzhan Saparova', 'aruzhan@example.com'),
  ('Daniyar Omarov', 'daniyar@example.com'),
  ('Aliya Nurlanova', 'aliya@example.com'),
  ('Timur Akhmetov', 'timur@example.com');

INSERT INTO loans (book_id, member_id, loaned_at, due_at, returned_at)
SELECT b.id, m.id, v.loaned_at::date, v.due_at::date, v.returned_at::date
FROM (VALUES
  ('9780451524935', 'bogdat@example.com',  '2026-12-10', '2026-12-24', NULL),
  ('9780553380163', 'aruzhan@example.com', '2026-12-12', '2026-12-26', NULL),
  ('9780547928227', 'daniyar@example.com', '2026-12-15', '2026-12-29', NULL),
  ('1234567890',    'aliya@example.com',   '2026-12-18', '2027-01-01', NULL),
  ('9780132350884', 'timur@example.com',   '2026-11-20', '2026-12-04', '2026-12-02'),
  ('9780062316097', 'bogdat@example.com',  '2026-11-01', '2026-11-15', '2026-11-14')
) AS v (isbn, email, loaned_at, due_at, returned_at)
JOIN books b ON b.isbn = v.isbn
JOIN members m ON m.email = v.email;