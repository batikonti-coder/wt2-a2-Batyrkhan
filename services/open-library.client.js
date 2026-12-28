const { NotFoundError, UpstreamError } = require('../lib/errors');

const TIMEOUT_MS = 5000;
const CACHE_MS = 10 * 60 * 1000;
const cache = new Map();

function toCleanBook(isbn, raw) {
  const yearText = /\d{4}/.exec(raw.publish_date || '');
  const publishYear = yearText ? Number(yearText[0]) : null;
  const coverId = raw.covers ? raw.covers[0] : null;

  return {
    isbn,
    title: raw.title || null,
    publishYear,
    publisher: raw.publishers ? raw.publishers[0] : null,
    pages: raw.number_of_pages || null,
    coverUrl: coverId > 0 ? `${process.env.OPEN_LIBRARY_COVERS_URL}/b/id/${coverId}-M.jpg` : null,
    ageYears: publishYear ? new Date().getFullYear() - publishYear : null,
  };
}

async function request(isbn) {
  try {
    const response = await fetch(`${process.env.OPEN_LIBRARY_URL}/isbn/${isbn}.json`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status === 404) {
      throw new NotFoundError(`Open Library has no book with ISBN ${isbn}`);
    }
    if (!response.ok) {
      throw new Error(`Open Library answered ${response.status}`);
    }
    return toCleanBook(isbn, await response.json());
  } catch (err) {
    if (err instanceof NotFoundError) throw err;
    console.error(`Open Library error: ${err.message}`);
    if (err.name === 'TimeoutError') {
      throw new UpstreamError(504, 'GatewayTimeout', 'Open Library did not answer in time');
    }
    throw new UpstreamError(502, 'BadGateway', 'Open Library is not available');
  }
}

async function findByIsbn(isbn) {
  const saved = cache.get(isbn);
  if (saved && Date.now() - saved.time < CACHE_MS) {
    console.log(`Open Library ${isbn}: from cache`);
    return saved.book;
  }

  console.log(`Open Library ${isbn}: request to the API`);
  const book = await request(isbn);
  cache.set(isbn, { book, time: Date.now() });
  return book;
}

module.exports = { findByIsbn };