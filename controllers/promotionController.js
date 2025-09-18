const Promotion = require("../models/Promotion");
const Product = require("../models/Product");

// Admin: tạo promotion
const createPromotion = async (req, res) => {
  try {
    const promo = new Promotion(req.body);
    await promo.save();
    res.status(201).json({ message: "Tạo promotion thành công", promo });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi tạo promotion", error: error.message });
  }
};

// Admin: xem tất cả promotions
const getPromotions = async (req, res) => {
  try {
    const promos = await Promotion.find()
      .populate("applicableProducts", "name price")
      .populate("applicableCategories", "name");
    res.json(promos);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy promotions", error: error.message });
  }
};

// Admin: cập nhật promotion
const updatePromotion = async (req, res) => {
  try {
    const promo = await Promotion.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!promo) return res.status(404).json({ message: "Không tìm thấy promotion" });
    res.json({ message: "Cập nhật thành công", promo });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi cập nhật promotion", error: error.message });
  }
};

// Admin: xóa promotion
const deletePromotion = async (req, res) => {
  try {
    const promo = await Promotion.findByIdAndDelete(req.params.id);
    if (!promo) return res.status(404).json({ message: "Không tìm thấy promotion" });
    res.json({ message: "Xóa thành công" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi xóa promotion", error: error.message });
  }
};

// User: tính giá sau khuyến mãi
const applyPromotion = async (req, res) => {
  try {
    const { productId, categoryId, price } = req.body;
    const now = new Date();

    const promo = await Promotion.findOne({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
      $or: [
        { applicableProducts: productId },
        { applicableCategories: categoryId }
      ]
    });

    if (!promo) return res.json({ finalPrice: price, discount: 0 });

    let discount = 0;
    if (promo.discountType === "percent") {
      discount = (price * promo.discountValue) / 100;
    } else {
      discount = promo.discountValue;
    }

    const finalPrice = Math.max(price - discount, 0);

    res.json({
      message: "Áp dụng promotion thành công",
      promotion: promo.name,
      discount,
      finalPrice
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi áp dụng promotion", error: error.message });
  }
};

module.exports = {
  createPromotion,
  getPromotions,
  updatePromotion,
  deletePromotion,
  applyPromotion
};
