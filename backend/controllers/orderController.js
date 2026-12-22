const { randomBytes, createHash } = require("node:crypto");
const trackingHash = token => createHash("sha256").update(token).digest("hex");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { sendOrderNotificationToAdmin, sendOrderConfirmationToCustomer } = require("../utils/sendOrderEmail");

// CREATE ORDER (guest ya logged-in)
exports.createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod = "COD", guestEmail, guestPhone } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: "Cart khali hai" });
    }

    let totalAmount = 0;
    const verifiedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ error: `Product not found: ${item.product}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ error: `${product.name} ka stock kam hai` });
      }

      verifiedItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.images?.[0] || "",
      });

      totalAmount += product.price * item.quantity;

      product.stock -= item.quantity;
      await product.save();
    }

    const userId = req.user?._id || null;

    const trackingToken = userId ? null : randomBytes(32).toString("hex");
    const order = await Order.create({
      trackingHash: trackingToken ? trackingHash(trackingToken) : undefined,
      user: userId,
      guestEmail: guestEmail || shippingAddress.email || "",
      guestPhone: guestPhone || shippingAddress.phone || "",
      items: verifiedItems,
      totalAmount,
      paymentMethod,
      shippingAddress,
    });

    // Admin ko email bhejein (order save hone ke baad)
    
  await sendOrderNotificationToAdmin(order);
await sendOrderConfirmationToCustomer(order);

    const receipt = order.toObject();
    delete receipt.trackingHash;
    res.status(201).json({ ...receipt, trackingToken });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Guest receipts grant access to status only. Never look up by short order ID.
exports.guestStatus = async (req, res) => {
  res.set("Cache-Control", "no-store");
  const tokens = req.body?.tokens;
  if (!Array.isArray(tokens) || !tokens.length || tokens.length > 20 ||
      !tokens.every(t => typeof t === "string" && /^[a-f0-9]{64}$/.test(t))) {
    return res.status(400).json({ error: "Invalid receipts" });
  }
  try {
    const orders = await Order.find({
      user: null, trackingHash: { $in: tokens.map(trackingHash) },
    }).select("orderStatus paymentStatus createdAt").sort({ createdAt: -1 });
    res.json(orders);
  } catch {
    res.status(500).json({ error: "Status unavailable" });
  }
};

// MY ORDERS (logged-in user ke apne orders)
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ALL ORDERS (admin only)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE ORDER STATUS (admin only)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus, paymentStatus } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus, paymentStatus },
      { new: true }
    );
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};