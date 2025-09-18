const express = require("express");
const router = express.Router();

const { protect } = require("../middlewares/auth");
const admin = require("../middlewares/admin");
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  vnpayReturn,
} = require("../controllers/orderController");

// User
router.post("/", protect, createOrder);
router.get("/my-orders", protect, getMyOrders);
// VNPAY call back
router.get("/vnpay_return", vnpayReturn);
// Admin
router.get("/", protect, admin, getAllOrders);
router.put("/:id", protect, admin, updateOrderStatus);

module.exports = router;
