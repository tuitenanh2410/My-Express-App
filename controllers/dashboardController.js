// controllers/dashboardController.js
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const ExcelJS = require("exceljs");

// Thống kê doanh thu theo ngày / tháng / năm
const getRevenueStats = async (req, res) => {
  try {
    const { type } = req.query; // "day", "month", "year"

    let groupId = {};
    if (type === "day") {
      groupId = { year: { $year: "$createdAt" }, month: { $month: "$createdAt" }, day: { $dayOfMonth: "$createdAt" } };
    } else if (type === "month") {
      groupId = { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } };
    } else {
      groupId = { year: { $year: "$createdAt" } };
    }

    const stats = await Order.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: groupId,
          totalRevenue: { $sum: "$totalAmount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
    ]);

    res.json({ message: "Thống kê doanh thu", stats });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy thống kê doanh thu", error: error.message });
  }
};

// Top sản phẩm bán chạy
const getTopProducts = async (req, res) => {
  try {
    const stats = await Order.aggregate([
      { $match: { status: "completed" } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          totalSold: { $sum: "$items.quantity" },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      {
        $project: {
          _id: 0,
          productId: "$product._id",
          name: "$product.name",
          totalSold: 1,
        },
      },
    ]);

    res.json({ message: "Top sản phẩm bán chạy", stats });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy top sản phẩm", error: error.message });
  }
};

// Top khách hàng nhiều đơn nhất
const getTopCustomers = async (req, res) => {
  try {
    const stats = await Order.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: "$user",
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: "$totalAmount" },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 0,
          userId: "$user._id",
          name: "$user.name",
          email: "$user.email",
          totalOrders: 1,
          totalSpent: 1,
        },
      },
    ]);

    res.json({ message: "Top khách hàng", stats });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy top khách hàng", error: error.message });
  }
};

// Xuất thống kê doanh thu ra Excel
const exportRevenueExcel = async (req, res) => {
  try {
    const stats = await Order.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          totalRevenue: { $sum: "$totalAmount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Doanh thu");

    worksheet.columns = [
      { header: "Năm", key: "year", width: 10 },
      { header: "Tháng", key: "month", width: 10 },
      { header: "Doanh thu", key: "totalRevenue", width: 20 },
      { header: "Số đơn hàng", key: "count", width: 15 },
    ];

    stats.forEach((s) => {
      worksheet.addRow({
        year: s._id.year,
        month: s._id.month,
        totalRevenue: s.totalRevenue,
        count: s.count,
      });
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", "attachment; filename=revenue_report.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi xuất Excel", error: error.message });
  }
};

module.exports = { getRevenueStats, getTopProducts, getTopCustomers, exportRevenueExcel };
 