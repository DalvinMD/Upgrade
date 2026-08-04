const Mission = require('../models/Mission');
const User = require('../models/User');
const Notification = require('../models/Notification');
const checkAndUpdateRank = require('../utils/rankUpdater');

// @desc    Get missions (filtered for user or admin)
// @route   GET /api/missions
// @access  Private
const getMissions = async (req, res) => {
  let query = { status: 'active' };
  if (req.user.role === 'superadmin') {
    query = {}; // admin sees all
  }

  const missions = await Mission.find(query)
    .populate('completedBy', 'username displayName avatar')
    .sort({ createdAt: -1 });

  res.json(missions);
};

// @desc    Complete / uncomplete a mission (toggle)
// @route   POST /api/missions/:id/complete
// @access  Private
const completeMission = async (req, res) => {
  const mission = await Mission.findById(req.params.id);
  const user = await User.findById(req.user._id).populate('rank');

  if (!mission || !user) {
    return res.status(404).json({ message: 'Misión o usuario no encontrado' });
  }

  const isCompleted = mission.completedBy.some(
    (id) => id.toString() === user._id.toString()
  );

  if (isCompleted) {
    // Uncomplete: remove and deduct points
    mission.completedBy = mission.completedBy.filter(
      (id) => id.toString() !== user._id.toString()
    );
    user.completedMissions = user.completedMissions.filter(
      (id) => id.toString() !== mission._id.toString()
    );
    user.points = Math.max(0, user.points - mission.points);
    await mission.save();
    await checkAndUpdateRank(user);
    await user.save();

    return res.json({
      message: 'Misión desmarcada',
      points: user.points,
      completed: false
    });
  }

  // Complete: add points + create notification
  mission.completedBy.push(user._id);
  user.completedMissions.push(mission._id);
  user.points += mission.points;

  await mission.save();
  const rankUp = await checkAndUpdateRank(user);
  await user.save();

  // Admin notification: mission completed
  await Notification.create({
    type: 'mission_complete',
    message: `${user.displayName || user.username} completó la misión "${mission.title}" (+${mission.points} pts)`,
    user: user._id,
    extraData: {
      missionTitle: mission.title,
      pointsEarned: mission.points,
      totalPoints: user.points
    }
  });

  res.json({
    message: `¡Misión completada! +${mission.points} puntos${rankUp ? ` 🎉 ¡Subiste a ${rankUp.name}!` : ''}`,
    points: user.points,
    completed: true,
    rankUp: rankUp ? { name: rankUp.name, color: rankUp.color } : null
  });
};

// @desc    Create a mission (Admin only)
// @route   POST /api/missions
// @access  Private/Admin
const createMission = async (req, res) => {
  const { title, description, points, category } = req.body;

  const mission = await Mission.create({
    title,
    description,
    points: Number(points) || 25,
    category: category || 'diaria'
  });

  res.status(201).json(mission);
};

// @desc    Update mission (Admin only)
// @route   PUT /api/missions/:id
// @access  Private/Admin
const updateMission = async (req, res) => {
  const mission = await Mission.findById(req.params.id);

  if (mission) {
    mission.title = req.body.title || mission.title;
    mission.description = req.body.description || mission.description;
    mission.points = req.body.points !== undefined ? Number(req.body.points) : mission.points;
    mission.category = req.body.category || mission.category;
    mission.status = req.body.status || mission.status;

    const updated = await mission.save();
    res.json(updated);
  } else {
    res.status(404).json({ message: 'Misión no encontrada' });
  }
};

// @desc    Delete mission (Admin only)
// @route   DELETE /api/missions/:id
// @access  Private/Admin
const deleteMission = async (req, res) => {
  const mission = await Mission.findById(req.params.id);

  if (mission) {
    await Mission.deleteOne({ _id: mission._id });
    res.json({ message: 'Misión eliminada' });
  } else {
    res.status(404).json({ message: 'Misión no encontrada' });
  }
};

module.exports = { getMissions, completeMission, createMission, updateMission, deleteMission };
