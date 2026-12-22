const express = require("express");
const router = express.Router();
const { sendContactMessage } = require("../utils/sendOrderEmail");

router.post("/", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Sab fields zaroori hain" });
    }

    await sendContactMessage({ name, email, message });
    res.json({ message: "Message bhej diya gaya" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;