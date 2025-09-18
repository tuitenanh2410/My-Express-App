const express = require("express");
const {
  createCoupon,
  getCoupons,
  updateCoupon,
  deleteCoupon,
  applyCoupon
} = require("../controllers/couponController");

const { verifyToken, isAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

// Admin
router.post("/", verifyToken, isAdmin, createCoupon);
router.get("/", verifyToken, isAdmin, getCoupons);
router.put("/:id", verifyToken, isAdmin, updateCoupon);
router.delete("/:id", verifyToken, isAdmin, deleteCoupon);

// User áp dụng coupon
router.post("/apply", verifyToken, applyCoupon);

module.exports = router;
