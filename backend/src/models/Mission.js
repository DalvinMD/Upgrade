const mongoose = require('mongoose');

const missionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    points: { type: Number, required: true, default: 10 },
    category: { type: String, enum: ['diaria', 'semanal', 'especial'], default: 'diaria' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // empty means assigned to all
    completedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Mission', missionSchema);
