const express = require("express");
const { updateInventory, getInventoryReport, exportInventoryToExcel } = require("../controllers/inventoryController");
const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

const router = express.Router();

// Cập nhật tồn kho
router.put("/:id", auth, admin, updateInventory);

// Xem báo cáo tồn kho
router.get("/report", auth, admin, getInventoryReport);

// Xuất báo cáo tồn kho ra Excel
router.get("/export", auth, admin, exportInventoryToExcel);

module.exports = router;
