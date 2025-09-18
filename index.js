require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");

const app = express();
const port = process.env.PORT || 3000;
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/payment"); 
const adminRoutes = require("./routes/admin");
const couponRoutes = require("./routes/coupon");
const promotionRoutes = require("./routes/promotion");
const wishlistRoutes = require("./routes/wishlist");
const reviewRoutes = require("./routes/review");
const notificationRoutes = require("./routes/notification");






const dotenv = require("dotenv");
dotenv.config();

// Middleware
app.use(express.json());

// Kết nối DB
connectDB();

// Route đơn giản
app.get("/", (req, res) => {
  res.send("Ecommerce API is running with MongoDB connected!");
});

// Chạy server
app.listen(port, () => {
  console.log(`Server chạy tại http://localhost:${port}`);
});
// Route user
app.use("/api/users", userRoutes);
// Route products
app.use("/api/products", productRoutes);
// Route cart
app.use("/api/cart", cartRoutes);
// Route orders
app.use("/api/orders", orderRoutes);
//
app.use("/api/payment", paymentRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/coupons", couponRoutes);

app.use("/api/promotions", promotionRoutes);

app.use("/api/wishlist", wishlistRoutes);

app.use("/api/reviews", reviewRoutes);

app.use("/api/notifications", notificationRoutes);
