const express = require('express');
const router = express.Router();
const { getAchievements, createAchievement, assignAchievement, deleteAchievement } = require('../controllers/achievementController');
const { protect, adminOnly } = require('../middleware/auth');
const { uploadAchievement } = require('../middleware/upload');

router.route('/')
  .get(protect, getAchievements)
  .post(protect, adminOnly, uploadAchievement.single('icon'), createAchievement);

router.post('/:id/assign', protect, adminOnly, assignAchievement);
router.delete('/:id', protect, adminOnly, deleteAchievement);

module.exports = router;
