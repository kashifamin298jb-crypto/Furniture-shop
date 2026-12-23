const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendOrderNotificationToAdmin(order) {
  try {
    const itemsList = order.items
      .map(
        (item) =>
          `<tr>
            <td style="padding:8px;border-bottom:1px solid #eee;">${item.name}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">Rs. ${item.price}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">Rs. ${item.price * item.quantity}</td>
          </tr>`
      )
      .join("");

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="background:#1a1a1a;color:#c9a962;padding:16px;margin:0;">🛒 New Order Received</h2>
        <div style="padding:20px;background:#faf8f5;">
          <h3 style="margin-top:0;">Customer Details</h3>
          <p><strong>Name:</strong> ${order.shippingAddress.fullName}</p>
          <p><strong>Email:</strong> ${order.guestEmail || order.shippingAddress.email || "—"}</p>
          <p><strong>Phone:</strong> ${order.guestPhone || order.shippingAddress.phone}</p>
          <p><strong>Address:</strong> ${order.shippingAddress.street}, ${order.shippingAddress.city}</p>
          <p><strong>Payment:</strong> ${order.paymentMethod}</p>
          <p><strong>Order ID:</strong> #${order._id.toString().slice(-6)}</p>
          <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <div style="padding:20px;">
          <h3>Order Items</h3>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#f0f0f0;">
                <th style="padding:8px;text-align:left;">Item</th>
                <th style="padding:8px;text-align:center;">Qty</th>
                <th style="padding:8px;text-align:right;">Price</th>
                <th style="padding:8px;text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsList}
            </tbody>
          </table>
          <h2 style="text-align:right;color:#c9a962;">Total: Rs. ${order.totalAmount}</h2>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"FurnitureShop" <${process.env.SMTP_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject: `🛒 New Order #${order._id.toString().slice(-6)} — Rs. ${order.totalAmount}`,
      html,
    });

    console.log("✅ Order notification email sent to admin");
  } catch (err) {
    console.error("❌ Email send failed:", err.message);
  }
}

async function sendOrderConfirmationToCustomer(order) {
  try {
    const itemsList = order.items
      .map(
        (item) =>
          `<tr>
            <td style="padding:8px;border-bottom:1px solid #eee;">${item.name}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">Rs. ${item.price * item.quantity}</td>
          </tr>`
      )
      .join("");

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="background:#1a1a1a;color:#c9a962;padding:16px;margin:0;">🛒 Order Confirmed</h2>
        <div style="padding:20px;background:#faf8f5;">
          <p>Assalam-o-Alaikum ${order.shippingAddress.fullName},</p>
          <p>Aap ka order successfully place ho gaya hai. Hum jald aap se rabta karenge.</p>
          <p><strong>Order ID:</strong> #${order._id.toString().slice(-6)}</p>
          <p><strong>Total:</strong> Rs. ${order.totalAmount}</p>
          <p><strong>Payment:</strong> ${order.paymentMethod}</p>
        </div>
        <div style="padding:20px;">
          <h3>Order Items</h3>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#f0f0f0;">
                <th style="padding:8px;text-align:left;">Item</th>
                <th style="padding:8px;text-align:center;">Qty</th>
                <th style="padding:8px;text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>${itemsList}</tbody>
          </table>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"FurnitureShop" <${process.env.SMTP_USER}>`,
      to: order.guestEmail || order.shippingAddress.email,
      subject: `Order Confirmed #${order._id.toString().slice(-6)} — FurnitureShop`,
      html,
    });

    console.log("✅ Order confirmation email sent to customer");
  } catch (err) {
    console.error("❌ Customer email failed:", err.message);
  }
}

async function sendContactMessage({ name, email, message }) {
  try {
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="background:#1a1a1a;color:#c9a962;padding:16px;margin:0;">📩 New Contact Message</h2>
        <div style="padding:20px;background:#faf8f5;">
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Message:</strong></p>
          <p style="background:#fff;padding:12px;border-radius:8px;">${message}</p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"FurnitureShop" <${process.env.SMTP_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject: `📩 New Contact Message from ${name}`,
      html,
    });

    console.log("✅ Contact message email sent");
  } catch (err) {
    console.error("❌ Contact email failed:", err.message);
    throw new Error("Message send nahi hua. Dobara koshish karein.");
  }
}
async function sendReturnEmails(request, order) {
  const ref = String(request._id).slice(-8);
  const orderRef = String(order._id).slice(-6);
  const pending = request.status === "Pending";
  const summary = [
    "FurnitureShop · Return #" + ref + " for order #" + orderRef,
    "Status: " + request.status,
    pending ? "Your request has been received for review." : request.response,
    "Please confirm collection and payment arrangements with the shop before sending furniture back.",
    "Questions? Call 0307 5403101.",
  ].join("\n\n");
  const site = (process.env.STOREFRONT_URL || "https://furniture-shop-298.vercel.app").replace(/\/$/, "");
  async function send(to, text) {
    if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(to || "")) return false;
    try {
      const result = await transporter.sendMail({
        from: `"FurnitureShop" <${process.env.SMTP_USER}>`,
        to, subject: "Return #" + ref + " · " + request.status, text,
      });
      return !!result.accepted?.length;
    } catch (error) {
      console.error("Return notification failed", ref, error.code);
      return false;
    }
  }
  const [admin, customer] = await Promise.all([
    send(process.env.ADMIN_EMAIL, "Order #" + orderRef + " · " + request.status +
      "\n\nReview this request in Return Management:\n" + site + "/admin/returns"),
    send(order.shippingAddress?.email || order.guestEmail, summary + "\n\n" + site + "/track-order"),
  ]);
  return {admin, customer};
}

module.exports = {
  sendOrderNotificationToAdmin,
  sendOrderConfirmationToCustomer,
  sendContactMessage,
  sendReturnEmails,
};