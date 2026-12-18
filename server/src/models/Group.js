const { Schema, model } = require('mongoose');
module.exports = model('Group', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  members: [{ name: { type: String, required: true, trim: true, maxlength: 40 } }],
}, { timestamps: true }));
