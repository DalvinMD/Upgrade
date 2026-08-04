const express = require('express');
const router = express.Router();
const { getUsers, createUser, updateProfile, adminUpdateUser, deleteUser } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/upload');

router.route('/')
  .get(protect, getUsers)
  .post(protect, adminOnly, createUser);

router.put('/profile', protect, uploadAvatar.single('avatar'), updateProfile);

router.route('/:id')
  .put(protect, adminOnly, adminUpdateUser)
  .delete(protect, adminOnly, deleteUser);

module.exports = router;
