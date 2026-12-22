const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { configure, createPayment } = require("pk-pay");

configure({
  environment: "sandbox",
  jazzcash: {
    merchantId: process.env.JAZZCASH_MERCHANT_ID,
    password: process.env.JAZZCASH_PASSWORD,
    integritySalt: process.env.JAZZCASH_INTEGRITY_SALT,
  },
  easypaisa: {
    method: "rest",
    storeId: process.env.EASYPAISA_STORE_ID,
    username: process.env.EASYPAISA_USERNAME,
    password: process.env.EASYPAISA_PASSWORD,
    privateKey: process.env.EASYPAISA_PRIVATE_KEY,
  },
});

router.post("/create", protect, async (req, res) => {
  try {
    const { amount, provider, orderId } = req.body;

    const payment = await createPayment({
      provider, // "jazzcash" ya "easypaisa"
      amount: amount * 100, // paisa mein
      currency: "PKR",
      description: `Order #${orderId}`,
      returnUrl: "http://localhost:5001/api/payments/callback",
      customerPhone: req.user.phone || "03001234567",
    });

    res.json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;