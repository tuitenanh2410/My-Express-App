const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const router = express.Router();

const { protect, admin } = require("../middlewares/auth");
const { getUserProfile, getAllUsers } = require("../controllers/userController");

// -------------------------
// Register
// -------------------------
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // kiểm tra user tồn tại chưa
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email đã tồn tại" });
    }

    // mã hoá mật khẩu
    const hashedPassword = await bcrypt.hash(password, 10);

    // tạo user mới
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: role || "user", // mặc định là user
    });

    await newUser.save();

    res.status(201).json({ message: "Đăng ký thành công", user: newUser });
  } catch (error) {
    res.status(500).json({ message: "Đăng ký thất bại", error: error.message });
  }
});

// -------------------------
// Login
// -------------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // tìm user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Sai email hoặc mật khẩu" });
    }

    // so sánh mật khẩu
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Sai email hoặc mật khẩu" });
    }

    // tạo token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Đăng nhập thành công",
      token,
    });
  } catch (error) {
    res.status(500).json({
      message: "Đăng nhập thất bại",
      error: error.message,
    });
  }
});

// -------------------------
// Routes bảo vệ (chỉ user đã login mới gọi được)
// -------------------------

// lấy profile user
router.get("/profile", protect, getUserProfile);

// chỉ admin mới xem được tất cả users
router.get("/", protect, admin, getAllUsers);

module.exports = router;
