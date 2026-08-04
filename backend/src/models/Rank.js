const mongoose = require('mongoose');

const rankSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    order: { type: Number, required: true },
    pointsRequired: { type: Number, required: true, default: 0 },
    emblem: { type: String, default: '' },
    color: { type: String, default: '#6366f1' },
    description: { type: String, default: '' },
    exclusive: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Rank', rankSchema);
