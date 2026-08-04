const express = require('express');
const router = express.Router();
const { getNotifications, getUnreadCount, markAllAsRead, markAsRead } = require('../controllers/notificationController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, adminOnly, getNotifications);
router.get('/unread-count', protect, adminOnly, getUnreadCount);
router.put('/read-all', protect, adminOnly, markAllAsRead);
router.put('/:id/read', protect, adminOnly, markAsRead);

module.exports = router;
