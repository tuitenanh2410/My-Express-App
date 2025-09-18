const express = require("express");
const { addToWishlist, removeFromWishlist, getWishlist } = require("../controllers/wishlistController");
const { verifyToken } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/add", verifyToken, addToWishlist);
router.post("/remove", verifyToken, removeFromWishlist);
router.get("/", verifyToken, getWishlist);

module.exports = router;
