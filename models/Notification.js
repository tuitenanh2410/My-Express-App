const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // có thể null nếu gửi cho tất cả
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ["order", "review", "system"], default: "system" },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Notification", notificationSchema);
