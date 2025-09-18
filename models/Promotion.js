const mongoose = require("mongoose");

const promotionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  discountType: {
    type: String,
    enum: ["percent", "fixed"], // % hoặc số tiền
    required: true
  },
  discountValue: {
    type: Number,
    required: true
  },
  applicableProducts: [
    { type: mongoose.Schema.Types.ObjectId, ref: "Product" }
  ],
  applicableCategories: [
    { type: mongoose.Schema.Types.ObjectId, ref: "Category" }
  ],
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model("Promotion", promotionSchema);
