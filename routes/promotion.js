const express = require("express");
const {
  createPromotion,
  getPromotions,
  updatePromotion,
  deletePromotion,
  applyPromotion
} = require("../controllers/promotionController");

const { verifyToken, isAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

// Admin
router.post("/", verifyToken, isAdmin, createPromotion);
router.get("/", verifyToken, isAdmin, getPromotions);
router.put("/:id", verifyToken, isAdmin, updatePromotion);
router.delete("/:id", verifyToken, isAdmin, deletePromotion);

// User áp dụng promotion
router.post("/apply", verifyToken, applyPromotion);

module.exports = router;
