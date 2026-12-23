import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { showToast } from "../components/Toast";

export default function Checkout() {
  const { cart, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: "",
    street: "",
    city: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Confirmation popup dikhayein
  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setShowConfirm(true);
  };

  // Order confirm karein
 const confirmOrder = async () => {
  setShowConfirm(false);
  setPlacing(true);
  try {
    const items = cart.map((item) => ({
      product: item._id,
      quantity: item.quantity,
    }));

    const res = await api.post("/orders", {
      items,
      shippingAddress: {
        fullName: form.fullName,
        phone: form.phone,
        email: form.email,
        street: form.street,
        city: form.city,
      },
      paymentMethod,
      guestEmail: form.email,
      guestPhone: form.phone,
    });

    if (res.data.trackingToken) {
      try {
        const receipts = JSON.parse(localStorage.getItem("guestReceipts") || "[]");
        localStorage.setItem("guestReceipts", JSON.stringify([res.data.trackingToken, ...receipts].slice(0, 20)));
        res.data.guestTrackingSaved = true;
      } catch {
        // Storage restrictions must not turn a completed purchase into a retry.
      }
      delete res.data.trackingToken;
    }
    clearCart();
    showToast("Order place ho gaya! 🎉", "success");
    navigate("/order-success", { state: { order: res.data } });   // ← order data ke saath
  } catch (err) {
    setError(err.response?.data?.error || "Order failed");
  } finally {
    setPlacing(false);
  }
};

  if (cart.length === 0) {
    return (
      <div className="bg-cream min-h-screen py-20 text-center">
        <h1 className="font-heading text-3xl mb-4">Checkout</h1>
        <p className="text-gray-500 mb-4">Cart khali hai. Pehle products add karein.</p>
        <button
          onClick={() => navigate("/shop")}
          className="bg-primary text-white px-6 py-2 rounded-full hover:bg-primary-light transition"
        >
          Shop Now
        </button>
      </div>
    );
  }

  const paymentOptions = [
    { id: "COD", label: "Cash on Delivery", icon: "💵", desc: "Pay when you receive" },
    { id: "JazzCash", label: "JazzCash", icon: "📱", desc: "Mobile wallet payment" },
    { id: "EasyPaisa", label: "EasyPaisa", icon: "💚", desc: "Mobile wallet payment" },
  ];

  return (
    <div className="bg-cream min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-accent uppercase tracking-widest text-sm mb-2">Almost There</p>
          <h1 className="font-heading text-3xl md:text-4xl">Checkout</h1>
          {!user && (
            <p className="text-sm text-gray-500 mt-2">
              Guest checkout — order ke liye login zaroori nahi
            </p>
          )}
        </div>

        <div className="grid md:grid-cols-5 gap-8">
          {/* Left: Form */}
          <div className="md:col-span-3 space-y-6">
            {/* Shipping */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="font-heading text-xl mb-4">Shipping Address</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1">Full Name</label>
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">City</label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1">Street Address</label>
                  <input
                    name="street"
                    value={form.street}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
                  />
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="font-heading text-xl mb-4">Payment Method</h2>
              <div className="space-y-3">
                {paymentOptions.map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-center gap-4 p-4 rounded-lg border-2 cursor-pointer transition ${
                      paymentMethod === opt.id
                        ? "border-accent bg-accent/5"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={opt.id}
                      checked={paymentMethod === opt.id}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="accent-accent"
                    />
                    <span className="text-2xl">{opt.icon}</span>
                    <div>
                      <p className="font-medium">{opt.label}</p>
                      <p className="text-xs text-gray-500">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-xl p-6 shadow-sm sticky top-24">
              <h2 className="font-heading text-xl mb-4">Order Summary</h2>
              <div className="space-y-3 mb-4">
                {cart.map((item) => (
                  <div key={item._id} className="flex justify-between text-sm">
                    <span>
                      {item.name} <span className="text-gray-400">× {item.quantity}</span>
                    </span>
                    <span className="font-medium">Rs. {item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              <hr className="my-4" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-accent">Rs. {totalPrice}</span>
              </div>

              <div className="mt-5 text-sm text-stone-600 leading-6">
                <p>Our team confirms delivery charges and timing for your area. We review return requests for damaged or incorrect items.</p>
                <div className="flex flex-wrap gap-x-3 underline">
                  <Link target="_blank" to="/shipping-info">Shipping Info</Link>
                  <Link target="_blank" to="/returns">Returns</Link>
                  <Link target="_blank" to="/privacy-policy">Privacy Policy</Link>
                  <Link target="_blank" to="/terms-of-service">Terms of Service</Link>
                </div>
              </div>
              {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

              <button
                onClick={handleSubmit}
                disabled={placing}
                className="w-full mt-6 bg-primary text-white py-3 rounded-full font-medium hover:bg-primary-light transition disabled:opacity-50"
              >
                {placing ? "Placing order..." : "Place Order"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Popup */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <div className="text-center">
              <div className="text-5xl mb-3">📦</div>
              <h2 className="font-heading text-2xl mb-2">Confirm Your Order</h2>
              <p className="text-gray-500 text-sm mb-6">
                Kya aap yeh order place karna chahte hain?
              </p>
            </div>

            <div className="bg-cream rounded-xl p-4 text-sm space-y-2 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-500">Name</span>
                <span className="font-medium">{form.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Phone</span>
                <span className="font-medium">{form.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Email</span>
                <span className="font-medium">{form.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Payment</span>
                <span className="font-medium">{paymentMethod}</span>
              </div>
              <hr />
              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span className="text-accent">Rs. {totalPrice}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 border border-gray-300 py-2 rounded-full hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmOrder}
                className="flex-1 bg-accent text-primary py-2 rounded-full font-medium hover:bg-accent-light transition"
              >
                Confirm Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}