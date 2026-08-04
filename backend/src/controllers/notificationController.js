const Notification = require('../models/Notification');

// @desc    Get all notifications (admin only, newest first)
// @route   GET /api/notifications
// @access  Private/Admin
const getNotifications = async (req, res) => {
  const notifications = await Notification.find()
    .populate('user', 'username displayName avatar rank')
    .sort({ createdAt: -1 })
    .limit(50);

  res.json(notifications);
};

// @desc    Get unread count (admin only)
// @route   GET /api/notifications/unread-count
// @access  Private/Admin
const getUnreadCount = async (req, res) => {
  const count = await Notification.countDocuments({ read: false });
  res.json({ count });
};

// @desc    Mark all as read
// @route   PUT /api/notifications/read-all
// @access  Private/Admin
const markAllAsRead = async (req, res) => {
  await Notification.updateMany({ read: false }, { read: true });
  res.json({ message: 'Todas las notificaciones marcadas como leídas' });
};

// @desc    Mark single notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private/Admin
const markAsRead = async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { read: true });
  res.json({ message: 'Notificación marcada como leída' });
};

module.exports = { getNotifications, getUnreadCount, markAllAsRead, markAsRead };
