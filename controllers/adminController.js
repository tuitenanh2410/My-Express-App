const Product = require("../models/Product");
const Category = require("../models/Category");
const Order = require("../models/Order");
const User = require("../models/User");
const ExcelJS = require("exceljs");

// ================= USERS =================
// Lấy danh sách tất cả user
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password"); // ẩn password
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách user", error: error.message });
  }
};

// ================= PRODUCTS =================
const createProduct = async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
    if (!name || !description || !price || !category) {
      return res.status(400).json({ message: "Thiếu thông tin sản phẩm" });
    }

    const newProduct = new Product({ name, description, price, category });
    await newProduct.save();

    res.status(201).json({ message: "Tạo sản phẩm thành công", product: newProduct });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi tạo sản phẩm", error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });

    res.json({ message: "Cập nhật sản phẩm thành công", product });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi cập nhật sản phẩm", error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });

    res.json({ message: "Xóa sản phẩm thành công" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi xóa sản phẩm", error: error.message });
  }
};

// ================= CATEGORIES =================
const createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: "Tên danh mục không được để trống" });

    const category = new Category({ name });
    await category.save();

    res.status(201).json({ message: "Tạo danh mục thành công", category });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi tạo danh mục", error: error.message });
  }
};

const getCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy danh mục", error: error.message });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: "Không tìm thấy danh mục" });

    res.json({ message: "Xóa danh mục thành công" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi xóa danh mục", error: error.message });
  }
};

// ================= ORDERS =================
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("items.product", "name price");
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy đơn hàng", error: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Không tìm thấy đơn hàng" });

    order.status = req.body.status || order.status;
    await order.save();

    res.json({ message: "Cập nhật trạng thái đơn hàng thành công", order });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi cập nhật đơn hàng", error: error.message });
  }
};

// ================= REVENUE =================
const revenueStats = async (req, res) => {
  try {
    const { type } = req.query; // day, month, year

    let groupBy;
    if (type === "day") groupBy = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
    else if (type === "month") groupBy = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
    else groupBy = { $dateToString: { format: "%Y", date: "$createdAt" } };

    const stats = await Order.aggregate([
      { $match: { status: "Đã giao" } },
      { $group: { _id: groupBy, totalRevenue: { $sum: "$totalAmount" } } },
      { $sort: { _id: 1 } },
    ]);

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi thống kê doanh thu", error: error.message });
  }
};

const exportRevenueExcel = async (req, res) => {
  try {
    const orders = await Order.find({ status: "Đã giao" }).populate("user", "name email");

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Revenue Report");

    sheet.columns = [
      { header: "Mã đơn", key: "id", width: 25 },
      { header: "Khách hàng", key: "user", width: 25 },
      { header: "Email", key: "email", width: 25 },
      { header: "Tổng tiền", key: "totalAmount", width: 15 },
      { header: "Ngày tạo", key: "createdAt", width: 20 },
    ];

    orders.forEach((order) => {
      sheet.addRow({
        id: order._id.toString(),
        user: order.user?.name || "N/A",
        email: order.user?.email || "N/A",
        totalAmount: order.totalAmount,
        createdAt: order.createdAt.toISOString().slice(0, 19).replace("T", " "),
      });
    });

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=revenue.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi xuất Excel", error: error.message });
  }
};

module.exports = {
  getAllUsers,
  createProduct,
  updateProduct,
  deleteProduct,
  createCategory,
  getCategories,
  deleteCategory,
  getAllOrders,
  updateOrderStatus,
  revenueStats,
  exportRevenueExcel,
};
