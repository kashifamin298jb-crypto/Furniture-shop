import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/orders/my")
      .then((res) => setOrders(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const statusColors = {
    Processing: "bg-yellow-100 text-yellow-700",
    Shipped: "bg-blue-100 text-blue-700",
    Delivered: "bg-green-100 text-green-700",
    Cancelled: "bg-red-100 text-red-700",
  };

  if (loading) {
    return <p className="text-center py-20">Loading...</p>;
  }

  if (orders.length === 0) {
    return (
      <div className="bg-cream min-h-screen py-20 text-center">
        <div className="text-6xl mb-4">📦</div>
        <h1 className="font-heading text-3xl mb-4">Koi Order Nahi</h1>
        <p className="text-gray-500 mb-8">Abhi tak koi order place nahi kiya.</p>
        <Link
          to="/shop"
          className="inline-block bg-primary text-white px-8 py-3 rounded-full hover:bg-primary-light transition"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-cream min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-accent uppercase tracking-widest text-sm mb-2">History</p>
          <h1 className="font-heading text-3xl md:text-4xl">My Orders</h1>
        </div>

        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                <div>
                  <p className="font-medium">Order #{order._id.slice(-6)}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <span
                  className={`text-xs px-3 py-1 rounded-full font-medium ${
                    statusColors[order.orderStatus] || "bg-gray-100 text-gray-700"
                  }`}
                >
                  {order.orderStatus}
                </span>
              </div>

              <div className="space-y-2 border-t border-b border-gray-100 py-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>
                      {item.name} <span className="text-gray-400">× {item.quantity}</span>
                    </span>
                    <span>Rs. {item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-between items-center gap-2 pt-4 text-sm">
                <span className="text-gray-500">
                  Payment: <span className="font-medium">{order.paymentMethod}</span> ({order.paymentStatus})
                </span>
                <span className="font-bold text-lg text-accent">Rs. {order.totalAmount}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}