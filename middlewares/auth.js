const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // gán userId vào request để controller sử dụng
      req.user = decoded;
      next();
    } catch (error) {
      return res.status(401).json({ message: "Token không hợp lệ" });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Không có token" });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    return res.status(403).json({ message: "Không có quyền admin" });
  }
};

module.exports = { protect, admin };
