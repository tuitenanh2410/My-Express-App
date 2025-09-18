const express = require("express");
const { getRevenueStats, getTopProducts, getTopCustomers, exportRevenueExcel } = require("../controllers/dashboardController");
const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

const router = express.Router();

router.get("/revenue", auth, admin, getRevenueStats);
router.get("/top-products", auth, admin, getTopProducts);
router.get("/top-customers", auth, admin, getTopCustomers);
router.get("/revenue/export", auth, admin, exportRevenueExcel);

module.exports = router;
