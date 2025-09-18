// models/Product.js
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
  stock: { type: Number, default: 0 }, // số lượng tồn kho
  lowStockThreshold: { type: Number, default: 10 } // ngưỡng cảnh báo
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);
