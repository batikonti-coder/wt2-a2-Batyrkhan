const loansService = require('../services/loans.service');

async function listJson(req, res) {
  res.json(await loansService.listByBook(req.item.id));
}

async function createJson(req, res) {
  const loan = await loansService.create(req.item.id, req.body);
  res.status(201).json(loan);
}

async function membersJson(req, res) {
  res.json(await loansService.listMembers());
}

async function reportJson(req, res) {
  res.json(await loansService.loansPerMember(req.query));
}

module.exports = { listJson, createJson, membersJson, reportJson };