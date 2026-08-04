const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'upgrade_super_secret_jwt_key_2026_gamified_app', {
    expiresIn: '30d'
  });
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Por favor ingrese usuario y contraseña' });
  }

  const user = await User.findOne({ 
    username: new RegExp(`^${username.trim()}$`, 'i') 
  }).populate('rank');

  if (user && (await user.matchPassword(password))) {
    if (!user.isActive) {
      return res.status(401).json({ message: 'Tu cuenta ha sido desactivada' });
    }

    res.json({
      _id: user._id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      avatar: user.avatar,
      points: user.points,
      rank: user.rank,
      token: generateToken(user._id)
    });
  } else {
    res.status(401).json({ message: 'Credenciales inválidas' });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password')
    .populate('rank')
    .populate('completedMissions')
    .populate('achievements');

  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ message: 'Usuario no encontrado' });
  }
};

module.exports = { loginUser, getProfile };
