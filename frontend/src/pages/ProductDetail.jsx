import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const { addToCart } = useCart();

  useEffect(() => {
    api.get(`/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch((err) => setError(err.response?.data?.error || "Product not found"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-center py-20">Loading...</p>;
  if (error) return <p className="text-center py-20 text-red-500">{error}</p>;
  if (!product) return null;

  const images = product.images?.length > 0 ? product.images : [];

  return (
    <div className="bg-cream min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Breadcrumb */}
        <div className="text-sm text-gray-500 mb-8">
          <Link to="/" className="hover:text-accent">Home</Link>
          <span className="mx-2">/</span>
          <Link to="/shop" className="hover:text-accent">Shop</Link>
          <span className="mx-2">/</span>
          <span className="text-primary">{product.name}</span>
        </div>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Images */}
          <div>
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg">
              {images[activeImage] ? (
                <img
                  src={images[activeImage]}
                  alt={product.name}
                  className="w-full h-96 md:h-[500px] object-cover"
                />
              ) : (
                <div className="w-full h-96 md:h-[500px] bg-gray-100 flex items-center justify-center text-gray-400">
                  No Image
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 mt-4">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
                      activeImage === i ? "border-accent" : "border-transparent"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <p className="text-accent uppercase tracking-widest text-sm mb-2">
              {product.category}
            </p>
            <h1 className="font-heading text-3xl md:text-4xl mb-4">{product.name}</h1>
            <p className="text-3xl font-bold text-accent mb-6">Rs. {product.price}</p>

            <p className="text-gray-600 leading-relaxed mb-8">{product.description}</p>

            {/* Details table */}
            <div className="bg-white rounded-xl p-6 mb-8 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Material</span>
                <span className="font-medium">{product.material || "—"}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Dimensions</span>
                <span className="font-medium">{product.dimensions || "—"}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Stock</span>
                <span className={`font-medium ${product.stock > 0 ? "text-green-600" : "text-red-500"}`}>
                  {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
                </span>
              </div>
            </div>

            {/* Quantity + Add to Cart */}
            {product.stock > 0 && (
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center border border-gray-300 rounded-full">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 hover:bg-gray-100 rounded-l-full"
                  >
                    −
                  </button>
                  <span className="px-6 py-2 font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-4 py-2 hover:bg-gray-100 rounded-r-full"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={() => addToCart(product, quantity)}
                  className="flex-1 bg-primary text-white py-3 rounded-full font-medium hover:bg-primary-light transition"
                >
                  Add to Cart
                </button>
              </div>
            )}

            {product.stock === 0 && (
              <button
                disabled
                className="w-full bg-gray-300 text-gray-500 py-3 rounded-full font-medium cursor-not-allowed"
              >
                Out of Stock
              </button>
            )}

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-gray-200">
              <div className="text-center">
                <div className="text-2xl mb-1">🚚</div>
                <p className="text-xs text-gray-500">Fast Delivery</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">🛡️</div>
                <p className="text-xs text-gray-500">Product Warranty</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">💳</div>
                <p className="text-xs text-gray-500">COD Available</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}