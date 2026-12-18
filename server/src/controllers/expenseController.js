const Expense = require('../models/Expense');
const { ApiError } = require('../middleware/errorHandler');
const { findGroup } = require('./groupController');

exports.list = async (req, res) => {
  await findGroup(req.params.id);
  res.json(await Expense.find({ group: req.params.id }).sort('-createdAt'));
};

exports.create = async (req, res) => {
  const group = await findGroup(req.params.id);
  const ids = new Set(group.members.map((m) => String(m._id)));
  const { description, amount, paidBy, participants } = req.body;
  if (!ids.has(paidBy)) throw new ApiError(400, 'Payer is not a member of this group');
  if (!participants.every((p) => ids.has(p))) throw new ApiError(400, 'A participant is not a member of this group');
  const expense = await Expense.create({
    group: group._id, description, paidBy,
    amountCents: Math.round(Number(amount) * 100),
    participants: [...new Set(participants)],
  });
  res.status(201).json(expense);
};

exports.remove = async (req, res) => {
  const r = await Expense.deleteOne({ _id: req.params.expenseId, group: req.params.id });
  if (!r.deletedCount) throw new ApiError(404, 'Expense not found');
  res.status(204).end();
};
