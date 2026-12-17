const fs = require('fs/promises');
const path = require('path');

const FILE = path.join(__dirname, '..', 'data', 'books.json');

let queue = Promise.resolve();
function runInQueue(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

async function readAll() {
  const text = await fs.readFile(FILE, 'utf8');
  return JSON.parse(text);
}

async function writeAll(books) {
  await fs.writeFile(FILE, JSON.stringify(books, null, 2));
}

function findAll() {
  return runInQueue(readAll);
}

async function findById(id) {
  const books = await findAll();
  return books.find((book) => book.id === id) || null;
}

function create(book) {
  return runInQueue(async () => {
    const books = await readAll();
    books.push(book);
    await writeAll(books);
    return book;
  });
}

function update(id, changes) {
  return runInQueue(async () => {
    const books = await readAll();
    const index = books.findIndex((book) => book.id === id);
    if (index === -1) return null;
    books[index] = { ...books[index], ...changes };
    await writeAll(books);
    return books[index];
  });
}

function remove(id) {
  return runInQueue(async () => {
    const books = await readAll();
    const left = books.filter((book) => book.id !== id);
    await writeAll(left);
    return left.length < books.length;
  });
}

module.exports = { findAll, findById, create, update, remove };
