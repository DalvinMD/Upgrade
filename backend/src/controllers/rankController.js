const Rank = require('../models/Rank');

// @desc    Get all ranks
// @route   GET /api/ranks
// @access  Private
const getRanks = async (req, res) => {
  const ranks = await Rank.find().sort({ order: 1 });
  res.json(ranks);
};

// @desc    Create a rank (Admin only)
// @route   POST /api/ranks
// @access  Private/Admin
const createRank = async (req, res) => {
  const { name, order, pointsRequired, description, color } = req.body;

  let emblem = '';
  if (req.file) {
    emblem = `/uploads/emblems/${req.file.filename}`;
  }

  const rank = await Rank.create({
    name,
    order: Number(order) || 1,
    pointsRequired: Number(pointsRequired) || 0,
    description,
    color: color || '#6366f1',
    emblem
  });

  res.status(201).json(rank);
};

// @desc    Update a rank (Admin only)
// @route   PUT /api/ranks/:id
// @access  Private/Admin
const updateRank = async (req, res) => {
  const rank = await Rank.findById(req.params.id);

  if (rank) {
    rank.name = req.body.name || rank.name;
    rank.order = req.body.order !== undefined ? Number(req.body.order) : rank.order;
    rank.pointsRequired = req.body.pointsRequired !== undefined ? Number(req.body.pointsRequired) : rank.pointsRequired;
    rank.description = req.body.description !== undefined ? req.body.description : rank.description;
    rank.color = req.body.color || rank.color;

    if (req.file) {
      rank.emblem = `/uploads/emblems/${req.file.filename}`;
    }

    const updated = await rank.save();
    res.json(updated);
  } else {
    res.status(404).json({ message: 'Rango no encontrado' });
  }
};

// @desc    Delete a rank (Admin only)
// @route   DELETE /api/ranks/:id
// @access  Private/Admin
const deleteRank = async (req, res) => {
  const rank = await Rank.findById(req.params.id);

  if (rank) {
    await Rank.deleteOne({ _id: rank._id });
    res.json({ message: 'Rango eliminado' });
  } else {
    res.status(404).json({ message: 'Rango no encontrado' });
  }
};

module.exports = { getRanks, createRank, updateRank, deleteRank };
