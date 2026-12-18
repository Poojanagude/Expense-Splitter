const { Schema, model } = require('mongoose');
module.exports = model('Expense', new Schema({
  group: { type: Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
  description: { type: String, required: true, trim: true, maxlength: 100 },
  amountCents: { type: Number, required: true, min: 1, validate: Number.isInteger },
  paidBy: { type: Schema.Types.ObjectId, required: true },
  participants: { type: [Schema.Types.ObjectId], validate: (v) => v.length > 0 },
}, { timestamps: true }));
