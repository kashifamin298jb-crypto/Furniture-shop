import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    api.get(`/products?page=${page}&limit=8`)
      .then((res) => {
        setProducts(res.data.products);
        setTotalPages(res.data.totalPages);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [page]);

  const categories = [
    { name: "Sofa", icon: "🛋️" },
    { name: "Bed", icon: "🛏️" },
    { name: "Table", icon: "🪑" },
    { name: "Chair", icon: "💺" },
    { name: "Wardrobe", icon: "🚪" },
    { name: "Bridal Sets", icon: "💍" },
  ];

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative bg-primary text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <p className="text-accent uppercase tracking-widest text-sm mb-4">
                Premium Furniture Collection
              </p>
              <h1 className="font-heading text-4xl md:text-6xl leading-tight mb-6">
                Crafted for <span className="text-accent">Elegant</span> Living
              </h1>
              <p className="text-gray-300 text-lg mb-8 max-w-lg">
                Discover timeless furniture pieces that bring warmth and style to your home. Handcrafted with premium materials.
              </p>
              <div className="flex gap-4">
                <Link
                  to="/shop"
                  className="bg-accent text-primary px-8 py-3 rounded-full font-medium hover:bg-accent-light transition"
                >
                  Shop Now
                </Link>
                <Link
                  to="/bridal-sets"
                  className="border border-accent text-accent px-8 py-3 rounded-full font-medium hover:bg-accent hover:text-primary transition"
                >
                  Bridal Sets
                </Link>
              </div>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800"
                alt="Modern Sofa"
                className="rounded-2xl shadow-2xl w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="py-16 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-3xl md:text-4xl text-center mb-12">
            Shop by <span className="text-accent">Category</span>
          </h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/shop?category=${cat.name}`}
                className="bg-white rounded-xl p-4 text-center hover:shadow-lg transition group"
              >
                <div className="text-4xl mb-2 group-hover:scale-110 transition">{cat.icon}</div>
                <p className="text-sm font-medium">{cat.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING PRODUCTS */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-accent uppercase tracking-widest text-sm mb-2">New Arrivals</p>
              <h2 className="font-heading text-3xl md:text-4xl">
                Trending <span className="text-accent">Products</span>
              </h2>
            </div>
            <Link to="/shop" className="text-accent hover:underline text-sm font-medium">
              View All →
            </Link>
          </div>

          {loading ? (
            <p className="text-center py-10">Loading...</p>
          ) : products.length === 0 ? (
            <p className="text-center py-10 text-gray-500">Koi product nahi hai.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((p) => (
                <Link
                  key={p._id}
                  to={`/product/${p._id}`}
                  className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-xl transition"
                >
                  <div className="overflow-hidden">
                    {p.images?.[0] ? (
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="w-full h-56 object-cover group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="w-full h-56 bg-gray-100 flex items-center justify-center text-gray-400">
                        No Image
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-gray-400 uppercase tracking-wider">{p.category}</p>
                    <h3 className="font-heading text-lg mt-1">{p.name}</h3>
                    <p className="text-accent font-bold text-lg mt-2">Rs. {p.price}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-12">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="px-4 py-2 rounded-lg border border-gray-300 disabled:opacity-40 hover:bg-gray-50 transition"
              >
                ← Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-4 py-2 rounded-lg transition ${
                    p === page
                      ? "bg-accent text-primary font-bold"
                      : "border border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="px-4 py-2 rounded-lg border border-gray-300 disabled:opacity-40 hover:bg-gray-50 transition"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </section>

      {/* FEATURES / WHY US */}
      <section className="py-16 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: "🚚", title: "Free Delivery", desc: "Free shipping on orders above Rs. 10,000" },
              { icon: "🛡️", title: "2-Year Warranty", desc: "Quality guaranteed on all products" },
              { icon: "💳", title: "Easy Payments", desc: "COD, JazzCash, EasyPaisa accepted" },
            ].map((f, i) => (
              <div key={i} className="bg-white rounded-xl p-6 text-center shadow-sm">
                <div className="text-4xl mb-3">{f.icon}</div>
                <h3 className="font-heading text-xl mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="py-16 bg-primary text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-heading text-3xl md:text-4xl mb-4">
            Ready to <span className="text-accent">Transform</span> Your Home?
          </h2>
          <p className="text-gray-300 mb-8">
            Browse our collection and find the perfect piece for your space.
          </p>
          <Link
            to="/shop"
            className="inline-block bg-accent text-primary px-8 py-3 rounded-full font-medium hover:bg-accent-light transition"
          >
            Explore Collection
          </Link>
        </div>
      </section>
    </div>
  );
}