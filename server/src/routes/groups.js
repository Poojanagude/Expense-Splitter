const router = require('express').Router();
const { body, param } = require('express-validator');
const { asyncHandler: ah, validate } = require('../middleware/errorHandler');
const g = require('../controllers/groupController');
const e = require('../controllers/expenseController');

const id = param('id').isMongoId().withMessage('Invalid group id');
const groupRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 60 }),
  body('members').isArray({ min: 2 }).withMessage('At least 2 members are required'),
  body('members.*').isString().trim().notEmpty().withMessage('Member names cannot be empty').isLength({ max: 40 }),
];
const expenseRules = [
  id,
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 100 }),
  body('amount').isFloat({ gt: 0, max: 1e7 }).withMessage('Amount must be greater than 0'),
  body('paidBy').isMongoId().withMessage('Select who paid'),
  body('participants').isArray({ min: 1 }).withMessage('Select at least one participant'),
  body('participants.*').isMongoId(),
];

router.route('/').get(ah(g.list)).post(groupRules, validate, ah(g.create));
router.route('/:id').get(id, validate, ah(g.get)).delete(id, validate, ah(g.remove));
router.get('/:id/balances', id, validate, ah(g.balances));
router.route('/:id/expenses').get(id, validate, ah(e.list)).post(expenseRules, validate, ah(e.create));
router.delete('/:id/expenses/:expenseId', id, param('expenseId').isMongoId(), validate, ah(e.remove));
module.exports = router;
