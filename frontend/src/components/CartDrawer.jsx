import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

export default function CartDrawer() {
  const { cart, isOpen, closeCart, updateQuantity, removeFromCart, totalPrice } = useCart();

  if (!isOpen) return null;

  return (
    <div
      onClick={closeCart}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        zIndex: 1000,
        display: "flex",
        justifyContent: "flex-end",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 380,
          maxWidth: "90%",
          height: "100%",
          background: "#fff",
          padding: 20,
          overflowY: "auto",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2>🛒 Your Cart</h2>
          <button
            onClick={closeCart}
            style={{ fontSize: 20, background: "none", border: "none", cursor: "pointer" }}
          >
            ×
          </button>
        </div>

        {cart.length === 0 ? (
          <p>Cart khali hai.</p>
        ) : (
          <>
            {cart.map((item) => (
              <div
                key={item._id}
                style={{
                  display: "flex",
                  gap: 10,
                  borderBottom: "1px solid #eee",
                  padding: "10px 0",
                }}
              >
                {item.images?.[0] && (
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    style={{ width: 60, height: 60, objectFit: "cover", borderRadius: 6 }}
                  />
                )}
                <div style={{ flex: 1 }}>
                  <strong>{item.name}</strong>
                  <p style={{ margin: "4px 0" }}>
                    Rs. {item.price} × {item.quantity}
                  </p>
                </div>
                <button onClick={() => removeFromCart(item._id)} style={{ color: "red" }}>
                  ×
                </button>
              </div>
            ))}
            <h3 style={{ marginTop: 20 }}>Total: Rs. {totalPrice}</h3>
            <Link to="/checkout" onClick={closeCart}>
              <button
                style={{
                  width: "100%",
                  padding: 12,
                  background: "#28a745",
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                  marginTop: 10,
                }}
              >
                Checkout
              </button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}