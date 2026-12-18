const Group = require('../models/Group');
const Expense = require('../models/Expense');
const { ApiError } = require('../middleware/errorHandler');
const { computeBalances, settle } = require('../services/settlement');

const findGroup = async (id) => {
  const g = await Group.findById(id);
  if (!g) throw new ApiError(404, 'Group not found');
  return g;
};

exports.list = async (req, res) => res.json(await Group.find().sort('-createdAt'));

exports.create = async (req, res) => {
  const names = req.body.members.map((m) => m.trim());
  if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) throw new ApiError(400, 'Member names must be unique');
  const group = await Group.create({ name: req.body.name, members: names.map((name) => ({ name })) });
  res.status(201).json(group);
};

exports.get = async (req, res) => res.json(await findGroup(req.params.id));

exports.remove = async (req, res) => {
  await findGroup(req.params.id);
  await Promise.all([Group.deleteOne({ _id: req.params.id }), Expense.deleteMany({ group: req.params.id })]);
  res.status(204).end();
};

exports.balances = async (req, res) => {
  const group = await findGroup(req.params.id);
  const expenses = await Expense.find({ group: group._id });
  const bal = computeBalances(group.members.map((m) => String(m._id)), expenses);
  res.json({
    balances: group.members.map((m) => ({ memberId: m._id, name: m.name, balanceCents: bal[String(m._id)] })),
    transfers: settle(bal),
  });
};

exports.findGroup = findGroup;
