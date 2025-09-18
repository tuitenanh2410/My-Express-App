const express = require("express");
const { sendNotificationToUser, sendNotificationToAll, getMyNotifications, markAsRead } = require("../controllers/notificationController");
const { verifyToken } = require("../middlewares/authMiddleware");
const admin = require("../middlewares/admin");

const router = express.Router();

// Admin gửi thông báo
router.post("/user", verifyToken, admin, sendNotificationToUser);
router.post("/all", verifyToken, admin, sendNotificationToAll);

// User xem thông báo
router.get("/me", verifyToken, getMyNotifications);

// User đánh dấu đã đọc
router.put("/:id/read", verifyToken, markAsRead);

module.exports = router;
