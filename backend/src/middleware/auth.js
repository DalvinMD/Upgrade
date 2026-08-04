const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'upgrade_super_secret_jwt_key_2026_gamified_app');
      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) {
        return res.status(401).json({ message: 'Usuario no encontrado o inactivo' });
      }
      next();
    } catch (error) {
      res.status(401).json({ message: 'Token no válido o expirado' });
    }
  } else {
    res.status(401).json({ message: 'No autorizado, no hay token' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'superadmin') {
    next();
  } else {
    res.status(403).json({ message: 'Acceso denegado: Se requieren permisos de Super Admin' });
  }
};

module.exports = { protect, adminOnly };
