const Wishlist = require("../models/Wishlist");

// Thêm sản phẩm vào wishlist
const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    let wishlist = await Wishlist.findOne({ user: req.user.id });
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user.id, products: [productId] });
    } else {
      if (!wishlist.products.includes(productId)) {
        wishlist.products.push(productId);
      }
    }
    await wishlist.save();

    res.json({ message: "Đã thêm vào wishlist", wishlist });
  } catch (error) {
    res.status(500).json({ message: "Lỗi thêm vào wishlist", error: error.message });
  }
};

// Xóa sản phẩm khỏi wishlist
const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    const wishlist = await Wishlist.findOne({ user: req.user.id });
    if (!wishlist) {
      return res.status(404).json({ message: "Wishlist không tồn tại" });
    }

    wishlist.products = wishlist.products.filter(
      (p) => p.toString() !== productId
    );
    await wishlist.save();

    res.json({ message: "Đã xóa khỏi wishlist", wishlist });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi xóa khỏi wishlist", error: error.message });
  }
};

// Lấy wishlist của user
const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user.id })
      .populate("products", "name price category");

    if (!wishlist) {
      return res.json({ products: [] });
    }

    res.json(wishlist);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy wishlist", error: error.message });
  }
};

module.exports = { addToWishlist, removeFromWishlist, getWishlist };
