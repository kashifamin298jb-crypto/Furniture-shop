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

    const order = await Order.create({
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

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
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