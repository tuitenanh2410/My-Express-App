const Coupon = require("../models/Coupon");

// Admin: tạo coupon
const createCoupon = async (req, res) => {
  try {
    const coupon = new Coupon(req.body);
    await coupon.save();
    res.status(201).json({ message: "Tạo coupon thành công", coupon });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi tạo coupon", error: error.message });
  }
};

// Admin: xem tất cả coupon
const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find();
    res.json(coupons);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách coupon", error: error.message });
  }
};

// Admin: cập nhật coupon
const updateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!coupon) return res.status(404).json({ message: "Không tìm thấy coupon" });
    res.json({ message: "Cập nhật thành công", coupon });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi cập nhật coupon", error: error.message });
  }
};

// Admin: xóa coupon
const deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ message: "Không tìm thấy coupon" });
    res.json({ message: "Xóa thành công" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi xóa coupon", error: error.message });
  }
};

// User: áp dụng coupon khi checkout
const applyCoupon = async (req, res) => {
  try {
    const { code, totalAmount } = req.body;

    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
    if (!coupon) return res.status(400).json({ message: "Mã giảm giá không hợp lệ" });

    const now = new Date();
    if (now < coupon.startDate || now > coupon.endDate) {
      return res.status(400).json({ message: "Mã giảm giá đã hết hạn hoặc chưa bắt đầu" });
    }

    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ message: "Mã giảm giá đã hết lượt sử dụng" });
    }

    let discount = 0;
    if (coupon.discountType === "percent") {
      discount = (totalAmount * coupon.discountValue) / 100;
    } else {
      discount = coupon.discountValue;
    }

    const finalAmount = Math.max(totalAmount - discount, 0);

    res.json({
      message: "Áp dụng mã giảm giá thành công",
      discount,
      finalAmount
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi áp dụng coupon", error: error.message });
  }
};

module.exports = {
  createCoupon,
  getCoupons,
  updateCoupon,
  deleteCoupon,
  applyCoupon
};
