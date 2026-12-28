const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const loanSchema = {
  memberId: { type: 'string', required: true, pattern: UUID, message: 'memberId must be a valid uuid' },
  dueAt: { type: 'date' },
};

const reportSchema = {
  from: { type: 'date' },
  to: { type: 'date' },
};

module.exports = { loanSchema, reportSchema };