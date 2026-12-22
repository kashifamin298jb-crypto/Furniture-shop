import { useLocation, Link } from "react-router-dom";

export default function OrderSuccess() {
  const location = useLocation();
  const order = location.state?.order;

  return (
    <div className="bg-cream min-h-screen py-20 text-center px-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg p-8">
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="font-heading text-3xl mb-2">Order Confirmed!</h1>
        <p className="text-gray-500 mb-6">
          Aap ka order successfully place ho gaya hai.
        </p>

        {order && (
          <div className="bg-cream rounded-xl p-4 text-sm space-y-2 mb-6 text-left">
            <div className="flex justify-between">
              <span className="text-gray-500">Order ID</span>
              <span className="font-medium">#{order._id?.slice(-6)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Total</span>
              <span className="font-bold text-accent">Rs. {order.totalAmount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Payment</span>
              <span className="font-medium">{order.paymentMethod}</span>
            </div>
          </div>
        )}

        <p className="text-sm text-gray-500 mb-6">
          Hum aap ko order confirmation ke liye contact karenge.
        </p>
        <p className="text-sm text-gray-500 mb-6">
  Confirmation email aap ke email par bhej di gayi hai.
</p>

        {order?.guestTrackingSaved && (
          <p className="mb-6 text-sm">
            Isi browser mein chat khol kar “Track my order” dabayein.
            Browser data clear karne se guest tracking hat jayegi.
          </p>
        )}

        <Link
          to="/"
          className="inline-block bg-primary text-white px-8 py-3 rounded-full font-medium hover:bg-primary-light transition"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}