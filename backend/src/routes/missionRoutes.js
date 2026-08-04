const express = require('express');
const router = express.Router();
const { getMissions, completeMission, createMission, updateMission, deleteMission } = require('../controllers/missionController');
const { protect, adminOnly } = require('../middleware/auth');

router.route('/')
  .get(protect, getMissions)
  .post(protect, adminOnly, createMission);

router.post('/:id/complete', protect, completeMission);

router.route('/:id')
  .put(protect, adminOnly, updateMission)
  .delete(protect, adminOnly, deleteMission);

module.exports = router;
