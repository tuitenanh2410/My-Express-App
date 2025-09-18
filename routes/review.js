const express = require("express");
const { addReview, getProductReviews, getAllReviews, approveReview } = require("../controllers/reviewController");
const { verifyToken } = require("../middlewares/authMiddleware");
const admin = require("../middlewares/admin");

const router = express.Router();

// User gửi review
router.post("/", verifyToken, addReview);

// User xem review của 1 sản phẩm
router.get("/product/:productId", getProductReviews);

// Admin xem tất cả review
router.get("/", verifyToken, admin, getAllReviews);

// Admin duyệt review
router.put("/:id/approve", verifyToken, admin, approveReview);

module.exports = router;
