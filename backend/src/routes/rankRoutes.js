const express = require('express');
const router = express.Router();
const { getRanks, createRank, updateRank, deleteRank } = require('../controllers/rankController');
const { protect, adminOnly } = require('../middleware/auth');
const { uploadEmblem } = require('../middleware/upload');

router.route('/')
  .get(protect, getRanks)
  .post(protect, adminOnly, uploadEmblem.single('emblem'), createRank);

router.route('/:id')
  .put(protect, adminOnly, uploadEmblem.single('emblem'), updateRank)
  .delete(protect, adminOnly, deleteRank);

module.exports = router;
