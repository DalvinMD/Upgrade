const Achievement = require('../models/Achievement');
const User = require('../models/User');

// @desc    Get all achievements
// @route   GET /api/achievements
// @access  Private
const getAchievements = async (req, res) => {
  const achievements = await Achievement.find().sort({ createdAt: -1 });
  res.json(achievements);
};

// @desc    Create achievement (Admin only)
// @route   POST /api/achievements
// @access  Private/Admin
const createAchievement = async (req, res) => {
  const { name, description, pointsBonus, condition } = req.body;

  let icon = '';
  if (req.file) {
    icon = `/uploads/achievements/${req.file.filename}`;
  }

  const achievement = await Achievement.create({
    name,
    description,
    pointsBonus: Number(pointsBonus) || 0,
    condition,
    icon
  });

  res.status(201).json(achievement);
};

// @desc    Assign achievement to user (Admin only)
// @route   POST /api/achievements/:id/assign
// @access  Private/Admin
const assignAchievement = async (req, res) => {
  const { userId } = req.body;
  const achievement = await Achievement.findById(req.params.id);
  const user = await User.findById(userId);

  if (!achievement || !user) {
    return res.status(404).json({ message: 'Logro o usuario no encontrado' });
  }

  if (!user.achievements.includes(achievement._id)) {
    user.achievements.push(achievement._id);
    if (achievement.pointsBonus > 0) {
      user.points += achievement.pointsBonus;
    }
    await user.save();
  }

  res.json({ message: `Logro "${achievement.name}" asignado a ${user.username}` });
};

// @desc    Delete achievement (Admin only)
// @route   DELETE /api/achievements/:id
// @access  Private/Admin
const deleteAchievement = async (req, res) => {
  const achievement = await Achievement.findById(req.params.id);

  if (achievement) {
    await Achievement.deleteOne({ _id: achievement._id });
    res.json({ message: 'Logro eliminado' });
  } else {
    res.status(404).json({ message: 'Logro no encontrado' });
  }
};

module.exports = { getAchievements, createAchievement, assignAchievement, deleteAchievement };
