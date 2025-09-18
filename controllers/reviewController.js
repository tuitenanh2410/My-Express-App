const Review = require("../models/Review");

// User thêm review
const addReview = async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;

    const review = new Review({
      user: req.user.id,
      product: productId,
      rating,
      comment,
      isApproved: false
    });

    await review.save();
    res.status(201).json({ message: "Review đã gửi, chờ admin duyệt", review });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi thêm review", error: error.message });
  }
};

// Lấy review của 1 sản phẩm (chỉ review đã được duyệt)
const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const reviews = await Review.find({ product: productId, isApproved: true })
      .populate("user", "name");

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy review", error: error.message });
  }
};

// Admin lấy tất cả review (bao gồm chưa duyệt)
const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name email")
      .populate("product", "name price");

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách review", error: error.message });
  }
};

// Admin duyệt review
const approveReview = async (req, res) => {
  try {
    const { id } = req.params;
    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({ message: "Không tìm thấy review" });
    }

    review.isApproved = true;
    await review.save();

    res.json({ message: "Đã duyệt review", review });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi duyệt review", error: error.message });
  }
};

module.exports = { addReview, getProductReviews, getAllReviews, approveReview };
