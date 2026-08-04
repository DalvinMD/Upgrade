const User = require('../models/User');
const Rank = require('../models/Rank');
const checkAndUpdateRank = require('../utils/rankUpdater');

// @desc    Get all users (Ranking / Leaderboard)
// @route   GET /api/users
// @access  Private
const getUsers = async (req, res) => {
  const users = await User.find({ isActive: true })
    .select('-password')
    .populate('rank')
    .sort({ points: -1 });
  res.json(users);
};

// @desc    Create a user (Super Admin only)
// @route   POST /api/users
// @access  Private/Admin
const createUser = async (req, res) => {
  const { username, password, displayName, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Usuario y contraseña son requeridos' });
  }

  const userExists = await User.findOne({ username });
  if (userExists) {
    return res.status(400).json({ message: 'Ese nombre de usuario ya existe' });
  }

  // Find lowest rank by default
  const lowestRank = await Rank.findOne().sort({ pointsRequired: 1 });

  const user = await User.create({
    username,
    password,
    displayName: displayName || username,
    role: role || 'user',
    rank: lowestRank ? lowestRank._id : null
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      points: user.points,
      rank: user.rank
    });
  } else {
    res.status(400).json({ message: 'Datos de usuario inválidos' });
  }
};

// @desc    Update user profile (Self or Admin)
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    user.displayName = req.body.displayName || user.displayName;
    
    if (req.body.password) {
      user.password = req.body.password;
    }

    if (req.file) {
      user.avatar = `/uploads/avatars/${req.file.filename}`;
    }

    const updatedUser = await user.save();
    const populatedUser = await User.findById(updatedUser._id).select('-password').populate('rank');

    res.json(populatedUser);
  } else {
    res.status(404).json({ message: 'Usuario no encontrado' });
  }
};

// @desc    Admin update user (Admin only)
// @route   PUT /api/users/:id
// @access  Private/Admin
const adminUpdateUser = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    user.username = req.body.username || user.username;
    user.displayName = req.body.displayName || user.displayName;
    user.role = req.body.role || user.role;
    user.isActive = req.body.isActive !== undefined ? req.body.isActive : user.isActive;

    if (req.body.password) {
      user.password = req.body.password;
    }

    if (req.body.points !== undefined) {
      user.points = Number(req.body.points);
      await checkAndUpdateRank(user);
    }

    const updatedUser = await user.save();
    res.json(await User.findById(updatedUser._id).select('-password').populate('rank'));
  } else {
    res.status(404).json({ message: 'Usuario no encontrado' });
  }
};

// @desc    Delete user (Admin only)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    if (user.role === 'superadmin') {
      return res.status(400).json({ message: 'No se puede eliminar la cuenta de Super Admin principal' });
    }
    await User.deleteOne({ _id: user._id });
    res.json({ message: 'Usuario eliminado correctamente' });
  } else {
    res.status(404).json({ message: 'Usuario no encontrado' });
  }
};

module.exports = { getUsers, createUser, updateProfile, adminUpdateUser, deleteUser };
