const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");
const adminController = require("../controllers/adminController");

// Users
router.get("/users", auth, admin, adminController.getAllUsers);

// Products
router.post("/products", auth, admin, adminController.createProduct);
router.put("/products/:id", auth, admin, adminController.updateProduct);
router.delete("/products/:id", auth, admin, adminController.deleteProduct);

// Categories
router.post("/categories", auth, admin, adminController.createCategory);
router.get("/categories", auth, admin, adminController.getCategories);
router.delete("/categories/:id", auth, admin, adminController.deleteCategory);

// Orders
router.get("/orders", auth, admin, adminController.getAllOrders);
router.put("/orders/:id", auth, admin, adminController.updateOrderStatus);

// Revenue
router.get("/revenue", auth, admin, adminController.revenueStats);
router.get("/revenue/export", auth, admin, adminController.exportRevenueExcel);

module.exports = router;
