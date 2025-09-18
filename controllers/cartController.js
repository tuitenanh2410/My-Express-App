const Cart = require("../models/Cart");
const Product = require("../models/Product");

// Lấy giỏ hàng của user
const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");
    if (!cart) {
      return res.json({ message: "Giỏ hàng trống", items: [] });
    }
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// Thêm sản phẩm vào giỏ
const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity });
    }

    await cart.save();
    res.json({ message: "Thêm sản phẩm vào giỏ thành công", cart });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi thêm sản phẩm", error: error.message });
  }
};

// Xóa sản phẩm khỏi giỏ
const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: "Không tìm thấy giỏ hàng" });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    await cart.save();
    res.json({ message: "Xóa sản phẩm khỏi giỏ thành công", cart });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi xóa sản phẩm", error: error.message });
  }
};

// Cập nhật số lượng sản phẩm
const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: "Không tìm thấy giỏ hàng" });
    }

    const item = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (item) {
      item.quantity = quantity;
      await cart.save();
      res.json({ message: "Cập nhật số lượng thành công", cart });
    } else {
      res.status(404).json({ message: "Sản phẩm không có trong giỏ" });
    }
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi cập nhật giỏ", error: error.message });
  }
};

module.exports = { getCart, addToCart, removeFromCart, updateCartItem };
