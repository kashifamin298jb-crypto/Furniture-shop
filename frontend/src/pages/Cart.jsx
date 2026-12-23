import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, totalPrice, totalItems } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
  navigate("/checkout");
};

  if (cart.length === 0) {
    return (
      <div className="bg-cream min-h-screen py-20 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h1 className="font-heading text-3xl mb-4">Cart Khali Hai</h1>
        <p className="text-gray-500 mb-8">Abhi tak koi product add nahi kiya.</p>
        <Link
          to="/shop"
          className="inline-block bg-primary text-white px-8 py-3 rounded-full font-medium hover:bg-primary-light transition"
        >
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-cream min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-accent uppercase tracking-widest text-sm mb-2">Your Selection</p>
          <h1 className="font-heading text-3xl md:text-4xl">Shopping Cart ({totalItems})</h1>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Items */}
          <div className="md:col-span-2 space-y-4">
            {cart.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-xl p-4 shadow-sm flex flex-wrap items-center gap-4"
              >
                {item.images?.[0] ? (
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center text-xs text-gray-400">
                    No img
                  </div>
                )}

                <div className="flex-1 min-w-[150px]">
                  <h3 className="font-heading text-lg">{item.name}</h3>
                  <p className="text-accent font-medium">Rs. {item.price}</p>
                </div>

                <div className="flex items-center border border-gray-300 rounded-full">
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    className="px-3 py-1 hover:bg-gray-100 rounded-l-full"
                  >
                    −
                  </button>
                  <span className="px-4 py-1 font-medium">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    className="px-3 py-1 hover:bg-gray-100 rounded-r-full"
                  >
                    +
                  </button>
                </div>

                <div className="w-24 text-right font-bold">
                  Rs. {item.price * item.quantity}
                </div>

                <button
                  onClick={() => removeFromCart(item._id)}
                  className="text-red-500 text-sm hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div>
            <div className="bg-white rounded-xl p-6 shadow-sm sticky top-24">
              <h2 className="font-heading text-xl mb-4">Order Summary</h2>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-500">Items ({totalItems})</span>
                  <span>Rs. {totalPrice}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Delivery</span>
                  <span className="text-gray-600">Confirm with shop</span>
                </div>
              </div>
              <hr className="my-4" />
              <div className="flex justify-between font-bold text-lg mb-6">
                <span>Total</span>
                <span className="text-accent">Rs. {totalPrice}</span>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full bg-primary text-white py-3 rounded-full font-medium hover:bg-primary-light transition"
              >
                Proceed to Checkout
              </button>
              <Link
                to="/shop"
                className="block text-center text-sm text-gray-500 mt-3 hover:text-accent"
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}