import { useEffect, useState } from "react";
import api from "../../api/axios";
import { Link } from "react-router-dom";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    const res = await api.get("/orders");
    setOrders(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (id, orderStatus, paymentStatus) => {
    try {
      await api.put(`/orders/${id}/status`, { orderStatus, paymentStatus });
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.error || "Update failed");
    }
  };

  const statusColors = {
    Processing: "bg-yellow-100 text-yellow-700",
    Shipped: "bg-blue-100 text-blue-700",
    Delivered: "bg-green-100 text-green-700",
    Cancelled: "bg-red-100 text-red-700",
  };

  if (loading) return <p className="text-center py-20">Loading...</p>;

  return (
    <div className="bg-cream min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <p className="text-accent uppercase tracking-widest text-sm">Admin Panel</p>
            <h1 className="font-heading text-3xl md:text-4xl">Orders</h1>
          </div>
          <Link
            to="/admin"
            className="border border-gray-300 px-5 py-2 rounded-full text-sm hover:bg-white transition"
          >
            ← Dashboard
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-xl p-10 text-center text-gray-500">
            Koi order nahi hai.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
                  <div>
                    <p className="font-medium">Order #{order._id.slice(-6)}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-sm text-gray-500">
                    👤 {order.user?.name} ({order.user?.email})
                  </div>
                </div>

                <div className="space-y-1 border-t border-b border-gray-100 py-3 text-sm">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex justify-between">
                      <span>{item.name} × {item.quantity}</span>
                      <span>Rs. {item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-4 text-sm">
                  <span className="font-bold text-accent">
                    Total: Rs. {order.totalAmount}
                  </span>
                  <span>Payment: {order.paymentMethod}</span>

                  <label className="flex items-center gap-2">
                    Order Status:
                    <select
                      value={order.orderStatus}
                      onChange={(e) =>
                        updateStatus(order._id, e.target.value, order.paymentStatus)
                      }
                      className="border border-gray-300 rounded-lg px-2 py-1 text-sm"
                    >
                      <option>Processing</option>
                      <option>Shipped</option>
                      <option>Delivered</option>
                      <option>Cancelled</option>
                    </select>
                  </label>

                  <label className="flex items-center gap-2">
                    Payment Status:
                    <select
                      value={order.paymentStatus}
                      onChange={(e) =>
                        updateStatus(order._id, order.orderStatus, e.target.value)
                      }
                      className="border border-gray-300 rounded-lg px-2 py-1 text-sm"
                    >
                      <option>Pending</option>
                      <option>Paid</option>
                      <option>Failed</option>
                    </select>
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}