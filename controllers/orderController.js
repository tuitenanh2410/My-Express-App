const Order = require("../models/Order");
const Cart = require("../models/Cart");
const qs = require("qs");
const crypto = require("crypto");
const Product = require("../models/Product");
// 🛒 Tạo đơn hàng từ giỏ hàng
const createOrder = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Giỏ hàng trống, không thể đặt hàng" });
    }

    const totalAmount = cart.items.reduce(
      (acc, item) => acc + item.product.price * item.quantity,
      0
    );

    const order = new Order({
      user: req.user.id,
      items: cart.items,
      totalAmount,
      paymentMethod: req.body.paymentMethod || "cod",
    });

    await order.save();

    // clear giỏ hàng sau khi đặt
    cart.items = [];
    await cart.save();

    // COD: trả về luôn
    if (order.paymentMethod === "cod") {
      return res.status(201).json({ message: "Đặt hàng thành công (COD)", order });
    }

    // VNPAY: trả về link thanh toán
    if (order.paymentMethod === "vnpay") {
      const vnpUrl = createVnpayUrl(order, req);
      return res.status(200).json({ message: "Chuyển hướng VNPAY", url: vnpUrl });
    }

    res.status(201).json({ message: "Tạo đơn hàng thành công", order });
  } catch (error) {
    res.status(500).json({ message: "Tạo đơn hàng thất bại", error: error.message });
  }
};

// 📌 Tạo URL thanh toán VNPAY
const createVnpayUrl = (order, req) => {
  const vnp_TmnCode = process.env.VNP_TMNCODE;
  const vnp_HashSecret = process.env.VNP_HASHSECRET;
  const vnp_Url = process.env.VNP_URL;
  const returnUrl = process.env.VNP_RETURNURL;

  let date = new Date();
  let createDate = date.toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);

  const vnp_Params = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: vnp_TmnCode,
    vnp_Amount: order.totalAmount * 100, // VNPAY yêu cầu VND x100
    vnp_CurrCode: "VND",
    vnp_TxnRef: order._id.toString(),
    vnp_OrderInfo: `Thanh toan don hang #${order._id}`,
    vnp_OrderType: "other",
    vnp_Locale: "vn",
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: req.ip,
    vnp_CreateDate: createDate,
  };

  const sorted = sortObject(vnp_Params);
  const signData = qs.stringify(sorted, { encode: false });
  const hmac = crypto.createHmac("sha512", vnp_HashSecret);
  const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

  return `${vnp_Url}?${qs.stringify(sorted, { encode: false })}&vnp_SecureHash=${signed}`;
};

// 📌 VNPAY callback sau thanh toán
const vnpayReturn = async (req, res) => {
  const vnp_Params = req.query;
  const secureHash = vnp_Params["vnp_SecureHash"];

  delete vnp_Params["vnp_SecureHash"];
  delete vnp_Params["vnp_SecureHashType"];

  const sorted = sortObject(vnp_Params);
  const signData = qs.stringify(sorted, { encode: false });
  const hmac = crypto.createHmac("sha512", process.env.VNP_HASHSECRET);
  const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

  if (secureHash === signed) {
    const orderId = vnp_Params["vnp_TxnRef"];
    const rspCode = vnp_Params["vnp_ResponseCode"];

    if (rspCode === "00") {
      await Order.findByIdAndUpdate(orderId, { status: "paid" });
      return res.json({ message: "Thanh toán VNPAY thành công" });
    } else {
      return res.json({ message: "Thanh toán thất bại", code: rspCode });
    }
  } else {
    res.status(400).json({ message: "Sai chữ ký VNPAY" });
  }
};

// 📌 Lấy đơn hàng của user
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).populate("items.product");
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy đơn hàng", error: error.message });
  }
};

// 📌 Admin lấy tất cả đơn hàng
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate("user", "name email");
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// 📌 Admin cập nhật trạng thái đơn hàng
const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("items.product");
    if (!order) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    const oldStatus = order.status;
    const newStatus = req.body.status || oldStatus;

    // Nếu chuyển trạng thái sang confirmed/paid thì trừ tồn kho
    if ((newStatus === "confirmed" || newStatus === "paid") && oldStatus !== newStatus) {
      for (let item of order.items) {
        const product = await Product.findById(item.product._id);
        if (!product) {
          return res.status(404).json({ message: `Không tìm thấy sản phẩm ${item.product.name}` });
        }
        if (product.stock < item.quantity) {
          return res.status(400).json({ message: `Sản phẩm ${product.name} không đủ hàng` });
        }
        product.stock -= item.quantity;
        await product.save();
      }
    }

    // Nếu đổi từ paid sang canceled thì hoàn lại kho
    if (oldStatus === "paid" && newStatus === "canceled") {
      for (let item of order.items) {
        const product = await Product.findById(item.product._id);
        if (product) {
          product.stock += item.quantity;
          await product.save();
        }
      }
    }

    order.status = newStatus;
    await order.save();

    res.json({ message: "Cập nhật trạng thái đơn hàng thành công", order });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi cập nhật đơn hàng", error: error.message });
  }
};



// 📌 Hàm sắp xếp object cho VNPAY
function sortObject(obj) {
  const sorted = {};
  const keys = Object.keys(obj).sort();
  keys.forEach((key) => (sorted[key] = obj[key]));
  return sorted;
}

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  vnpayReturn,
};
