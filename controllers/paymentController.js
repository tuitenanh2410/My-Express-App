const qs = require("qs");
const crypto = require("crypto");

function sortObject(obj) {
  const sorted = {};
  const keys = Object.keys(obj).sort();
  keys.forEach((key) => {
    sorted[key] = obj[key];
  });
  return sorted;
}

// Tạo URL thanh toán VNPAY
const createPaymentUrl = (req, res) => {
  try {
    const ipAddr =
      req.headers["x-forwarded-for"] ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress;

    const tmnCode = process.env.VNP_TMN_CODE;
    const secretKey = process.env.VNP_HASH_SECRET;
    const vnpUrl = process.env.VNP_URL;
    const returnUrl = process.env.VNP_RETURNURL;

    const date = new Date();
    const createDate = date.toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
    const orderId = date.getTime().toString();

    // ✅ amount là giá trị thực tế từ client (VD: 11000 VND)
    let amount = req.body.amount;
    if (!amount || isNaN(amount)) {
      return res.status(400).json({ message: "Số tiền không hợp lệ" });
    }

    const bankCode = req.body.bankCode || "";

    let vnp_Params = {};
    vnp_Params["vnp_Version"] = "2.1.0";
    vnp_Params["vnp_Command"] = "pay";
    vnp_Params["vnp_TmnCode"] = tmnCode;
    vnp_Params["vnp_Locale"] = "vn";
    vnp_Params["vnp_CurrCode"] = "VND";
    vnp_Params["vnp_TxnRef"] = orderId;
    vnp_Params["vnp_OrderInfo"] = "Thanh toan don hang test";
    vnp_Params["vnp_OrderType"] = "other";

    // ✅ VNPAY yêu cầu nhân 100
    vnp_Params["vnp_Amount"] = parseInt(amount, 10) * 100;

    vnp_Params["vnp_ReturnUrl"] = returnUrl;
    vnp_Params["vnp_IpAddr"] = ipAddr;
    vnp_Params["vnp_CreateDate"] = createDate;

    if (bankCode !== "") {
      vnp_Params["vnp_BankCode"] = bankCode;
    }

    vnp_Params = sortObject(vnp_Params);

    const signData = qs.stringify(vnp_Params, { encode: false });
    const hmac = crypto.createHmac("sha512", secretKey);
    const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

    vnp_Params["vnp_SecureHash"] = signed;

    const paymentUrl =
      vnpUrl + "?" + qs.stringify(vnp_Params, { encode: false });

    res.json({ paymentUrl });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi tạo payment URL", error: error.message });
  }
};

// Xử lý khi VNPAY redirect về
const vnpayReturn = (req, res) => {
  try {
    let vnp_Params = { ...req.query };

    const secureHash = vnp_Params["vnp_SecureHash"];
    delete vnp_Params["vnp_SecureHash"];
    delete vnp_Params["vnp_SecureHashType"];

    vnp_Params = sortObject(vnp_Params);

    const signData = qs.stringify(vnp_Params, { encode: false });
    const secretKey = process.env.VNP_HASH_SECRET;
    const hmac = crypto.createHmac("sha512", secretKey);
    const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

    if (secureHash === signed) {
      return res.json({
        message: "Giao dịch hợp lệ",
        data: vnp_Params,
      });
    } else {
      return res.status(400).json({
        message: "Sai chữ ký",
        data: vnp_Params,
      });
    }
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi xử lý vnpay return", error: error.message });
  }
};

module.exports = { createPaymentUrl, vnpayReturn };
