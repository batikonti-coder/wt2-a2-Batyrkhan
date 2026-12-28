const openLibrary = require('../services/open-library.client');

async function openLibraryJson(req, res) {
  res.json(await openLibrary.findByIsbn(req.query.isbn.trim()));
}

module.exports = { openLibraryJson };