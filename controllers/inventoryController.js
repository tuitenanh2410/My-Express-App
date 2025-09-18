// controllers/inventoryController.js
const Product = require("../models/Product");
const ExcelJS = require("exceljs");

// Cập nhật tồn kho sản phẩm
const updateInventory = async (req, res) => {
  try {
    const { stock } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { stock },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    res.json({ message: "Cập nhật tồn kho thành công", product });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi cập nhật tồn kho", error: error.message });
  }
};

// Xem báo cáo tồn kho
const getInventoryReport = async (req, res) => {
  try {
    const products = await Product.find({}, "name stock price category lowStockThreshold");

    const report = products.map((p) => ({
      productId: p._id,
      name: p.name,
      category: p.category,
      stock: p.stock,
      price: p.price,
      totalValue: p.stock * p.price,
      lowStock: p.stock <= (p.lowStockThreshold || 5),
    }));

    const lowStockItems = report.filter((r) => r.lowStock);

    res.json({ message: "Báo cáo tồn kho", products: report, lowStockItems });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi lấy báo cáo tồn kho", error: error.message });
  }
};

// Xuất báo cáo tồn kho ra Excel
const exportInventoryToExcel = async (req, res) => {
  try {
    const products = await Product.find({}, "name stock price category lowStockThreshold");

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Báo cáo tồn kho");

    // Tiêu đề cột
    worksheet.columns = [
      { header: "ID", key: "id", width: 25 },
      { header: "Tên sản phẩm", key: "name", width: 30 },
      { header: "Danh mục", key: "category", width: 20 },
      { header: "Số lượng tồn", key: "stock", width: 15 },
      { header: "Giá", key: "price", width: 20 },
      { header: "Tổng giá trị", key: "totalValue", width: 20 },
      { header: "Cảnh báo hết hàng", key: "lowStock", width: 20 }
    ];

    // Ghi dữ liệu
    products.forEach((p) => {
      worksheet.addRow({
        id: p._id.toString(),
        name: p.name,
        category: p.category,
        stock: p.stock,
        price: p.price,
        totalValue: p.stock * p.price,
        lowStock: p.stock <= (p.lowStockThreshold || 5) ? "⚠️ Cần nhập thêm" : "OK"
      });
    });

    // Xuất file
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", "attachment; filename=inventory_report.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi xuất Excel", error: error.message });
  }
};

module.exports = { updateInventory, getInventoryReport, exportInventoryToExcel };
