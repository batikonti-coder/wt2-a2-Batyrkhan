const loansRepository = require('../models/loans.repository');
const membersRepository = require('../models/members.repository');
const { ValidationError } = require('../lib/errors');

function listByBook(bookId) {
  return loansRepository.findByBook(bookId);
}

function create(bookId, data) {
  return loansRepository.create(bookId, data.memberId, data.dueAt || null);
}

function listMembers() {
  return membersRepository.findAll();
}

function loansPerMember({ from, to }) {
  if (from && to && from > to) {
    throw new ValidationError({ from: 'from must be earlier than to' });
  }
  return membersRepository.loansReport(from || null, to || null);
}

module.exports = { listByBook, create, listMembers, loansPerMember };