const Notification = require("../models/Notification");

// Admin gửi thông báo cho 1 user
const sendNotificationToUser = async (req, res) => {
  try {
    const { userId, title, message, type } = req.body;

    const notification = new Notification({
      user: userId,
      title,
      message,
      type
    });

    await notification.save();
    res.status(201).json({ message: "Đã gửi thông báo đến user", notification });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi gửi thông báo", error: error.message });
  }
};

// Admin gửi thông báo cho tất cả user
const sendNotificationToAll = async (req, res) => {
  try {
    const { title, message, type } = req.body;

    const notification = new Notification({
      user: null,
      title,
      message,
      type
    });

    await notification.save();
    res.status(201).json({ message: "Đã gửi thông báo hệ thống", notification });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi gửi thông báo hệ thống", error: error.message });
  }
};

// User xem thông báo của mình
const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      $or: [{ user: req.user.id }, { user: null }]
    }).sort({ createdAt: -1 });

    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy thông báo", error: error.message });
  }
};

// User đánh dấu đã đọc
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({ message: "Không tìm thấy thông báo" });
    }

    if (notification.user && notification.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Không có quyền sửa thông báo này" });
    }

    notification.isRead = true;
    await notification.save();

    res.json({ message: "Đã đánh dấu thông báo là đã đọc", notification });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi cập nhật thông báo", error: error.message });
  }
};

module.exports = { sendNotificationToUser, sendNotificationToAll, getMyNotifications, markAsRead };
